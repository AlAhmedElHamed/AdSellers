import React, { useMemo } from 'react';
import {
  Paper,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  LinearProgress,
  Chip,
  Stack,
  Divider,
  Alert,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  TrendingFlat as TrendingFlatIcon,
  Visibility as ViewsIcon,
  TouchApp as MouseIcon,
  AttachMoney as MoneyIcon,
  ShoppingCart as ConversionsIcon,
} from '@mui/icons-material';
import { format, differenceInDays } from 'date-fns';

interface MetricsComparisonProps {
  current: Record<string, number>;
  previous: Record<string, number>;
  dateRange: {
    from: Date;
    to: Date;
  };
  title?: string;
}

interface MetricComparison {
  key: string;
  label: string;
  icon: React.ElementType;
  current: number;
  previous: number;
  change: number;
  changePercent: number;
  format: (value: number) => string;
  isGoodChange: (change: number) => boolean;
}

const metricDefinitions = {
  impressions: {
    label: 'Impressions',
    icon: ViewsIcon,
    format: (value: number) => value.toLocaleString(),
    isGoodChange: (change: number) => change > 0,
  },
  clicks: {
    label: 'Clicks',
    icon: MouseIcon,
    format: (value: number) => value.toLocaleString(),
    isGoodChange: (change: number) => change > 0,
  },
  spend: {
    label: 'Spend',
    icon: MoneyIcon,
    format: (value: number) => `$${value.toFixed(2)}`,
    isGoodChange: (change: number) => change < 0, // Lower spend is better
  },
  conversions: {
    label: 'Conversions',
    icon: ConversionsIcon,
    format: (value: number) => value.toLocaleString(),
    isGoodChange: (change: number) => change > 0,
  },
  ctr: {
    label: 'CTR',
    icon: MouseIcon,
    format: (value: number) => `${value.toFixed(2)}%`,
    isGoodChange: (change: number) => change > 0,
  },
  cpc: {
    label: 'CPC',
    icon: MoneyIcon,
    format: (value: number) => `$${value.toFixed(2)}`,
    isGoodChange: (change: number) => change < 0, // Lower CPC is better
  },
  cpm: {
    label: 'CPM',
    icon: MoneyIcon,
    format: (value: number) => `$${value.toFixed(2)}`,
    isGoodChange: (change: number) => change < 0, // Lower CPM is better
  },
  conversionRate: {
    label: 'Conversion Rate',
    icon: ConversionsIcon,
    format: (value: number) => `${value.toFixed(2)}%`,
    isGoodChange: (change: number) => change > 0,
  },
  roas: {
    label: 'ROAS',
    icon: MoneyIcon,
    format: (value: number) => `${value.toFixed(2)}x`,
    isGoodChange: (change: number) => change > 0,
  },
};

export const MetricsComparison: React.FC<MetricsComparisonProps> = ({
  current,
  previous,
  dateRange,
  title = 'Period Comparison',
}) => {
  const comparisons = useMemo(() => {
    const results: MetricComparison[] = [];
    
    // Calculate derived metrics for current period
    const currentDerived = {
      ...current,
      ctr: current.impressions > 0 ? (current.clicks / current.impressions) * 100 : 0,
      cpc: current.clicks > 0 ? current.spend / current.clicks : 0,
      cpm: current.impressions > 0 ? (current.spend / current.impressions) * 1000 : 0,
      conversionRate: current.clicks > 0 ? (current.conversions / current.clicks) * 100 : 0,
      roas: current.spend > 0 ? (current.revenue || 0) / current.spend : 0,
    };
    
    // Calculate derived metrics for previous period
    const previousDerived = {
      ...previous,
      ctr: previous.impressions > 0 ? (previous.clicks / previous.impressions) * 100 : 0,
      cpc: previous.clicks > 0 ? previous.spend / previous.clicks : 0,
      cpm: previous.impressions > 0 ? (previous.spend / previous.impressions) * 1000 : 0,
      conversionRate: previous.clicks > 0 ? (previous.conversions / previous.clicks) * 100 : 0,
      roas: previous.spend > 0 ? (previous.revenue || 0) / previous.spend : 0,
    };
    
    // Create comparisons for available metrics
    Object.keys(metricDefinitions).forEach((key) => {
      const definition = metricDefinitions[key as keyof typeof metricDefinitions];
      const currentValue = currentDerived[key as keyof typeof currentDerived] || 0;
      const previousValue = previousDerived[key as keyof typeof previousDerived] || 0;
      
      // Skip if both values are 0
      if (currentValue === 0 && previousValue === 0) return;
      
      const change = currentValue - previousValue;
      const changePercent = previousValue !== 0 ? (change / previousValue) * 100 : 
        currentValue > 0 ? 100 : 0;
      
      results.push({
        key,
        label: definition.label,
        icon: definition.icon,
        current: currentValue,
        previous: previousValue,
        change,
        changePercent,
        format: definition.format,
        isGoodChange: definition.isGoodChange,
      });
    });
    
    return results;
  }, [current, previous]);

  const periodLength = differenceInDays(dateRange.to, dateRange.from) + 1;
  
  const getChangeColor = (comparison: MetricComparison) => {
    if (comparison.change === 0) return 'text.secondary';
    const isGood = comparison.isGoodChange(comparison.change);
    return isGood ? 'success.main' : 'error.main';
  };
  
  const getChangeIcon = (comparison: MetricComparison) => {
    if (comparison.change > 0) return TrendingUpIcon;
    if (comparison.change < 0) return TrendingDownIcon;
    return TrendingFlatIcon;
  };
  
  const getPerformanceScore = () => {
    if (comparisons.length === 0) return 0;
    
    const scores = comparisons.map((comp) => {
      if (comp.change === 0) return 0;
      const isGood = comp.isGoodChange(comp.change);
      return isGood ? 1 : -1;
    });
    
    const totalScore = scores.reduce((sum, score) => sum + score, 0);
    return (totalScore / comparisons.length) * 100;
  };
  
  const performanceScore = getPerformanceScore();
  const performanceLabel = 
    performanceScore > 20 ? 'Excellent' :
    performanceScore > 0 ? 'Good' :
    performanceScore > -20 ? 'Fair' : 'Needs Improvement';
  
  const performanceColor = 
    performanceScore > 20 ? 'success' :
    performanceScore > 0 ? 'info' :
    performanceScore > -20 ? 'warning' : 'error';

  const MetricComparisonCard: React.FC<{ comparison: MetricComparison }> = ({ comparison }) => {
    const ChangeIcon = getChangeIcon(comparison);
    const changeColor = getChangeColor(comparison);
    
    return (
      <Card sx={{ height: '100%' }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <comparison.icon sx={{ mr: 1, color: 'primary.main' }} />
              <Typography variant="subtitle2">
                {comparison.label}
              </Typography>
            </Box>
            <ChangeIcon sx={{ color: changeColor, fontSize: '1.2rem' }} />
          </Box>
          
          <Box sx={{ mb: 2 }}>
            <Typography variant="h5" component="div" gutterBottom>
              {comparison.format(comparison.current)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Previous: {comparison.format(comparison.previous)}
            </Typography>
          </Box>
          
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography
              variant="body2"
              sx={{ color: changeColor, fontWeight: 'medium' }}
            >
              {comparison.change > 0 ? '+' : ''}{comparison.format(comparison.change)}
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: changeColor, fontWeight: 'medium' }}
            >
              {comparison.changePercent > 0 ? '+' : ''}{comparison.changePercent.toFixed(1)}%
            </Typography>
          </Box>
          
          {/* Progress bar showing relative change */}
          <Box sx={{ mt: 2 }}>
            <LinearProgress
              variant="determinate"
              value={Math.min(Math.abs(comparison.changePercent), 100)}
              color={comparison.isGoodChange(comparison.change) ? 'success' : 'error'}
              sx={{ height: 4, borderRadius: 2 }}
            />
          </Box>
        </CardContent>
      </Card>
    );
  };

  if (comparisons.length === 0) {
    return (
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          {title}
        </Typography>
        <Alert severity="info">
          No data available for comparison.
        </Alert>
      </Paper>
    );
  }

  return (
    <Paper sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6">
          {title}
        </Typography>
        
        <Stack direction="row" spacing={1} alignItems="center">
          <Chip
            label={performanceLabel}
            color={performanceColor as any}
            size="small"
          />
          <Typography variant="caption" color="text.secondary">
            {periodLength} day{periodLength !== 1 ? 's' : ''}
          </Typography>
        </Stack>
      </Box>
      
      {/* Period Info */}
      <Box sx={{ mb: 3, p: 2, backgroundColor: 'grey.50', borderRadius: 1 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              Current Period
            </Typography>
            <Typography variant="body1" fontWeight="medium">
              {format(dateRange.from, 'MMM dd, yyyy')} - {format(dateRange.to, 'MMM dd, yyyy')}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              Performance Score
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <LinearProgress
                variant="determinate"
                value={Math.abs(performanceScore)}
                color={performanceColor as any}
                sx={{ flexGrow: 1, mr: 1, height: 6, borderRadius: 3 }}
              />
              <Typography variant="body2" fontWeight="medium">
                {performanceScore.toFixed(0)}%
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Box>
      
      {/* Metrics Grid */}
      <Grid container spacing={2}>
        {comparisons.map((comparison) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={comparison.key}>
            <MetricComparisonCard comparison={comparison} />
          </Grid>
        ))}
      </Grid>
      
      {/* Summary */}
      <Divider sx={{ my: 3 }} />
      
      <Box>
        <Typography variant="subtitle2" gutterBottom>
          Key Insights
        </Typography>
        
        <Stack spacing={1}>
          {comparisons
            .filter(comp => Math.abs(comp.changePercent) > 10)
            .sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent))
            .slice(0, 3)
            .map((comp) => {
              const isGood = comp.isGoodChange(comp.change);
              const direction = comp.change > 0 ? 'increased' : 'decreased';
              
              return (
                <Typography
                  key={comp.key}
                  variant="body2"
                  sx={{ color: isGood ? 'success.main' : 'error.main' }}
                >
                  • {comp.label} {direction} by {Math.abs(comp.changePercent).toFixed(1)}%
                  {isGood ? ' ✓' : ' ⚠️'}
                </Typography>
              );
            })}
          
          {comparisons.filter(comp => Math.abs(comp.changePercent) > 10).length === 0 && (
            <Typography variant="body2" color="text.secondary">
              No significant changes detected (±10% threshold)
            </Typography>
          )}
        </Stack>
      </Box>
    </Paper>
  );
};

export default MetricsComparison;