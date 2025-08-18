import React from 'react';
import {
  Box,
  Typography,
  Button,
} from '@mui/material';
import { useFormContext } from 'react-hook-form';

const budgetOptions = [
  { id: 'starter', name: 'Starter', amount: '$25-50/day', description: 'Small budget for testing' },
  { id: 'growth', name: 'Growth', amount: '$50-100/day', description: 'Balanced approach for scaling' },
  { id: 'scale', name: 'Scale', amount: '$100-250/day', description: 'Aggressive growth strategy' },
  { id: 'enterprise', name: 'Enterprise', amount: '$250+/day', description: 'Maximum reach and impact' },
];

const NewBudgetStep: React.FC = () => {
  const { setValue, watch } = useFormContext();
  const selectedBudget = watch('budgetRange');

  const handleBudgetSelect = (budgetId: string) => {
    setValue('budgetRange', budgetId);
    
    // Set default values based on selection
    switch (budgetId) {
      case 'starter':
        setValue('dailyBudget', 35);
        setValue('budget', 1050);
        break;
      case 'growth':
        setValue('dailyBudget', 75);
        setValue('budget', 2250);
        break;
      case 'scale':
        setValue('dailyBudget', 175);
        setValue('budget', 5250);
        break;
      case 'enterprise':
        setValue('dailyBudget', 350);
        setValue('budget', 10500);
        break;
    }
    
    // Set start date to tomorrow and end date to 30 days later
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setValue('startDate', tomorrow.toISOString().split('T')[0]);
    
    const endDate = new Date(tomorrow);
    endDate.setDate(endDate.getDate() + 30);
    setValue('endDate', endDate.toISOString().split('T')[0]);
  };

  return (
    <Box sx={{ textAlign: 'center', py: 4 }}>
      <Typography variant="h4" fontWeight="bold" sx={{ mb: 2 }}>
        Choose your budget range
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 6 }}>
        Select a budget range that fits your goals. You can adjust the exact amount later.
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 450, mx: 'auto' }}>
        {budgetOptions.map((budget) => (
          <Button
            key={budget.id}
            variant={selectedBudget === budget.id ? 'contained' : 'outlined'}
            onClick={() => handleBudgetSelect(budget.id)}
            sx={{
              py: 2.5,
              px: 4,
              borderRadius: 2,
              textTransform: 'none',
              textAlign: 'left',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              bgcolor: selectedBudget === budget.id ? '#ff9500' : 'transparent',
              borderColor: selectedBudget === budget.id ? '#ff9500' : '#e0e0e0',
              color: selectedBudget === budget.id ? 'white' : '#333',
              '&:hover': {
                bgcolor: selectedBudget === budget.id ? '#e6850e' : 'rgba(255, 149, 0, 0.1)',
                borderColor: '#ff9500',
              },
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center', mb: 0.5 }}>
              <Typography variant="subtitle1" fontWeight="600">
                {budget.name}
              </Typography>
              <Typography variant="subtitle1" fontWeight="600">
                {budget.amount}
              </Typography>
            </Box>
            <Typography 
              variant="body2" 
              sx={{ 
                opacity: selectedBudget === budget.id ? 0.9 : 0.7,
                fontSize: '0.875rem'
              }}
            >
              {budget.description}
            </Typography>
          </Button>
        ))}
      </Box>
    </Box>
  );
};

export { NewBudgetStep };
