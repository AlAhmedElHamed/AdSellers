import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Filter, RefreshCw, Settings, TrendingUp, TrendingDown, Activity } from 'lucide-react';
import { DashboardLayout, DashboardGrid, DashboardCard } from '../components/dashboard';
import { KPIWidget, MetricsGrid, PerformanceIndicator, TrendChart } from '../components/analytics';
import { DataVisualization, ComparisonChart } from '../components/visualization';
import { useDashboardMetrics, useCampaignPerformance, useTimeSeriesData } from '../hooks/useDashboardData';
import { useRealTimeDashboard } from '../hooks/useRealTimeDashboard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { toast } from 'sonner';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d' | '90d'>('7d');
  const [refreshKey, setRefreshKey] = useState(0);

  // Data hooks
  const { data: metrics, isLoading: metricsLoading, error: metricsError } = useDashboardMetrics({
    timeRange,
    refreshInterval: 300000, // 5 minutes
  });

  const { data: campaigns, isLoading: campaignsLoading } = useCampaignPerformance({
    timeRange,
    limit: 5,
  });

  const { data: timeSeriesData, isLoading: timeSeriesLoading } = useTimeSeriesData({
    timeRange,
    metrics: ['revenue', 'clicks', 'impressions', 'conversions'],
  });

  // Real-time updates
  const {
    isConnected,
    updates,
    stats,
    refresh,
    clearUpdates,
  } = useRealTimeDashboard({
    enableNotifications: true,
    enableAutoRefresh: true,
    updateInterval: 30000,
    maxUpdatesPerMinute: 60,
  });

  // Handle manual refresh
  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
    refresh();
    toast.success('Dashboard refreshed');
  };

  // Handle time range change
  const handleTimeRangeChange = (newRange: '24h' | '7d' | '30d' | '90d') => {
    setTimeRange(newRange);
  };

  // Loading state
  if (metricsLoading || campaignsLoading || timeSeriesLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Error state
  if (metricsError) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Failed to load dashboard</h3>
          <p className="text-gray-600 mb-4">There was an error loading your dashboard data.</p>
          <Button onClick={handleRefresh} variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  const kpiData = metrics ? [
    {
      id: 'revenue',
      title: 'Total Revenue',
      value: metrics.totalRevenue,
      format: 'currency',
      trend: metrics.revenueTrend,
      target: metrics.revenueTarget,
      previousValue: metrics.previousRevenue,
    },
    {
      id: 'roas',
      title: 'ROAS',
      value: metrics.roas,
      format: 'decimal',
      trend: metrics.roasTrend,
      target: 4.0,
      previousValue: metrics.previousRoas,
    },
    {
      id: 'ctr',
      title: 'CTR',
      value: metrics.ctr,
      format: 'percentage',
      trend: metrics.ctrTrend,
      target: 0.025,
      previousValue: metrics.previousCtr,
    },
    {
      id: 'conversions',
      title: 'Conversions',
      value: metrics.conversions,
      format: 'number',
      trend: metrics.conversionsTrend,
      target: metrics.conversionsTarget,
      previousValue: metrics.previousConversions,
    },
  ] : [];

  const performanceData = [
    {
      id: 'campaign_performance',
      title: 'Campaign Performance',
      value: metrics?.campaignPerformanceScore || 0,
      max: 100,
      type: 'circular' as const,
      status: metrics?.campaignPerformanceScore > 80 ? 'excellent' as const :
              metrics?.campaignPerformanceScore > 60 ? 'good' as const :
              metrics?.campaignPerformanceScore > 40 ? 'average' as const : 'poor' as const,
    },
    {
      id: 'ad_quality',
      title: 'Ad Quality Score',
      value: metrics?.adQualityScore || 0,
      max: 10,
      type: 'gauge' as const,
      status: metrics?.adQualityScore > 8 ? 'excellent' as const :
              metrics?.adQualityScore > 6 ? 'good' as const :
              metrics?.adQualityScore > 4 ? 'average' as const : 'poor' as const,
    },
    {
      id: 'budget_utilization',
      title: 'Budget Utilization',
      value: metrics?.budgetUtilization || 0,
      max: 100,
      type: 'linear' as const,
      status: 'good' as const,
    },
  ];

  return (
    <DashboardLayout
      title="Dashboard"
      subtitle="Monitor your advertising performance and key metrics"
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Dashboard', href: '/dashboard' },
      ]}
      status={isConnected ? 'Live' : 'Offline'}
      statusVariant={isConnected ? 'success' : 'destructive'}
      actions={[
        {
          label: 'Add Widget',
          icon: Plus,
          onClick: () => navigate('/dashboard/widgets'),
          variant: 'default',
        },
        {
          label: 'Filter',
          icon: Filter,
          onClick: () => {},
          variant: 'outline',
        },
        {
          label: 'Refresh',
          icon: RefreshCw,
          onClick: handleRefresh,
          variant: 'outline',
        },
        {
          label: 'Settings',
          icon: Settings,
          onClick: () => navigate('/dashboard/settings'),
          variant: 'ghost',
        },
      ]}
    >
      <DashboardGrid>
        {/* Time Range Selector */}
        <div className="col-span-full mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-gray-700">Time Range:</span>
              <div className="flex space-x-1">
                {(['24h', '7d', '30d', '90d'] as const).map((range) => (
                  <Button
                    key={range}
                    variant={timeRange === range ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handleTimeRangeChange(range)}
                  >
                    {range}
                  </Button>
                ))}
              </div>
            </div>
            
            {/* Real-time status */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${
                  stats.connectionStatus === 'connected' ? 'bg-green-500' :
                  stats.connectionStatus === 'reconnecting' ? 'bg-yellow-500' : 'bg-red-500'
                }`} />
                <span className="text-sm text-gray-600">
                  {stats.connectionStatus === 'connected' ? 'Live' :
                   stats.connectionStatus === 'reconnecting' ? 'Reconnecting' : 'Offline'}
                </span>
                {stats.latency > 0 && (
                  <span className="text-xs text-gray-500">({stats.latency}ms)</span>
                )}
              </div>
              
              {stats.totalUpdates > 0 && (
                <Badge variant="secondary">
                  {stats.totalUpdates} updates
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* KPI Metrics Grid */}
        <div className="col-span-full">
          <MetricsGrid
            metrics={kpiData}
            title="Key Performance Indicators"
            subtitle={`Performance overview for the last ${timeRange}`}
            variant="overview"
          />
        </div>

        {/* Performance Indicators */}
        <div className="col-span-full lg:col-span-4">
          <DashboardCard
            title="Performance Indicators"
            subtitle="Overall performance metrics"
            variant="chart"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {performanceData.map((indicator) => (
                <PerformanceIndicator
                  key={indicator.id}
                  {...indicator}
                />
              ))}
            </div>
          </DashboardCard>
        </div>

        {/* Recent Updates */}
        <div className="col-span-full lg:col-span-8">
          <DashboardCard
            title="Real-time Updates"
            subtitle="Latest activity and changes"
            actions={[
              {
                label: 'Clear',
                onClick: clearUpdates,
                variant: 'ghost',
              },
            ]}
          >
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {updates.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Activity className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No recent updates</p>
                </div>
              ) : (
                updates.slice(0, 10).map((update, index) => (
                  <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                    <div className={`w-2 h-2 rounded-full mt-2 ${
                      update.type === 'alert' ? 'bg-red-500' :
                      update.type === 'metrics' ? 'bg-blue-500' :
                      update.type === 'campaign' ? 'bg-green-500' :
                      update.type === 'ad' ? 'bg-purple-500' : 'bg-gray-500'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-900 capitalize">
                          {update.type} Update
                        </p>
                        <span className="text-xs text-gray-500">
                          {new Date(update.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 truncate">
                        {update.type === 'metrics' ? 'Dashboard metrics updated' :
                         update.type === 'campaign' ? `Campaign ${update.data.name || update.data.id} updated` :
                         update.type === 'ad' ? `Ad ${update.data.name || update.data.id} updated` :
                         update.type === 'alert' ? update.data.message :
                         update.data.message || 'System notification'}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </DashboardCard>
        </div>

        {/* Revenue Trend Chart */}
        <div className="col-span-full lg:col-span-8">
          <TrendChart
            title="Revenue Trend"
            subtitle={`Revenue performance over the last ${timeRange}`}
            data={timeSeriesData?.revenue || []}
            dataKey="value"
            timeKey="timestamp"
            type="area"
            color="#3b82f6"
            showTimeRange
            showTrendLine
            enableZoom
          />
        </div>

        {/* Top Campaigns */}
        <div className="col-span-full lg:col-span-4">
          <DashboardCard
            title="Top Campaigns"
            subtitle="Best performing campaigns"
            actions={[
              {
                label: 'View All',
                onClick: () => navigate('/campaigns'),
                variant: 'ghost',
              },
            ]}
          >
            <div className="space-y-4">
              {campaigns?.slice(0, 5).map((campaign) => (
                <div key={campaign.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {campaign.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      ${campaign.spend.toLocaleString()} spent
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">
                        ${campaign.revenue.toLocaleString()}
                      </p>
                      <div className="flex items-center space-x-1">
                        {campaign.trend > 0 ? (
                          <TrendingUp className="w-3 h-3 text-green-500" />
                        ) : (
                          <TrendingDown className="w-3 h-3 text-red-500" />
                        )}
                        <span className={`text-xs ${
                          campaign.trend > 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {Math.abs(campaign.trend).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )) || (
                <div className="text-center py-8 text-gray-500">
                  <p>No campaign data available</p>
                </div>
              )}
            </div>
          </DashboardCard>
        </div>

        {/* Performance Comparison */}
        <div className="col-span-full">
          <ComparisonChart
            title="Performance Comparison"
            subtitle="Compare metrics across different time periods"
            data={timeSeriesData ? [
              { name: 'Current Period', data: timeSeriesData.revenue || [] },
              { name: 'Previous Period', data: timeSeriesData.previousRevenue || [] },
            ] : []}
            type="overlay"
            chartType="line"
            colors={['#3b82f6', '#ef4444']}
            showMetrics
          />
        </div>
      </DashboardGrid>
    </DashboardLayout>
  );
};

export default Dashboard;