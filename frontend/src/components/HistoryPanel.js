import React, { useEffect, useState } from "react";
import API from "../api";
import {
  Card, CardContent, Typography, IconButton, Box,
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField
} from "@mui/material";

import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";

export default function HistoryPanel() {
  const [history, setHistory] = useState([]);
  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    const res = await API.get("/history");
    setHistory(res.data);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this record?")) return;
    await API.delete(`/history/${id}`);
    loadHistory();
  };

  const handleEditOpen = (item) => {
    setEditItem({ ...item });   // clone item
    setOpen(true);
  };

  const handleEditSave = async () => {
    await API.put(`/history/${editItem.id}`, editItem);
    setOpen(false);
    loadHistory();
  };

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 3, color: "#0D47A1", fontWeight: "bold" }}>
        Prediction History
      </Typography>

      {history.map((item) => (
        <Card key={item.id} sx={{ mb: 2, p: 2, borderRadius: 3 }}>
          <CardContent sx={{ display: "flex", justifyContent: "space-between" }}>
            <Box>
              <Typography><b>Result:</b> {item.result}</Typography>
              <Typography><b>Confidence:</b> {item.confidence}</Typography>
              <Typography color="gray">Note: {item.note}</Typography>
            </Box>

            <Box>
              <IconButton onClick={() => handleEditOpen(item)}>
                <EditIcon sx={{ color: "#1565C0" }} />
              </IconButton>

              <IconButton onClick={() => handleDelete(item.id)}>
                <DeleteIcon sx={{ color: "red" }} />
              </IconButton>
            </Box>
          </CardContent>
        </Card>
      ))}

      {/* ----------------- EDIT POPUP ----------------- */}
      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogTitle>Edit Record</DialogTitle>
        <DialogContent>

          <TextField
            fullWidth
            label="Result"
            sx={{ mt: 2 }}
            value={editItem?.result || ""}
            onChange={(e) => setEditItem({ ...editItem, result: e.target.value })}
          />

          <TextField
            fullWidth
            label="Confidence"
            type="number"
            sx={{ mt: 2 }}
            value={editItem?.confidence || ""}
            onChange={(e) => setEditItem({ ...editItem, confidence: parseFloat(e.target.value) })}
          />

          <TextField
            fullWidth
            label="Note"
            sx={{ mt: 2 }}
            value={editItem?.note || ""}
            onChange={(e) => setEditItem({ ...editItem, note: e.target.value })}
          />

        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleEditSave} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
