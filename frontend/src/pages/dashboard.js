import React, { useEffect, useState } from "react";
import { 
  Container, Grid, Paper, Typography, Box, Button, Divider, 
  Avatar, IconButton, Dialog, DialogTitle, DialogContent, 
  TextField, DialogActions, Alert 
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import API from "../api";

// Icons
import EditIcon from "@mui/icons-material/Edit";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import LogoutIcon from "@mui/icons-material/Logout";
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';

// Components
import UploadPredict from "../components/UploadPredict";
import HistoryPanel from "../components/HistoryPanel";
import ResultCard from "../components/ResultCard";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [currentResult, setCurrentResult] = useState(null);
  
  // Edit Modal State
  const [openEdit, setOpenEdit] = useState(false);
  const [editData, setEditData] = useState({});
  
  const navigate = useNavigate();

  // --- Load Data ---
  const loadUserData = () => {
    const token = localStorage.getItem("token");
    if (!token) {
        navigate("/");
        return;
    }
    API.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    API.get("/me")
       .then(res => {
           setUser(res.data);
           // Pre-fill edit form with current data
           setEditData({
               fullname: res.data.fullname,
               phone: res.data.phone,
               address: res.data.address,
               sex: res.data.sex,
               medications: res.data.medications,
               password: "" // Keep password blank unless they want to change it
           });
       })
       .catch(() => navigate("/"));
  };

  useEffect(() => {
    loadUserData();
  }, [navigate]);

  const handleLogout = () => {
      localStorage.removeItem("token");
      navigate("/");
  };

  // --- Handle Edit Save ---
  const handleSaveProfile = async () => {
      try {
          // Remove empty password if user didn't type one
          const payload = { ...editData };
          if (!payload.password) delete payload.password;

          await API.put("/profile", payload);
          alert("Profile Updated!");
          setOpenEdit(false);
          loadUserData(); // Refresh UI
      } catch (err) {
          alert("Failed to update profile");
      }
  };

  if (!user) return <Typography sx={{p:5}}>Loading Medical Records...</Typography>;

  return (
    <Box sx={{ background: "#f4f6f8", minHeight: "100vh", pb: 8 }}>
      
      {/* --- Top Navbar --- */}
      <Paper elevation={0} sx={{ p: 2, mb: 4, background: "white", borderBottom: "1px solid #eee" }}>
        <Container maxWidth="xl">
            <Box display="flex" justifyContent="space-between" alignItems="center">
                
                {/* Left: Logo/Title */}
                <Box display="flex" alignItems="center" gap={1}>
                    <LocalHospitalIcon color="primary" fontSize="large" />
                    <Typography variant="h5" fontWeight="bold" color="primary">
                        PneumoScan AI
                    </Typography>
                </Box>

                {/* Right: User Info & Logout */}
                <Box display="flex" alignItems="center" gap={2}>
                    <Box textAlign="right" sx={{ display: { xs: 'none', sm: 'block' } }}>
                        <Typography variant="subtitle1" fontWeight="bold">{user.fullname}</Typography>
                        <Typography variant="caption" color="textSecondary">Patient ID: {user.id.slice(-6)}</Typography>
                    </Box>
                    <Avatar sx={{ bgcolor: "#1565C0" }}>
                        <AccountCircleIcon />
                    </Avatar>
                    <Button 
                        startIcon={<LogoutIcon />} 
                        color="error" 
                        onClick={handleLogout}
                        size="small"
                    >
                        Logout
                    </Button>
                </Box>
            </Box>
        </Container>
      </Paper>

      <Container maxWidth="xl">
        <Grid container spacing={3}>
            
            {/* --- LEFT COLUMN: User Profile & History --- */}
            <Grid item xs={12} md={4}>
                
                {/* 1. Professional Profile Card */}
                <Paper sx={{ p: 0, borderRadius: 3, mb: 3, overflow: "hidden", position: "relative" }}>
                    {/* Blue Header Background */}
                    <Box sx={{ background: "linear-gradient(45deg, #1565C0, #42a5f5)", height: 80 }} />
                    
                    {/* Edit Button (Top Right of Card) */}
                    <IconButton 
                        onClick={() => setOpenEdit(true)}
                        sx={{ position: "absolute", top: 10, right: 10, color: "white", bgcolor: "rgba(0,0,0,0.2)" }}
                    >
                        <EditIcon />
                    </IconButton>

                    <Box sx={{ px: 3, pb: 3, mt: -4 }}>
                        <Avatar sx={{ width: 70, height: 70, border: "4px solid white", bgcolor: "#0D47A1", fontSize: 30 }}>
                            {user.fullname[0]}
                        </Avatar>
                        
                        <Typography variant="h6" fontWeight="bold" sx={{ mt: 1 }}>{user.fullname}</Typography>
                        <Typography color="textSecondary" variant="body2">{user.email}</Typography>
                        
                        <Divider sx={{ my: 2 }} />
                        
                        <Grid container spacing={2}>
                            <Grid item xs={6}>
                                <Typography variant="caption" color="gray">Sex</Typography>
                                <Typography variant="body2" fontWeight="500">{user.sex}</Typography>
                            </Grid>
                            <Grid item xs={6}>
                                <Typography variant="caption" color="gray">Phone</Typography>
                                <Typography variant="body2" fontWeight="500">{user.phone}</Typography>
                            </Grid>
                            <Grid item xs={12}>
                                <Typography variant="caption" color="gray">Address</Typography>
                                <Typography variant="body2" fontWeight="500">{user.address}</Typography>
                            </Grid>
                            <Grid item xs={12}>
                                <Typography variant="caption" color="gray">Current Medications</Typography>
                                <Box sx={{ bgcolor: "#e3f2fd", p: 1, borderRadius: 1, mt: 0.5 }}>
                                    <Typography variant="body2" color="primary.dark">
                                        {user.medications || "None"}
                                    </Typography>
                                </Box>
                            </Grid>
                        </Grid>
                    </Box>
                </Paper>

                {/* 2. History Panel */}
                <Paper sx={{ p: 3, borderRadius: 3, minHeight: 400 }}>
                    <HistoryPanel historyData={user.history} />
                </Paper>
            </Grid>

            {/* --- RIGHT COLUMN: Upload & Results --- */}
            <Grid item xs={12} md={8}>
                <Paper sx={{ p: 4, borderRadius: 3, mb: 3 }}>
                    <Typography variant="h5" sx={{ mb:3, fontWeight:'bold', color:'#37474f' }}>
                        AI Diagnosis Center
                    </Typography>
                    
                    <UploadPredict 
                        onResult={(res) => setCurrentResult(res)} 
                        onRefresh={loadUserData} 
                    />

                    {currentResult && (
                        <Box sx={{ mt: 4 }}>
                            <Divider sx={{mb:2}}>Analysis Report</Divider>
                            <ResultCard result={currentResult} />
                        </Box>
                    )}
                </Paper>
            </Grid>
        </Grid>
      </Container>

      {/* --- EDIT PROFILE POPUP (DIALOG) --- */}
      <Dialog open={openEdit} onClose={() => setOpenEdit(false)} fullWidth maxWidth="sm">
          <DialogTitle>Edit Profile</DialogTitle>
          <DialogContent>
              <TextField fullWidth margin="dense" label="Full Name" 
                  value={editData.fullname || ""} 
                  onChange={(e) => setEditData({...editData, fullname: e.target.value})} 
              />
              <TextField fullWidth margin="dense" label="Phone Number" 
                  value={editData.phone || ""} 
                  onChange={(e) => setEditData({...editData, phone: e.target.value})} 
              />
              <TextField fullWidth margin="dense" label="Address" 
                  value={editData.address || ""} 
                  onChange={(e) => setEditData({...editData, address: e.target.value})} 
              />
              <TextField fullWidth margin="dense" label="Sex" 
                  value={editData.sex || ""} 
                  onChange={(e) => setEditData({...editData, sex: e.target.value})} 
              />
              <TextField fullWidth margin="dense" label="Medications" multiline rows={2}
                  value={editData.medications || ""} 
                  onChange={(e) => setEditData({...editData, medications: e.target.value})} 
              />
              <Divider sx={{my: 2}} />
              <Typography variant="caption" color="error">Leave blank if you don't want to change password</Typography>
              <TextField fullWidth margin="dense" label="New Password" type="password"
                  value={editData.password || ""} 
                  onChange={(e) => setEditData({...editData, password: e.target.value})} 
              />
          </DialogContent>
          <DialogActions sx={{p:3}}>
              <Button onClick={() => setOpenEdit(false)}>Cancel</Button>
              <Button onClick={handleSaveProfile} variant="contained">Save Changes</Button>
          </DialogActions>
      </Dialog>

    </Box>
  );
}