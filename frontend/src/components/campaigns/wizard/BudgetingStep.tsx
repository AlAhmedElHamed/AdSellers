import React from 'react';
import {
  Box,
  Alert,
} from '@mui/material';
import {
  AttachMoney,
  TrendingUp,
  LocalAtm,
  AccountBalance,
} from '@mui/icons-material';
import { useFormContext, Controller } from 'react-hook-form';
import { VisualSelectionGrid } from './VisualSelectionGrid';

const budgetOptions = [
  {
    id: 'starter',
    title: 'Starter',
    description: '$25-50/day • Small budget',
    icon: <LocalAtm />,
  },
  {
    id: 'growth',
    title: 'Growth',
    description: '$50-100/day • Balanced approach',
    icon: <TrendingUp />,
  },
  {
    id: 'scale',
    title: 'Scale',
    description: '$100-250/day • Aggressive growth',
    icon: <AttachMoney />,
  },
  {
    id: 'enterprise',
    title: 'Enterprise',
    description: '$250+/day • Maximum reach',
    icon: <AccountBalance />,
  },
];

const BudgetingStep: React.FC = () => {
  const { control, formState: { errors }, watch, setValue } = useFormContext();
  const selectedBudget = watch('budgetRange');

  const handleBudgetChange = (selectedValues: string[]) => {
    const budgetRange = selectedValues[0];
    setValue('budgetRange', budgetRange);
    
    // Set default daily budget based on selection
    switch (budgetRange) {
      case 'starter':
        setValue('dailyBudget', 35);
        setValue('budget', 1050); // 30 days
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
    
    // Set start date to tomorrow to avoid validation error
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setValue('startDate', tomorrow.toISOString().split('T')[0]);
    
    // Set end date to 30 days from start date
    const endDate = new Date(tomorrow);
    endDate.setDate(endDate.getDate() + 30);
    setValue('endDate', endDate.toISOString().split('T')[0]);
  };

  return (
    <Box sx={{ width: '100%', px: 0 }}>
      <Controller
        name="budgetRange"
        control={control}
        render={() => (
          <VisualSelectionGrid
            title="Choose your budget range"
            subtitle="Select a budget range that fits your goals. You can adjust the exact amount in the next step."
            options={budgetOptions}
            selectedValues={selectedBudget ? [selectedBudget] : []}
            onChange={handleBudgetChange}
            multiSelect={false}
            cardSize="medium"
          />
        )}
      />

      {errors.budgetRange && (
        <Alert severity="error" sx={{ mt: 3, mx: 'auto', maxWidth: 600 }}>
          {errors.budgetRange.message as string}
        </Alert>
      )}
    </Box>
  );
};

export { BudgetingStep };