import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from './useAuth';
import { socketService, SocketEvents } from '../services/socketService';
import { DashboardMetrics, TimeSeriesData, CampaignPerformance, AdPerformance } from './useDashboardData';
import { toast } from 'sonner';

export interface RealTimeUpdate {
  type: 'metrics' | 'campaign' | 'ad' | 'alert' | 'notification';
  data: any;
  timestamp: string;
}

export interface RealTimeStats {
  totalUpdates: number;
  lastUpdate: string | null;
  connectionStatus: 'connected' | 'disconnected' | 'reconnecting';
  latency: number;
}

export const useRealTimeDashboard = (options?: {
  enableNotifications?: boolean;
  enableAutoRefresh?: boolean;
  updateInterval?: number;
  maxUpdatesPerMinute?: number;
}) => {
  const {
    enableNotifications = true,
    enableAutoRefresh = true,
    updateInterval = 30000, // 30 seconds
    maxUpdatesPerMinute = 60,
  } = options || {};

  const { user, token } = useAuth();
  const queryClient = useQueryClient();
  
  const [isConnected, setIsConnected] = useState(false);
  const [updates, setUpdates] = useState<RealTimeUpdate[]>([]);
  const [stats, setStats] = useState<RealTimeStats>({
    totalUpdates: 0,
    lastUpdate: null,
    connectionStatus: 'disconnected',
    latency: 0,
  });
  
  const updateCountRef = useRef(0);
  const lastMinuteRef = useRef(Date.now());
  const latencyRef = useRef<{ start: number; end?: number }>({ start: 0 });
  const heartbeatIntervalRef = useRef<NodeJS.Timeout>();
  const autoRefreshIntervalRef = useRef<NodeJS.Timeout>();

  // Initialize socket connection
  useEffect(() => {
    if (!user || !token) return;

    const initializeSocket = async () => {
      try {
        await socketService.connect(token);
        setIsConnected(true);
        setStats(prev => ({ ...prev, connectionStatus: 'connected' }));
        
        // Subscribe to dashboard updates
        socketService.subscribeToDashboard(user.id);
        socketService.subscribeToRealTimeEvents();
        
        // Start heartbeat
        startHeartbeat();
        
        // Start auto refresh if enabled
        if (enableAutoRefresh) {
          startAutoRefresh();
        }
        
      } catch (error) {
        console.error('Failed to initialize real-time dashboard:', error);
        setIsConnected(false);
        setStats(prev => ({ ...prev, connectionStatus: 'disconnected' }));
      }
    };

    initializeSocket();

    return () => {
      cleanup();
    };
  }, [user, token, enableAutoRefresh]);

  // Setup event listeners
  useEffect(() => {
    if (!isConnected) return;

    // Dashboard metrics update
    socketService.on('dashboard:metrics_update', (data: DashboardMetrics) => {
      handleUpdate('metrics', data);
      
      // Update React Query cache
      queryClient.setQueryData(['dashboard', 'metrics'], data);
    });

    // Campaign update
    socketService.on('dashboard:campaign_update', (data) => {
      handleUpdate('campaign', data);
      
      // Update specific campaign in cache
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'campaigns'] });
    });

    // Ad update
    socketService.on('dashboard:ad_update', (data) => {
      handleUpdate('ad', data);
      
      // Update specific ad in cache
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'ads'] });
    });

    // Alert
    socketService.on('dashboard:alert', (data) => {
      handleUpdate('alert', data);
      
      if (enableNotifications) {
        toast.warning(data.message, {
          description: `Alert at ${new Date(data.timestamp).toLocaleTimeString()}`,
        });
      }
    });

    // System notification
    socketService.on('system:notification', (data) => {
      handleUpdate('notification', data);
      
      if (enableNotifications) {
        const toastFn = data.type === 'error' ? toast.error : 
                       data.type === 'success' ? toast.success : 
                       data.type === 'warning' ? toast.warning : toast.info;
        
        toastFn(data.title, {
          description: data.message,
        });
      }
    });

    // Real-time events
    socketService.on('realtime:click', (data) => {
      handleRealTimeEvent('click', data);
    });

    socketService.on('realtime:conversion', (data) => {
      handleRealTimeEvent('conversion', data);
    });

    socketService.on('realtime:impression', (data) => {
      handleRealTimeEvent('impression', data);
    });

    // Connection events
    socketService.on('connect' as any, () => {
      setIsConnected(true);
      setStats(prev => ({ ...prev, connectionStatus: 'connected' }));
    });

    socketService.on('disconnect' as any, () => {
      setIsConnected(false);
      setStats(prev => ({ ...prev, connectionStatus: 'disconnected' }));
    });

    socketService.on('reconnecting' as any, () => {
      setStats(prev => ({ ...prev, connectionStatus: 'reconnecting' }));
    });

    return () => {
      // Cleanup listeners
      socketService.off('dashboard:metrics_update');
      socketService.off('dashboard:campaign_update');
      socketService.off('dashboard:ad_update');
      socketService.off('dashboard:alert');
      socketService.off('system:notification');
      socketService.off('realtime:click');
      socketService.off('realtime:conversion');
      socketService.off('realtime:impression');
    };
  }, [isConnected, enableNotifications, queryClient]);

  // Handle updates with rate limiting
  const handleUpdate = (type: RealTimeUpdate['type'], data: any) => {
    const now = Date.now();
    
    // Reset counter every minute
    if (now - lastMinuteRef.current > 60000) {
      updateCountRef.current = 0;
      lastMinuteRef.current = now;
    }
    
    // Check rate limit
    if (updateCountRef.current >= maxUpdatesPerMinute) {
      console.warn('Rate limit exceeded for real-time updates');
      return;
    }
    
    updateCountRef.current++;
    
    const update: RealTimeUpdate = {
      type,
      data,
      timestamp: new Date().toISOString(),
    };
    
    setUpdates(prev => [update, ...prev.slice(0, 99)]); // Keep last 100 updates
    setStats(prev => ({
      ...prev,
      totalUpdates: prev.totalUpdates + 1,
      lastUpdate: update.timestamp,
    }));
  };

  // Handle real-time events (clicks, conversions, etc.)
  const handleRealTimeEvent = (eventType: string, data: any) => {
    // Update metrics incrementally
    queryClient.setQueryData(['dashboard', 'metrics'], (oldData: DashboardMetrics | undefined) => {
      if (!oldData) return oldData;
      
      const updated = { ...oldData };
      
      switch (eventType) {
        case 'click':
          // Increment click count (this would be more sophisticated in real implementation)
          break;
        case 'conversion':
          updated.totalRevenue += data.value || 0;
          break;
        case 'impression':
          updated.impressions += 1;
          break;
      }
      
      return updated;
    });
  };

  // Start heartbeat to measure latency
  const startHeartbeat = () => {
    heartbeatIntervalRef.current = setInterval(() => {
      if (isConnected) {
        latencyRef.current.start = Date.now();
        socketService.sendHeartbeat();
        
        // Listen for heartbeat response
        socketService.on('heartbeat_response' as any, () => {
          if (latencyRef.current.start) {
            const latency = Date.now() - latencyRef.current.start;
            setStats(prev => ({ ...prev, latency }));
          }
        });
      }
    }, 30000); // Every 30 seconds
  };

  // Start auto refresh
  const startAutoRefresh = () => {
    autoRefreshIntervalRef.current = setInterval(() => {
      if (isConnected) {
        socketService.requestDashboardData();
      }
    }, updateInterval);
  };

  // Cleanup function
  const cleanup = () => {
    if (heartbeatIntervalRef.current) {
      clearInterval(heartbeatIntervalRef.current);
    }
    
    if (autoRefreshIntervalRef.current) {
      clearInterval(autoRefreshIntervalRef.current);
    }
    
    if (user) {
      socketService.unsubscribeFromDashboard(user.id);
      socketService.unsubscribeFromRealTimeEvents();
    }
    
    socketService.cleanup();
    socketService.disconnect();
    
    setIsConnected(false);
    setStats(prev => ({ ...prev, connectionStatus: 'disconnected' }));
  };

  // Manual refresh
  const refresh = () => {
    if (isConnected) {
      socketService.requestDashboardData();
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    }
  };

  // Subscribe to specific campaign
  const subscribeToCampaign = (campaignId: string) => {
    if (isConnected) {
      socketService.subscribeToCampaign(campaignId);
    }
  };

  // Unsubscribe from specific campaign
  const unsubscribeFromCampaign = (campaignId: string) => {
    if (isConnected) {
      socketService.unsubscribeFromCampaign(campaignId);
    }
  };

  // Clear updates history
  const clearUpdates = () => {
    setUpdates([]);
    setStats(prev => ({ ...prev, totalUpdates: 0, lastUpdate: null }));
  };

  return {
    isConnected,
    updates,
    stats,
    refresh,
    subscribeToCampaign,
    unsubscribeFromCampaign,
    clearUpdates,
    cleanup,
  };
};

export default useRealTimeDashboard;