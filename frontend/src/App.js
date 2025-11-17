import React, { useState } from 'react';
import { Container, Typography, Box, Tabs, Tab } from '@mui/material';
import UploadPredict from './components/UploadPredict';
import ResultCard from './components/ResultCard';
import HistoryPanel from './components/HistoryPanel';

export default function App(){
  const [result, setResult] = useState(null);
  const [tab, setTab] = useState(0);

  return (
    <Box sx={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #e1f5fe 0%, #b3e5fc 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      py: 6
    }}>
      <Container maxWidth="md">
        <Typography variant="h4" align="center" sx={{ fontWeight:800, mb:3, color:'#0D47A1' }}>
          Pneumonia Detection — Demo
        </Typography>

        <Tabs value={tab} onChange={(e,val)=>setTab(val)} centered sx={{ mb:3 }}>
          <Tab label="Predict" />
          <Tab label="History" />
        </Tabs>

        {tab === 0 && (
          <>
            <UploadPredict onResult={setResult} />
            {result && <ResultCard result={result} />}
          </>
        )}

        {tab === 1 && (
          <HistoryPanel />
        )}
      </Container>
    </Box>
  );
}
