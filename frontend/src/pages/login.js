import React, { useState } from "react";
import { TextField, Button, Container, Paper, Typography, Box, Alert } from "@mui/material";
import { useNavigate } from "react-router-dom";
import API from "../api";

export default function Login() {
  const [isSignup, setIsSignup] = useState(false);
  const [formData, setFormData] = useState({ email: "", password: "", fullname: "", phone: "", address: "", sex: "Male" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    setError("");
    try {
      if (isSignup) {
        await API.post("/register", formData);
        setIsSignup(false); // Switch to login after signup
        alert("Registration Successful! Please Login.");
      } else {
        // Login requires x-www-form-urlencoded for OAuth2 standard
        const params = new URLSearchParams();
        params.append('username', formData.email);
        params.append('password', formData.password);
        
        const res = await API.post("/token", params);
        localStorage.setItem("token", res.data.access_token); // Store JWT
        navigate("/dashboard");
      }
    } catch (err) {
        console.error(err);
        setError("Invalid Credentials or Server Error");
    }
  };

  return (
    <Box sx={{ height: "100vh", display: "flex", alignItems: "center", background: "#f0f2f5" }}>
      <Container maxWidth="sm">
        <Paper elevation={3} sx={{ p: 4, borderRadius: 3 }}>
          <Typography variant="h4" align="center" color="primary" gutterBottom fontWeight="bold">
            {isSignup ? "Patient Registration" : "Hospital Portal Login"}
          </Typography>
          
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          {isSignup && (
            <>
              <TextField fullWidth label="Full Name" name="fullname" margin="normal" onChange={handleChange} />
              <TextField fullWidth label="Phone Number" name="phone" margin="normal" onChange={handleChange} />
              <TextField fullWidth label="Address" name="address" margin="normal" onChange={handleChange} />
              <TextField fullWidth label="Sex" name="sex" margin="normal" onChange={handleChange} />
              <TextField fullWidth label="Current Medications" name="medications" margin="normal" onChange={handleChange} />
            </>
          )}
          
          <TextField fullWidth label="Email" name="email" margin="normal" onChange={handleChange} />
          <TextField fullWidth type="password" label="Password" name="password" margin="normal" onChange={handleChange} />

          <Button fullWidth variant="contained" size="large" sx={{ mt: 3, py: 1.5 }} onClick={handleSubmit}>
            {isSignup ? "Register Patient" : "Login"}
          </Button>

          <Button fullWidth sx={{ mt: 2 }} onClick={() => setIsSignup(!isSignup)}>
            {isSignup ? "Already have an account? Login" : "New Patient? Register Here"}
          </Button>
        </Paper>
      </Container>
    </Box>
  );
}