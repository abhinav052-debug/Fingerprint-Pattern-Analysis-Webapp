import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Conv2D, MaxPooling2D, Dense, Flatten
from tensorflow.keras.utils import to_categorical
from sklearn.model_selection import train_test_split
import cv2
import numpy as np
import os

def preprocess_fingerprint(image_path):
    """Loads, preprocesses, and resizes a single fingerprint image."""
    img = cv2.imread(image_path, cv2.IMREAD_GRAYSCALE)
    img = cv2.GaussianBlur(img, (5, 5), 0)
    _, img = cv2.threshold(img, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    return cv2.resize(img, (128, 128)) / 255.0

def load_dataset(dataset_dir):
    """Loads all images from the dataset directory and assigns labels."""
    X, y = [], []
    types = {'loop': 0, 'whorl': 1, 'arch': 2}
    print("Loading dataset...")
    for type_name, label in types.items():
        type_dir = os.path.join(dataset_dir, type_name)
        print(f"Loading images from: {type_dir}")
        for img_name in os.listdir(type_dir):
            img_path = os.path.join(type_dir, img_name)
            X.append(preprocess_fingerprint(img_path))
            y.append(label)
    print("Dataset loaded successfully.")
    return np.array(X), np.array(y)

def build_cnn_model():
    """Builds and compiles the CNN model architecture."""
    model = Sequential([
        Conv2D(32, (3, 3), activation='relu', input_shape=(128, 128, 1)),
        MaxPooling2D((2, 2)),
        Conv2D(64, (3, 3), activation='relu'),
        MaxPooling2D((2, 2)),
        Flatten(),
        Dense(128, activation='relu'),
        Dense(3, activation='softmax') # 3 classes: loop, whorl, arch
    ])
    model.compile(optimizer='adam', loss='categorical_crossentropy', metrics=['accuracy'])
    model.summary()
    return model

# --- Main Execution ---

# 1. Set the correct path to your dataset folder.
# This path is based on your previous screenshot.
dataset_dir = r"C:\Users\kowsh\OneDrive\Desktop\ilu\data\NISTDB4_RAW\val_set"

# 2. Load the image data and labels.
X, y = load_dataset(dataset_dir)
X = X.reshape(-1, 128, 128, 1) # Reshape for the CNN input
y = to_categorical(y, num_classes=3) # One-hot encode labels

# 3. Split the data into training and testing sets.
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

# 4. Build and train the model.
model = build_cnn_model()
print("\nStarting model training...")
model.fit(X_train, y_train, epochs=10, validation_data=(X_test, y_test), batch_size=32)

# 5. Save the trained model.
# The filename is 'fingerprint_model.h5' to match your FastAPI application.
model.save('fingerprint_model.h5')

print("\nTraining complete. Model saved as 'fingerprint_model.h5'")