import os
import requests

# Path to your dataset
dataset_dir = r"C:\Users\kowsh\OneDrive\Desktop\ilu\data\NISTDB4_RAW\train_set"

# FastAPI upload endpoint
upload_url = "http://localhost:8000/upload"

# Loop through each fingerprint type folder
for fp_type in ["arch", "loop", "whorl"]:
    folder_path = os.path.join(dataset_dir, fp_type)
    if not os.path.exists(folder_path):
        print(f"Folder not found: {folder_path}")
        continue

    # Iterate over all images in the folder
    for img_name in os.listdir(folder_path):
        img_path = os.path.join(folder_path, img_name)
        # Only process files (skip directories)
        if not os.path.isfile(img_path):
            continue
        # Open and upload
        with open(img_path, 'rb') as f:
            files = {'file': f}
            try:
                response = requests.post(upload_url, files=files)
                result = response.json()
                print(f"Uploaded {img_name} | Type: {result.get('type')} | ID: {result.get('id')}")
            except Exception as e:
                print(f"Failed to upload {img_name}: {e}")