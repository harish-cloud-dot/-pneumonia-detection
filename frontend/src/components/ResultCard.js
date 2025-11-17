import React from "react";
import { Card, CardContent, Typography } from "@mui/material";

export default function ResultCard({ result }) {
  if (!result) return null;
  return (
    <Card sx={{ mt:3, p:2, borderRadius:3, boxShadow:'0 10px 30px rgba(0,0,0,0.12)', background:'rgba(255,255,255,0.8)'}}>
      <CardContent>
        <Typography variant="h6" sx={{ color:'#0D47A1', mb:1 }}>Prediction Result</Typography>
        <Typography><strong>Prediction:</strong> {result.prediction}</Typography>
        <Typography><strong>Confidence:</strong> {(result.confidence*100).toFixed(2)}%</Typography>
      </CardContent>
    </Card>
  );
}
