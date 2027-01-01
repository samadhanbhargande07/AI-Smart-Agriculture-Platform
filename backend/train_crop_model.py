import os
import joblib
import pandas as pd
from sklearn.ensemble import RandomForestClassifier

# Dataset Path
dataset_path = "dataset/crop_recommendation.csv"

# Load Dataset
data = pd.read_csv(dataset_path)

# Features and Label
X = data.drop("label", axis=1)
y = data["label"]

# Train Model
model = RandomForestClassifier(
    n_estimators=100,
    random_state=42
)

model.fit(X, y)

# Create model folder
os.makedirs("model", exist_ok=True)

# Save Model
joblib.dump(model, "model/crop_model.pkl")

print("✅ Crop Recommendation Model Trained Successfully!")
print("📁 Model Saved -> model/crop_model.pkl")