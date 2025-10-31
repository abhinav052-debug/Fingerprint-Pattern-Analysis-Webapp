from fastapi import FastAPI, File, UploadFile, Depends
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
import cv2
import numpy as np
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Conv2D, MaxPooling2D, Dense, Flatten
import psycopg2
from psycopg2 import pool
import httpx
import os
import asyncio
import aiofiles

app = FastAPI()

# --- CORS Configuration ---
# This allows your frontend (running on http://localhost:3000)
# to communicate with your backend.
origins = [
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- Configuration ---
UPLOADS_DIR = "uploads"
os.makedirs(UPLOADS_DIR, exist_ok=True)
# --- Gemini API Configuration ---
GEMINI_API_KEY = "AIzaSyAJ6f1kJlgrymomB70PIpwRr_FJ0gNY5-0"
GEMINI_API_URL = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key={GEMINI_API_KEY}"


# --- Database Connection Pool ---
db_pool = pool.SimpleConnectionPool(
    1, 10,  # min_conn, max_conn
    dbname=os.environ.get("POSTGRES_DB", "fingerprints"),
    user=os.environ.get("POSTGRES_USER", "postgres"),
    password=os.environ.get("POSTGRES_PASSWORD", "1234"),
    host=os.environ.get("POSTGRES_HOST", "localhost"),
    port=os.environ.get("POSTGRES_PORT", "5432")
)

def get_db_conn():
    conn = db_pool.getconn()
    try:
        yield conn
    finally:
        db_pool.putconn(conn)

# Create the table on startup if it doesn't exist
try:
    conn = db_pool.getconn()
    with conn.cursor() as cur:
        cur.execute("""
        CREATE TABLE IF NOT EXISTS fingerprints (
            id SERIAL PRIMARY KEY,
            filename TEXT NOT NULL UNIQUE,
            type TEXT NOT NULL
        )
        """)
        # Add the unique constraint if it doesn't exist
        cur.execute("""
        DO $$
        BEGIN
            IF NOT EXISTS (
                SELECT 1 FROM pg_constraint 
                WHERE conname = 'unique_filename' AND conrelid = 'fingerprints'::regclass
            ) THEN
                ALTER TABLE fingerprints ADD CONSTRAINT unique_filename UNIQUE (filename);
            END IF;
        END;
        $$;
        """)
        conn.commit()
finally:
    db_pool.putconn(conn)


# --- CNN model ---
def build_cnn_model():
    model = Sequential([
        Conv2D(32, (3, 3), activation='relu', input_shape=(128, 128, 1)),
        MaxPooling2D((2, 2)),
        Conv2D(64, (3, 3), activation='relu'),
        MaxPooling2D((2, 2)),
        Flatten(),
        Dense(128, activation='relu', name='features'),
        Dense(3, activation='softmax')
    ])
    model.compile(optimizer='adam', loss='categorical_crossentropy', metrics=['accuracy'])
    return model

model = build_cnn_model()
if os.path.exists("fingerprint_model.h5"):
    model.load_weights("fingerprint_model.h5")

def preprocess_fingerprint(image_path):
    img = cv2.imread(image_path, cv2.IMREAD_GRAYSCALE)
    if img is None: return None
    img = cv2.GaussianBlur(img, (5, 5), 0)
    _, img = cv2.threshold(img, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    return cv2.resize(img, (128, 128)) / 255.0

def classify_fingerprint_type(image_path):
    preprocessed_img = preprocess_fingerprint(image_path)
    if preprocessed_img is None: return "unknown"
    img_array = preprocessed_img.reshape(1, 128, 128, 1)
    prediction = model.predict(img_array)
    types = ['loop', 'whorl', 'arch']
    return types[np.argmax(prediction)]

# --- Java matcher URL ---
JAVA_MATCHER_URL = os.environ.get("JAVA_MATCHER_HOST", "http://localhost:8081") + "/api/match"

# --- Gemini AI Analysis Function ---
async def get_gemini_analysis(prompt: str):
    payload = {"contents": [{"parts": [{"text": prompt}]}]}
    headers = {'Content-Type': 'application/json'}
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(GEMINI_API_URL, json=payload, headers=headers, timeout=20)
            if response.status_code == 200:
                data = response.json()
                return data['candidates'][0]['content']['parts'][0]['text']
            else:
                return f"Error from Gemini API: {response.text}"
    except Exception as e:
        return f"Could not get AI analysis: {e}"

# --- Synchronous Database Functions (to be run in a thread) ---
def db_write_fingerprint(conn, filename, fingerprint_type):
    with conn.cursor() as cur:
        cur.execute(
            "INSERT INTO fingerprints (filename, type) VALUES (%s, %s) ON CONFLICT (filename) DO UPDATE SET type = EXCLUDED.type RETURNING id",
            (filename, fingerprint_type)
        )
        result = cur.fetchone()
        conn.commit()
        return result[0] if result else None

def db_get_all_filenames(conn):
    with conn.cursor() as cur:
        cur.execute("SELECT filename FROM fingerprints")
        return [row[0] for row in cur.fetchall()]

# --- Upload endpoint ---
@app.post("/upload")
async def upload_fingerprint(file: UploadFile = File(...), db_conn: psycopg2.extensions.connection = Depends(get_db_conn)):
    if file.content_type not in ["image/png", "image/jpeg"]:
        return JSONResponse(status_code=400, content={"message": "Invalid file type"})

    file_path = os.path.join(UPLOADS_DIR, file.filename)

    try:
        async with aiofiles.open(file_path, "wb") as buffer:
            content = await file.read()
            await buffer.write(content)

        fingerprint_type = await asyncio.to_thread(classify_fingerprint_type, file_path)
        fingerprint_id = await asyncio.to_thread(db_write_fingerprint, db_conn, file.filename, fingerprint_type)
        
        if fingerprint_id is None:
            return JSONResponse(status_code=500, content={"message": "Failed to save fingerprint to database."})

        prompt = f"Provide a 3-point analysis for a '{fingerprint_type}' fingerprint pattern. Point 1: Define the pattern. Point 2: State the approximate percentage of the world's population that has this pattern. Point 3: Mention a key identifying characteristic."
        analysis = await get_gemini_analysis(prompt)

    except Exception as e:
        print(f"ERROR in /upload endpoint: {e}")
        return JSONResponse(status_code=500, content={"message": f"An internal error occurred: {e}"})

    return {"filename": file.filename, "type": fingerprint_type, "id": fingerprint_id, "path": file_path, "ai_analysis": analysis}

# --- Comparison Task for Concurrency ---
async def perform_comparison(client, probe_path, candidate_path):
    if not os.path.exists(candidate_path) or probe_path == candidate_path:
        return None, 0.0
    
    try:
        async with aiofiles.open(probe_path, "rb") as probe, aiofiles.open(candidate_path, "rb") as candidate:
            probe_content = await probe.read()
            candidate_content = await candidate.read()
            
            files = {"probe": (os.path.basename(probe_path), probe_content), "candidate": (os.path.basename(candidate_path), candidate_content)}
            response = await client.post(JAVA_MATCHER_URL, files=files, timeout=10)

            if response.status_code == 200:
                data = response.json()
                similarity = data.get("similarity", 0.0) if isinstance(data, dict) else data
                return os.path.basename(candidate_path), float(similarity)
    except Exception as e:
        print(f"Error during comparison with {candidate_path}: {e}")
    return None, 0.0

# --- Compare uploaded file with all DB fingerprints ---
@app.post("/compare")
async def compare_fingerprint(file: UploadFile = File(...), db_conn: psycopg2.extensions.connection = Depends(get_db_conn)):
    probe_path = os.path.join(UPLOADS_DIR, file.filename)
    async with aiofiles.open(probe_path, "wb") as buffer:
        content = await file.read()
        await buffer.write(content)

    ref_filenames = await asyncio.to_thread(db_get_all_filenames, db_conn)
    
    max_similarity = 0.0
    best_match_file = None

    async with httpx.AsyncClient() as client:
        tasks = [perform_comparison(client, probe_path, os.path.join(UPLOADS_DIR, fname)) for fname in ref_filenames]
        results = await asyncio.gather(*tasks)

    for filename, similarity in results:
        if filename and similarity > max_similarity:
            max_similarity = similarity
            best_match_file = filename

    similarity_percentage = max_similarity * 100
    
    prompt = f"Analyze this fingerprint match: A probe print matched '{best_match_file}' with {similarity_percentage:.2f}% similarity. Provide a 3-point summary. Point 1: State the strength of the match (e.g., high, medium, low). Point 2: Explain what this similarity level implies. Point 3: Suggest a next step, like expert verification."
    analysis = await get_gemini_analysis(prompt)

    return {
        "uploaded_file": file.filename,
        "best_match_file": best_match_file,
        "similarity_percentage": similarity_percentage,
        "ai_analysis": analysis
    }

# --- Compare two uploaded files directly ---
@app.post("/compare_two")
async def compare_two_fingerprints(file1: UploadFile = File(...), file2: UploadFile = File(...)):
    path1 = os.path.join(UPLOADS_DIR, file1.filename)
    path2 = os.path.join(UPLOADS_DIR, file2.filename)

    async with aiofiles.open(path1, "wb") as f1, aiofiles.open(path2, "wb") as f2:
        content1 = await file1.read()
        content2 = await file2.read()
        await f1.write(content1)
        await f2.write(content2)

    similarity = 0.0
    try:
        async with httpx.AsyncClient() as client:
            async with aiofiles.open(path1, "rb") as probe, aiofiles.open(path2, "rb") as candidate:
                probe_content = await probe.read()
                candidate_content = await candidate.read()

                files = {"probe": (file1.filename, probe_content), "candidate": (file2.filename, candidate_content)}
                response = await client.post(JAVA_MATCHER_URL, files=files, timeout=10)
                if response.status_code == 200:
                    data = response.json()
                    similarity = data.get("similarity", 0.0) if isinstance(data, dict) else data
    except Exception as e:
        print(f"Error comparing fingerprints: {e}")

    similarity_percentage = float(similarity) * 100
    
    prompt = f"Analyze the comparison of two fingerprints: '{file1.filename}' and '{file2.filename}' resulted in a {similarity_percentage:.2f}% similarity score. Provide a 3-point analysis. Point 1: Interpret the score's meaning (e.g., likely same person, possibly related, unrelated). Point 2: Mention what factors could lead to such a score. Point 3: State the conclusion based on this score alone."
    analysis = await get_gemini_analysis(prompt)

    return {
        "file1": file1.filename,
        "file2": file2.filename,
        "similarity_percentage": similarity_percentage,
        "ai_analysis": analysis
    }
