import React, { useState } from "react";
import API from "../api";
import { Button, Card, CardContent, Typography, CircularProgress, Box } from "@mui/material";
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

export default function UploadPredict({ onResult }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);

    // Show preview
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result);
    reader.readAsDataURL(f);
  };

  const handlePredict = async () => {
    if (!file) return alert("Please select an image");
    setLoading(true);

    try {
      const form = new FormData();
      form.append("file", file);

      // 1️⃣ Send to backend for prediction
      const res = await API.post("/predict", form);
      onResult(res.data);

      // 2️⃣ Auto-save prediction to History API
      await API.post("/history", {
        result: res.data.prediction,
        confidence: res.data.confidence,
        note: "Predicted from frontend UI"
      });

    } catch (err) {
      console.error("Prediction error:", err);
      if (err.response) console.error("Backend:", err.response.data);
      alert("Prediction failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card
      sx={{
        p: 3,
        borderRadius: 3,
        backdropFilter: "blur(8px)",
        background: "rgba(255,255,255,0.6)",
        boxShadow: "0 12px 30px rgba(0,0,0,0.12)",
      }}
    >
      <CardContent>
        <Typography variant="h6" sx={{ mb: 2, color: "#0D47A1" }}>
          Upload Chest X-Ray
        </Typography>

        {/* Upload Box */}
        <Box
          onClick={() => document.getElementById("uploadInput").click()}
          sx={{
            border: "2px dashed #1565C0",
            borderRadius: 2,
            p: 3,
            textAlign: "center",
            cursor: "pointer",
            mb: 2,
          }}
        >
          <CloudUploadIcon sx={{ fontSize: 40, color: "#1565C0" }} />
          <Typography>Click to select an image</Typography>
        </Box>

        <input
          id="uploadInput"
          type="file"
          accept="image/*"
          hidden
          onChange={handleFile}
        />

        {/* Preview Image */}
        {preview && (
          <Box
            sx={{
              mt: 2,
              borderRadius: 2,
              overflow: "hidden",
              boxShadow: "0 8px 20px rgba(0,0,0,0.15)",
            }}
          >
            <img src={preview} alt="preview" style={{ width: "100%" }} />
          </Box>
        )}

        {/* Predict Button */}
        <Button
          fullWidth
          variant="contained"
          onClick={handlePredict}
          disabled={loading}
          sx={{ mt: 3, py: 1.4, borderRadius: 2 }}
        >
          {loading ? (
            <CircularProgress size={24} sx={{ color: "white" }} />
          ) : (
            "Predict"
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
