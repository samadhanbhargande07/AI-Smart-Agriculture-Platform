import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
import joblib

# Load Dataset
df = pd.read_csv("crop_model/Crop_recommendation.csv")

# Features
X = df[['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']]

# Target
y = df['label']

# Encode Labels
encoder = LabelEncoder()
y_encoded = encoder.fit_transform(y)

# Train Model
model = RandomForestClassifier(
    n_estimators=200,
    random_state=42
)

model.fit(X, y_encoded)

# Save Model
joblib.dump(model, "crop_model/crop_model.pkl")
joblib.dump(encoder, "crop_model/label_encoder.pkl")

print("✅ Crop Model Trained Successfully")