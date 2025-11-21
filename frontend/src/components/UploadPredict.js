import React, { useState } from "react";
import API from "../api";
import { Button, Card, CardContent, Typography, CircularProgress, Box, Alert } from "@mui/material";
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

export default function UploadPredict({ onResult, onRefresh }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);

    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result);
    reader.readAsDataURL(f);
  };

  const handlePredict = async () => {
    if (!file) return alert("Please select an image");
    setLoading(true);
    setError("");

    try {
      const form = new FormData();
      form.append("file", file);

      // 1️⃣ FIXED: Call the correct secure endpoint
      const res = await API.post("/predict_and_save", form);
      
      // 2️⃣ Show Result
      onResult(res.data);
      
      // 3️⃣ Refresh History Panel
      if(onRefresh) onRefresh(); 

    } catch (err) {
      console.error("Prediction error:", err);
      setError("Failed to process image. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card sx={{ p: 3, borderRadius: 3, boxShadow: "0 12px 30px rgba(0,0,0,0.12)" }}>
      <CardContent>
        <Typography variant="h6" sx={{ mb: 2, color: "#0D47A1" }}>
          Upload Chest X-Ray
        </Typography>
        
        {error && <Alert severity="error" sx={{mb:2}}>{error}</Alert>}

        <Box
          onClick={() => document.getElementById("uploadInput").click()}
          sx={{
            border: "2px dashed #1565C0",
            borderRadius: 2, p: 3, textAlign: "center",
            cursor: "pointer", mb: 2,
            '&:hover': { backgroundColor: '#f5faff' }
          }}
        >
          <CloudUploadIcon sx={{ fontSize: 40, color: "#1565C0" }} />
          <Typography>Click to select an image</Typography>
        </Box>

        <input id="uploadInput" type="file" accept="image/*" hidden onChange={handleFile} />

        {preview && (
          <Box sx={{ mt: 2, borderRadius: 2, overflow: "hidden", maxHeight: 200 }}>
            <img src={preview} alt="preview" style={{ width: "100%", objectFit:"contain" }} />
          </Box>
        )}

        <Button
          fullWidth variant="contained"
          onClick={handlePredict}
          disabled={loading}
          sx={{ mt: 3, py: 1.4, borderRadius: 2 }}
        >
          {loading ? <CircularProgress size={24} sx={{ color: "white" }} /> : "Predict"}
        </Button>
      </CardContent>
    </Card>
  );
}