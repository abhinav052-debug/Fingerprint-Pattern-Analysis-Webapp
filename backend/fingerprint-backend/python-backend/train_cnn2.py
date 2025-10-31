# train_cnn2.py

import keras
from keras import layers, models
from keras.utils import to_categorical
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
import cv2
import numpy as np
import pandas as pd
import os
import pickle

# Paths
dataset_folder = r"C:\Users\kowsh\OneDrive\Desktop\ilu\data\fingerprint_annotations\MyCustom\R10"
csv_file = r"C:\Users\kowsh\OneDrive\Desktop\ilu\data\fingerprint_annotations\MyCustom\R10_Labels.csv"
model_save_path = "fingerprint_classifier.h5"
label_encoder_path = "label_encoder.pkl"

# Parameters
IMG_HEIGHT, IMG_WIDTH = 128, 128
BATCH_SIZE = 16
EPOCHS = 20

# Load CSV
df = pd.read_csv(csv_file)

# Encode labels
le = LabelEncoder()
df['label_enc'] = le.fit_transform(df['label'])
num_classes = len(le.classes_)

# Load images and labels
images = []
labels = []

for _, row in df.iterrows():
    img_path = os.path.join(dataset_folder, row['image_name'])
    if os.path.exists(img_path):
        img = cv2.imread(img_path, cv2.IMREAD_GRAYSCALE)
        img = cv2.resize(img, (IMG_WIDTH, IMG_HEIGHT))
        img = img.astype('float32') / 255.0  # Normalize
        images.append(img)
        labels.append(row['label_enc'])
    else:
        print(f"Image not found: {img_path}")

X = np.array(images).reshape(-1, IMG_HEIGHT, IMG_WIDTH, 1)
y = to_categorical(labels, num_classes=num_classes)

# Train-validation split
X_train, X_val, y_train, y_val = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

# Build CNN model
model = models.Sequential([
    layers.Conv2D(32, (3,3), activation='relu', input_shape=(IMG_HEIGHT, IMG_WIDTH,1)),
    layers.MaxPooling2D((2,2)),

    layers.Conv2D(64, (3,3), activation='relu'),
    layers.MaxPooling2D((2,2)),

    layers.Conv2D(128, (3,3), activation='relu'),
    layers.MaxPooling2D((2,2)),

    layers.Flatten(),
    layers.Dense(128, activation='relu'),
    layers.Dropout(0.5),
    layers.Dense(num_classes, activation='softmax')
])

# Compile model
model.compile(
    optimizer='adam',
    loss='categorical_crossentropy',
    metrics=['accuracy']
)

# Train model
history = model.fit(
    X_train, y_train,
    validation_data=(X_val, y_val),
    batch_size=BATCH_SIZE,
    epochs=EPOCHS
)

# Save model
model.save(model_save_path)
print(f"Model saved at {model_save_path}")

# Save label encoder
with open(label_encoder_path, "wb") as f:
    pickle.dump(le, f)
print(f"Label encoder saved as {label_encoder_path}")
