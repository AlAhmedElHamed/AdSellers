import React from 'react';
import {
  Box,
  Typography,
  Button,
} from '@mui/material';
import { CheckCircle } from '@mui/icons-material';

interface ThankYouStepProps {
  onGoToDashboard: () => void;
}

const ThankYouStep: React.FC<ThankYouStepProps> = ({ onGoToDashboard }) => {
  return (
    <Box sx={{ textAlign: 'center', py: 6 }}>
      {/* Success Icon */}
      <Box sx={{ mb: 4 }}>
        <CheckCircle 
          sx={{ 
            fontSize: 80, 
            color: '#4CAF50',
            mb: 2
          }} 
        />
      </Box>

      {/* Success Message */}
      <Typography variant="h3" fontWeight="bold" sx={{ mb: 2 }}>
        That is all!
      </Typography>
      
      <Typography variant="body1" color="text.secondary" sx={{ mb: 6, maxWidth: 400, mx: 'auto' }}>
        Your campaign was successfully created! Now you can fully use our service.
      </Typography>

      {/* Action Button */}
      <Button
        variant="contained"
        onClick={onGoToDashboard}
        sx={{
          bgcolor: '#2c3e50',
          color: 'white',
          px: 6,
          py: 2,
          borderRadius: 2,
          textTransform: 'none',
          fontSize: '1rem',
          fontWeight: 600,
          '&:hover': {
            bgcolor: '#34495e',
          },
        }}
      >
        GO TO DASHBOARD
      </Button>
    </Box>
  );
};

export { ThankYouStep };
