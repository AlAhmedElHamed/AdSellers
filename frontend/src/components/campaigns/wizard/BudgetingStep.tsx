import React from 'react';
import {
  Box,
  Typography,
  Grid,
  TextField,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Card,
  CardContent,
  Alert,
  Slider,
  InputAdornment,
  Switch,
  Chip,
} from '@mui/material';
import {
  CalendarToday as CalendarIcon,
  TrendingUp as TrendingUpIcon,
  Schedule as ScheduleIcon,
} from '@mui/icons-material';
import { useFormContext, Controller } from 'react-hook-form';
import { addDays, format } from 'date-fns';

interface BudgetRecommendation {
  type: 'conservative' | 'moderate' | 'aggressive';
  name: string;
  description: string;
  dailyBudget: number;
  totalBudget: number;
  duration: number;
  color: 'success' | 'warning' | 'error';
}

const getBudgetRecommendations = (objective: string, platform: string): BudgetRecommendation[] => {
  const baseMultiplier = platform === 'tiktok' ? 1.5 : platform === 'linkedin' ? 2 : 1;
  
  return [
    {
      type: 'conservative',
      name: 'Conservative',
      description: 'Lower risk, steady results',
      dailyBudget: Math.round(25 * baseMultiplier),
      totalBudget: Math.round(750 * baseMultiplier),
      duration: 30,
      color: 'success',
    },
    {
      type: 'moderate',
      name: 'Moderate',
      description: 'Balanced approach, good ROI',
      dailyBudget: Math.round(50 * baseMultiplier),
      totalBudget: Math.round(1500 * baseMultiplier),
      duration: 30,
      color: 'warning',
    },
    {
      type: 'aggressive',
      name: 'Aggressive',
      description: 'Fast results, higher investment',
      dailyBudget: Math.round(100 * baseMultiplier),
      totalBudget: Math.round(3000 * baseMultiplier),
      duration: 30,
      color: 'error',
    },
  ];
};

export const BudgetingStep: React.FC = () => {
  const {
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext();

  const platform = watch('platform');
  const objective = watch('objective');
  const budget = watch('budget');
  const dailyBudget = watch('dailyBudget');
  const startDate = watch('startDate');
  const endDate = watch('endDate');
  const hasEndDate = !!endDate;

  const recommendations = getBudgetRecommendations(objective, platform);
  
  const calculateDuration = () => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  };

  const duration = calculateDuration();
  const estimatedReach = Math.round((dailyBudget || 0) * 100 * (platform === 'tiktok' ? 1.5 : 1));
  const estimatedClicks = Math.round(estimatedReach * 0.02);

  const handleRecommendationSelect = (recommendation: BudgetRecommendation) => {
    setValue('budget', recommendation.totalBudget);
    setValue('dailyBudget', recommendation.dailyBudget);
    if (!endDate) {
      const calculatedEndDate = format(addDays(new Date(startDate), recommendation.duration), 'yyyy-MM-dd');
      setValue('endDate', calculatedEndDate);
    }
  };

  const handleDailyBudgetChange = (value: number) => {
    setValue('dailyBudget', value);
    if (duration > 0) {
      setValue('budget', value * duration);
    }
  };

  const handleTotalBudgetChange = (value: number) => {
    setValue('budget', value);
    if (duration > 0) {
      setValue('dailyBudget', Math.round(value / duration));
    }
  };

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Budget & Schedule
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Set your campaign budget and schedule to control spending and timing.
      </Typography>

      {/* Budget Recommendations */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          Recommended Budget Plans
        </Typography>
        <Grid container spacing={2}>
          {recommendations.map((rec) => (
            <Grid item xs={12} md={4} key={rec.type}>
              <Card
                variant="outlined"
                sx={{
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  '&:hover': {
                    elevation: 4,
                    transform: 'translateY(-2px)',
                  },
                }}
                onClick={() => handleRecommendationSelect(rec)}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Chip
                      label={rec.name}
                      color={rec.color}
                      size="small"
                      sx={{ mr: 1 }}
                    />
                    <TrendingUpIcon color={rec.color} fontSize="small" />
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {rec.description}
                  </Typography>
                  <Typography variant="h6" color="primary">
                    ${rec.dailyBudget}/day
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    ${rec.totalBudget} total ({rec.duration} days)
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Custom Budget Settings */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Typography variant="h6" gutterBottom>
            Budget Settings
          </Typography>
          
          <Controller
            name="dailyBudget"
            control={control}
            render={({ field }) => (
              <Box sx={{ mb: 3 }}>
                <Typography gutterBottom>Daily Budget: ${field.value || 0}</Typography>
                <Slider
                  {...field}
                  min={5}
                  max={500}
                  step={5}
                  valueLabelDisplay="auto"
                  valueLabelFormat={(value) => `$${value}`}
                  onChange={(_, value) => handleDailyBudgetChange(value as number)}
                  sx={{ mb: 2 }}
                />
                <TextField
                  value={field.value || ''}
                  onChange={(e) => handleDailyBudgetChange(Number(e.target.value))}
                  type="number"
                  label="Daily Budget"
                  fullWidth
                  InputProps={{
                    startAdornment: <InputAdornment position="start">$</InputAdornment>,
                  }}
                  error={!!errors.dailyBudget}
                  helperText={errors.dailyBudget?.message as string}
                />
              </Box>
            )}
          />

          <Controller
            name="budget"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Total Budget"
                type="number"
                fullWidth
                required
                InputProps={{
                  startAdornment: <InputAdornment position="start">$</InputAdornment>,
                }}
                error={!!errors.budget}
                helperText={errors.budget?.message as string || 'Total campaign budget'}
                onChange={(e) => handleTotalBudgetChange(Number(e.target.value))}
              />
            )}
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography variant="h6" gutterBottom>
            Schedule Settings
          </Typography>
          
          <Controller
            name="startDate"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Start Date"
                type="date"
                fullWidth
                required
                InputLabelProps={{ shrink: true }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <CalendarIcon />
                    </InputAdornment>
                  ),
                }}
                error={!!errors.startDate}
                helperText={errors.startDate?.message as string}
                sx={{ mb: 2 }}
              />
            )}
          />

          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Controller
              name="endDate"
              control={control}
              render={({ field: { value, onChange } }) => (
                <FormControlLabel
                  control={
                    <Switch
                      checked={!!value}
                      onChange={(e) => {
                        if (e.target.checked) {
                          const defaultEndDate = format(addDays(new Date(startDate), 30), 'yyyy-MM-dd');
                          onChange(defaultEndDate);
                        } else {
                          onChange('');
                        }
                      }}
                    />
                  }
                  label="Set end date"
                />
              )}
            />
          </Box>

          {hasEndDate && (
            <Controller
              name="endDate"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="End Date"
                  type="date"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <ScheduleIcon />
                      </InputAdornment>
                    ),
                  }}
                  error={!!errors.endDate}
                  helperText={errors.endDate?.message as string}
                />
              )}
            />
          )}

          {duration > 0 && (
            <Alert severity="info" sx={{ mt: 2 }}>
              <Typography variant="body2">
                Campaign duration: {duration} days
              </Typography>
            </Alert>
          )}
        </Grid>
      </Grid>

      {/* Budget Summary */}
      {(dailyBudget || budget) && (
        <Card variant="outlined" sx={{ mt: 4, bgcolor: 'background.paper' }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Budget Summary & Estimates
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6} md={3}>
                <Typography variant="body2" color="text.secondary">
                  Daily Budget
                </Typography>
                <Typography variant="h6">${dailyBudget || 0}</Typography>
              </Grid>
              <Grid item xs={6} md={3}>
                <Typography variant="body2" color="text.secondary">
                  Total Budget
                </Typography>
                <Typography variant="h6">${budget || 0}</Typography>
              </Grid>
              <Grid item xs={6} md={3}>
                <Typography variant="body2" color="text.secondary">
                  Est. Daily Reach
                </Typography>
                <Typography variant="h6">{estimatedReach.toLocaleString()}</Typography>
              </Grid>
              <Grid item xs={6} md={3}>
                <Typography variant="body2" color="text.secondary">
                  Est. Daily Clicks
                </Typography>
                <Typography variant="h6">{estimatedClicks.toLocaleString()}</Typography>
              </Grid>
            </Grid>
            <Alert severity="warning" sx={{ mt: 2 }}>
              <Typography variant="body2">
                These are estimates based on platform averages. Actual results may vary based on targeting, creative quality, and market conditions.
              </Typography>
            </Alert>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default BudgetingStep;