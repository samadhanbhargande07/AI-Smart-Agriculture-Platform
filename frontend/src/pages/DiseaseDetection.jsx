
import { useState, useEffect } from "react";
import axios from "axios";
import "../styles/Disease.css";

function cleanText(value) {
    if (!value) return "";

    if (Array.isArray(value)) {
        return value.map(cleanText).filter(Boolean);
    }

    return String(value)
        .replace(/\bsvg(?=[A-Z])/g, "")
        .replace(/<[^>]*>/g, "")
        .trim();
}

function DiseaseDetection() {

    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(null);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        return () => {
            if (preview) {
                URL.revokeObjectURL(preview);
            }
        };
    }, [preview]);

    const handleImage = (e) => {

        const file = e.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            setError("Please select JPG, PNG or WEBP image.");
            return;
        }

        if (file.size > 20 * 1024 * 1024) {
            setError("Image size must be below 20 MB.");
            return;
        }

        setImage(file);
        setPreview(URL.createObjectURL(file));
        setResult(null);
        setError("");
    };

    const detectDisease = async () => {

        if (!image) {
            setError("Please select a plant image first.");
            return;
        }

        const formData = new FormData();
        formData.append("file", image);

        setLoading(true);
        setResult(null);
        setError("");

        try {

            const response = await axios.post(
                "http://127.0.0.1:8000/api/disease",
                formData
            );

            if (!response.data.success) {
                throw new Error(
                    response.data.message || "Detection failed."
                );
            }

            setResult(response.data);

        } catch (err) {

            console.error("Disease Detection Error:", err);

            setError(
                err.response?.data?.detail ||
                err.response?.data?.message ||
                err.message ||
                "Disease detection failed. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    const resetDetection = () => {

        setImage(null);
        setPreview(null);
        setResult(null);
        setError("");

    };

    const details = result?.ai_result || {};

    const status = result?.status || "Unknown";

    const confidence = Math.max(
        0,
        Math.min(100, Number(result?.confidence || 0))
    );

    const getStatusClass = () => {

        if (status === "Healthy") return "healthy";

        if (status === "Diseased") return "diseased";

        return "unknown";
    };

    const renderList = (items, emptyMessage) => {

        const list = Array.isArray(items)
            ? items
            : items
                ? [items]
                : [];

        if (!list.length) {
            return <p className="empty-text">{emptyMessage}</p>;
        }

        return (
            <ul className="detail-list">
                {list.map((item, index) => (
                    <li key={index}>
                        {cleanText(item)}
                    </li>
                ))}
            </ul>
        );
    };

    return (

        <div className="disease-page">

            <div className="disease-container">

                {/* HEADER */}

                <div className="disease-header">

                    <div className="header-icon">🌿</div>

                    <div>
                        <h1>AI Plant Disease Detection</h1>

                        <p>
                            Upload a plant image and analyze its
                            health using Artificial Intelligence.
                        </p>
                    </div>

                </div>

                {/* UPLOAD CARD */}

                <div className="upload-card">

                    <h2>📸 Upload Plant Image</h2>

                    <p>
                        Select a clear image of a plant leaf or crop.
                    </p>

                    <label className="upload-area">

                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleImage}
                            hidden
                        />

                        {preview ? (

                            <img
                                src={preview}
                                alt="Plant preview"
                                className="preview"
                            />

                        ) : (

                            <div className="upload-placeholder">

                                <span>📁</span>

                                <h3>Choose Plant Image</h3>

                                <p>JPG, PNG or WEBP · Maximum 20 MB</p>

                            </div>

                        )}

                    </label>

                    <div className="button-group">

                        <button
                            className="detect-btn"
                            onClick={detectDisease}
                            disabled={!image || loading}
                        >

                            {loading
                                ? "Analyzing Image..."
                                : "🔍 Detect Disease"}

                        </button>

                        {(image || result) && (

                            <button
                                className="reset-btn"
                                onClick={resetDetection}
                                disabled={loading}
                            >
                                Reset
                            </button>

                        )}

                    </div>

                    {loading && (

                        <div className="loading-box">

                            <div className="loader"></div>

                            <p>
                                AI is analyzing your plant image...
                            </p>

                        </div>

                    )}

                    {error && (

                        <div className="error-message">
                            ⚠️ {error}
                        </div>

                    )}

                </div>

                {/* RESULT */}

                {result && (

                    <div className="result-section">

                        <div className="result-heading">

                            <h2>📋 Detection Result</h2>

                            <span className="result-label">
                                AI Analysis
                            </span>

                        </div>

                        {/* MAIN RESULT */}

                        <div className="main-result-card">

                            <div className="plant-info">

                                <div className="plant-image-icon">
                                    🌱
                                </div>

                                <div>

                                    <span className="small-label">
                                        DETECTED PLANT
                                    </span>

                                    <h2>
                                        {cleanText(result.plant || "Unknown")}
                                    </h2>

                                </div>

                            </div>

                            <div className="disease-info">

                                <span className="small-label">
                                    DETECTED DISEASE
                                </span>

                                <h2>
                                    {cleanText(result.disease || "Unknown")}
                                </h2>

                            </div>

                            <div className="status-box">

                                <span className="small-label">
                                    PLANT STATUS
                                </span>

                                <span className={`status-badge ${getStatusClass()}`}>
                                    {status}
                                </span>

                            </div>

                        </div>

                        {/* CONFIDENCE */}

                        <div className="confidence-card">

                            <div className="confidence-top">

                                <div>

                                    <span className="small-label">
                                        AI CONFIDENCE
                                    </span>

                                    <h2>{confidence}%</h2>

                                </div>

                                <div className="confidence-icon">
                                    📊
                                </div>

                            </div>

                            <div className="progress-background">

                                <div
                                    className="progress-fill"
                                    style={{ width: `${confidence}%` }}
                                ></div>

                            </div>

                            <p>
                                Confidence is the model's estimate,
                                not laboratory confirmation.
                            </p>

                        </div>

                        {/* UNKNOWN MESSAGE */}

                        {status === "Unknown" && (

                            <div className="warning-card">
                                ⚠️ The plant or disease could not be
                                identified reliably. Upload a clearer
                                image for another analysis.
                            </div>

                        )}

                        {/* DETAILS GRID */}

                        <div className="details-grid">

                            {/* CAUSE */}

                            <div className="detail-card">

                                <h3>🔬 Cause</h3>

                                <p>
                                    {cleanText(details.cause) ||
                                        "No cause information available."}
                                </p>

                            </div>

                            {/* SYMPTOMS */}

                            <div className="detail-card">

                                <h3>🩺 Symptoms</h3>

                                {renderList(
                                    details.symptoms,
                                    "No symptoms identified."
                                )}

                            </div>

                            {/* TREATMENT */}

                            <div className="detail-card">

                                <h3>🧴 Treatment</h3>

                                {renderList(
                                    details.treatment,
                                    "No treatment information available."
                                )}

                            </div>

                            {/* MEDICINE */}

                            <div className="detail-card">

                                <h3>💊 Recommended Medicine</h3>

                                {renderList(
                                    details.medicine,
                                    "No medicine recommendation available."
                                )}

                                <p className="safety-note">
                                    Check local crop-use approval and
                                    product instructions with an
                                    agricultural expert before use.
                                </p>

                            </div>

                            {/* FERTILIZER */}

                            <div className="detail-card">

                                <h3>🧪 Recommended Fertilizer</h3>

                                <p>
                                    {cleanText(details.fertilizer) ||
                                        "No fertilizer information available."}
                                </p>

                            </div>

                            {/* PREVENTION */}

                            <div className="detail-card">

                                <h3>🛡 Prevention</h3>

                                {renderList(
                                    details.prevention,
                                    "No prevention information available."
                                )}

                            </div>

                        </div>

                        {/* FARMER ADVICE */}

                        <div className="farmer-advice">

                            <h3>🚜 Farmer Advice</h3>

                            <p>
                                {cleanText(details.farmer_advice) ||
                                    "Consult a local agricultural expert for guidance."}
                            </p>

                        </div>

                        {/* DISCLAIMER */}

                        <div className="disclaimer">

                            <strong>Important:</strong>

                            <p>
                                AI-based plant disease detection is
                                an initial assessment. Confirm the
                                diagnosis with an agricultural expert
                                before choosing any treatment.
                            </p>

                        </div>

                    </div>

                )}

            </div>

        </div>

    );

}

export default DiseaseDetection;