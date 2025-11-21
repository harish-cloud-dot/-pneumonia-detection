import React from "react";
import { Card, CardContent, Typography, Box, Chip } from "@mui/material";

export default function HistoryPanel({ historyData = [] }) {
  // Reverse array to show newest first
  const displayList = [...historyData].reverse();

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 3, color: "#0D47A1", fontWeight: "bold" }}>
        Patient History
      </Typography>

      {displayList.length === 0 ? (
        <Typography color="gray">No medical scans recorded yet.</Typography>
      ) : (
        displayList.map((item, index) => (
          <Card key={index} sx={{ mb: 2, borderRadius: 3, boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Box>
                        <Typography variant="subtitle2" color="textSecondary">{item.date ? item.date.split('.')[0] : "Just now"}</Typography>
                        <Typography variant="h6" fontWeight="bold">
                            {item.result}
                        </Typography>
                    </Box>
                    <Chip 
                        label={`${(item.confidence * 100).toFixed(1)}% Conf`} 
                        color={item.result === "Pneumonia" ? "error" : "success"} 
                        variant="outlined"
                    />
                </Box>
                {item.filename && <Typography variant="caption" color="gray">File: {item.filename}</Typography>}
            </CardContent>
          </Card>
        ))
      )}
    </Box>
  );
}