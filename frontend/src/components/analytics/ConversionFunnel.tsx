import React, { useState, useMemo } from 'react';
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
  Tooltip,
  IconButton,
  ToggleButton,
  ToggleButtonGroup,
  Alert,
} from '@mui/material';
import {
  Visibility as ViewsIcon,
  TouchApp as MouseIcon,
  ShoppingCart as CartIcon,
  Payment as PaymentIcon,
  CheckCircle as CompleteIcon,
  TrendingDown as DropoffIcon,
  Info as InfoIcon,
  BarChart as BarIcon,
  Timeline as FunnelIcon,
} from '@mui/icons-material';
import {
  FunnelChart,
  Funnel,
  LabelList,
  ResponsiveContainer,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
} from 'recharts';

interface ConversionFunnelProps {
  data: FunnelStage[];
}

interface FunnelStage {
  stage: string;
  count: number;
  label?: string;
  description?: string;
}

const stageConfigs: Record<string, {
  icon: React.ElementType;
  color: string;
  label: string;
  description: string;
}> = {
  impressions: {
    icon: ViewsIcon,
    color: '#1976d2',
    label: 'Impressions',
    description: 'Users who saw your ad',
  },
  clicks: {
    icon: MouseIcon,
    color: '#388e3c',
    label: 'Clicks',
    description: 'Users who clicked on your ad',
  },
  'landing_page_views': {
    icon: ViewsIcon,
    color: '#f57c00',
    label: 'Landing Page Views',
    description: 'Users who visited your landing page',
  },
  'add_to_cart': {
    icon: CartIcon,
    color: '#7b1fa2',
    label: 'Add to Cart',
    description: 'Users who added items to cart',
  },
  'initiate_checkout': {
    icon: PaymentIcon,
    color: '#d32f2f',
    label: 'Initiate Checkout',
    description: 'Users who started checkout process',
  },
  'purchase': {
    icon: CompleteIcon,
    color: '#2e7d32',
    label: 'Purchase',
    description: 'Users who completed purchase',
  },
  'conversions': {
    icon: CompleteIcon,
    color: '#2e7d32',
    label: 'Conversions',
    description: 'Users who completed the desired action',
  },
};

type ViewType = 'funnel' | 'bar';

export const ConversionFunnel: React.FC<ConversionFunnelProps> = ({ data }) => {
  const [viewType, setViewType] = useState<ViewType>('funnel');

  // Process and sort data
  const processedData = useMemo(() => {
    if (!data || data.length === 0) return [];

    // Sort stages by count (descending) to create proper funnel
    const sorted = [...data].sort((a, b) => b.count - a.count);
    
    return sorted.map((stage, index) => {
      const config = stageConfigs[stage.stage] || {
        icon: InfoIcon,
        color: '#666666',
        label: stage.label || stage.stage,
        description: stage.description || `Stage: ${stage.stage}`,
      };
      
      const previousStage = index > 0 ? sorted[index - 1] : null;
      const conversionRate = previousStage ? (stage.count / previousStage.count) * 100 : 100;
      const dropoffRate = previousStage ? ((previousStage.count - stage.count) / previousStage.count) * 100 : 0;
      const dropoffCount = previousStage ? previousStage.count - stage.count : 0;
      
      return {
        ...stage,
        ...config,
        conversionRate,
        dropoffRate,
        dropoffCount,
        fill: config.color,
      };
    });
  }, [data]);

  // Calculate overall funnel metrics
  const funnelMetrics = useMemo(() => {
    if (processedData.length === 0) return null;
    
    const firstStage = processedData[0];
    const lastStage = processedData[processedData.length - 1];
    
    const overallConversionRate = (lastStage.count / firstStage.count) * 100;
    const totalDropoff = firstStage.count - lastStage.count;
    const dropoffRate = (totalDropoff / firstStage.count) * 100;
    
    // Find the stage with highest dropoff
    const stageDropoffs = processedData.slice(1).map((stage, index) => ({
      stage: stage.label,
      dropoff: stage.dropoffCount,
      dropoffRate: stage.dropoffRate,
    }));
    
    const highestDropoff = stageDropoffs.reduce((max, current) => 
      current.dropoff > max.dropoff ? current : max, 
      stageDropoffs[0] || { stage: '', dropoff: 0, dropoffRate: 0 }
    );
    
    return {
      overallConversionRate,
      totalDropoff,
      dropoffRate,
      highestDropoff,
      stages: processedData.length,
    };
  }, [processedData]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <Paper sx={{ p: 2, maxWidth: 300 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <data.icon sx={{ mr: 1, color: data.color }} />
            <Typography variant="subtitle2">
              {data.label}
            </Typography>
          </Box>
          <Typography variant="body2" gutterBottom>
            {data.description}
          </Typography>
          <Typography variant="h6" gutterBottom>
            {data.count.toLocaleString()} users
          </Typography>
          {data.conversionRate < 100 && (
            <Typography variant="body2" color="text.secondary">
              {data.conversionRate.toFixed(1)}% conversion from previous stage
            </Typography>
          )}
          {data.dropoffCount > 0 && (
            <Typography variant="body2" color="error.main">
              {data.dropoffCount.toLocaleString()} users dropped off ({data.dropoffRate.toFixed(1)}%)
            </Typography>
          )}
        </Paper>
      );
    }
    return null;
  };

  const FunnelChartView = () => (
    <Box sx={{ height: 400 }}>
      <ResponsiveContainer width="100%" height="100%">
        <FunnelChart>
          <Funnel
            dataKey="count"
            data={processedData}
            isAnimationActive
          >
            <LabelList position="center" fill="#fff" stroke="none" />
            {processedData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Funnel>
          <RechartsTooltip content={<CustomTooltip />} />
        </FunnelChart>
      </ResponsiveContainer>
    </Box>
  );

  const BarChartView = () => (
    <Box sx={{ height: 400 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={processedData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="label" 
            tick={{ fontSize: 12 }}
            angle={-45}
            textAnchor="end"
            height={100}
          />
          <YAxis 
            tick={{ fontSize: 12 }}
            tickFormatter={(value) => value.toLocaleString()}
          />
          <RechartsTooltip content={<CustomTooltip />} />
          <Bar dataKey="count" fill="#1976d2">
            {processedData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Box>
  );

  const StageCard: React.FC<{ stage: any; index: number }> = ({ stage, index }) => {
    const isFirst = index === 0;
    const isLast = index === processedData.length - 1;
    
    return (
      <Card sx={{ height: '100%', position: 'relative' }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <stage.icon sx={{ mr: 1, color: stage.color }} />
            <Typography variant="h6" component="div">
              {stage.label}
            </Typography>
          </Box>
          
          <Typography variant="h4" component="div" gutterBottom>
            {stage.count.toLocaleString()}
          </Typography>
          
          <Typography variant="body2" color="text.secondary" gutterBottom>
            {stage.description}
          </Typography>
          
          {!isFirst && (
            <Box sx={{ mt: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2">
                  Conversion Rate
                </Typography>
                <Typography variant="body2" fontWeight="medium">
                  {stage.conversionRate.toFixed(1)}%
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={stage.conversionRate}
                color={stage.conversionRate > 50 ? 'success' : stage.conversionRate > 25 ? 'warning' : 'error'}
                sx={{ height: 6, borderRadius: 3 }}
              />
              
              {stage.dropoffCount > 0 && (
                <Box sx={{ mt: 1, display: 'flex', alignItems: 'center' }}>
                  <DropoffIcon sx={{ fontSize: '1rem', mr: 0.5, color: 'error.main' }} />
                  <Typography variant="caption" color="error.main">
                    {stage.dropoffCount.toLocaleString()} dropped off
                  </Typography>
                </Box>
              )}
            </Box>
          )}
          
          {isFirst && (
            <Chip
              label="Entry Point"
              size="small"
              color="primary"
              sx={{ mt: 1 }}
            />
          )}
          
          {isLast && (
            <Chip
              label="Final Conversion"
              size="small"
              color="success"
              sx={{ mt: 1 }}
            />
          )}
        </CardContent>
        
        {/* Arrow to next stage */}
        {!isLast && (
          <Box
            sx={{
              position: 'absolute',
              right: -20,
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 1,
              backgroundColor: 'background.paper',
              borderRadius: '50%',
              width: 40,
              height: 40,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2px solid',
              borderColor: 'divider',
            }}
          >
            <Typography variant="h6" color="primary">
              →
            </Typography>
          </Box>
        )}
      </Card>
    );
  };

  if (!data || data.length === 0) {
    return (
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Conversion Funnel
        </Typography>
        <Alert severity="info">
          No funnel data available. Conversion tracking may not be set up.
        </Alert>
      </Paper>
    );
  }

  return (
    <Paper sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6">
          Conversion Funnel
        </Typography>
        
        <ToggleButtonGroup
          value={viewType}
          exclusive
          onChange={(_, newViewType) => newViewType && setViewType(newViewType)}
          size="small"
        >
          <ToggleButton value="funnel">
            <Tooltip title="Funnel Chart">
              <FunnelIcon />
            </Tooltip>
          </ToggleButton>
          <ToggleButton value="bar">
            <Tooltip title="Bar Chart">
              <BarIcon />
            </Tooltip>
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Funnel Metrics Summary */}
      {funnelMetrics && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="primary.main">
                  {funnelMetrics.overallConversionRate.toFixed(1)}%
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Overall Conversion Rate
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="error.main">
                  {funnelMetrics.totalDropoff.toLocaleString()}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total Dropoff
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="warning.main">
                  {funnelMetrics.highestDropoff.dropoffRate.toFixed(1)}%
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Highest Dropoff Rate
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  at {funnelMetrics.highestDropoff.stage}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="info.main">
                  {funnelMetrics.stages}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Funnel Stages
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Chart */}
      {viewType === 'funnel' && <FunnelChartView />}
      {viewType === 'bar' && <BarChartView />}

      {/* Stage Details */}
      <Box sx={{ mt: 4 }}>
        <Typography variant="h6" gutterBottom>
          Stage Details
        </Typography>
        
        <Grid container spacing={2} sx={{ position: 'relative' }}>
          {processedData.map((stage, index) => (
            <Grid item xs={12} md={6} lg={4} key={stage.stage}>
              <StageCard stage={stage} index={index} />
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Insights */}
      {funnelMetrics && (
        <Box sx={{ mt: 3, p: 2, backgroundColor: 'grey.50', borderRadius: 1 }}>
          <Typography variant="subtitle2" gutterBottom>
            Key Insights
          </Typography>
          
          <Stack spacing={1}>
            <Typography variant="body2">
              • {funnelMetrics.overallConversionRate.toFixed(1)}% of users who saw your ad completed the conversion
            </Typography>
            
            {funnelMetrics.highestDropoff.dropoffRate > 50 && (
              <Typography variant="body2" color="warning.main">
                • High dropoff at "{funnelMetrics.highestDropoff.stage}" stage ({funnelMetrics.highestDropoff.dropoffRate.toFixed(1)}%) - consider optimization
              </Typography>
            )}
            
            {funnelMetrics.overallConversionRate < 1 && (
              <Typography variant="body2" color="error.main">
                • Low overall conversion rate - review targeting and landing page experience
              </Typography>
            )}
            
            {funnelMetrics.overallConversionRate > 5 && (
              <Typography variant="body2" color="success.main">
                • Strong conversion performance - consider scaling successful campaigns
              </Typography>
            )}
          </Stack>
        </Box>
      )}
    </Paper>
  );
};

export default ConversionFunnel;