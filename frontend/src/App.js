import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Import the new pages you created
import Login from './pages/login';
import Dashboard from './pages/dashboard';

export default function App() {
  return (
    <Router>
      <Routes>
        {/* This sets the Login page as the first thing you see */}
        <Route path="/" element={<Login />} />

        {/* This is the page you go to AFTER logging in */}
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </Router>
  );
}