import { io, Socket } from 'socket.io-client';
import { DashboardMetrics, TimeSeriesData } from '../hooks/useDashboardData';

// Socket event types
export interface SocketEvents {
  // Dashboard events
  'dashboard:metrics_update': (data: DashboardMetrics) => void;
  'dashboard:campaign_update': (data: { campaignId: string; metrics: any }) => void;
  'dashboard:ad_update': (data: { adId: string; metrics: any }) => void;
  'dashboard:alert': (data: { type: string; message: string; timestamp: string }) => void;
  
  // Real-time data events
  'realtime:click': (data: { campaignId: string; adId: string; timestamp: string }) => void;
  'realtime:conversion': (data: { campaignId: string; adId: string; value: number; timestamp: string }) => void;
  'realtime:impression': (data: { campaignId: string; adId: string; timestamp: string }) => void;
  
  // System events
  'system:notification': (data: { title: string; message: string; type: string }) => void;
  'system:maintenance': (data: { message: string; scheduledTime?: string }) => void;
  
  // User events
  'user:session_update': (data: { userId: string; lastActivity: string }) => void;
}

class SocketService {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private isConnected = false;
  private eventListeners: Map<string, Set<Function>> = new Map();

  // Initialize socket connection
  connect(token?: string): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        const socketUrl = process.env.VITE_SOCKET_URL || window.location.origin;
        
        this.socket = io(socketUrl, {
          auth: {
            token,
          },
          transports: ['websocket', 'polling'],
          timeout: 10000,
          reconnection: true,
          reconnectionAttempts: this.maxReconnectAttempts,
          reconnectionDelay: this.reconnectDelay,
        });

        this.setupEventHandlers();
        
        this.socket.on('connect', () => {
          console.log('Socket connected successfully');
          this.isConnected = true;
          this.reconnectAttempts = 0;
          resolve();
        });

        this.socket.on('connect_error', (error) => {
          console.error('Socket connection error:', error);
          this.isConnected = false;
          reject(error);
        });

      } catch (error) {
        console.error('Failed to initialize socket:', error);
        reject(error);
      }
    });
  }

  // Setup socket event handlers
  private setupEventHandlers(): void {
    if (!this.socket) return;

    this.socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
      this.isConnected = false;
      
      if (reason === 'io server disconnect') {
        // Server initiated disconnect, reconnect manually
        this.reconnect();
      }
    });

    this.socket.on('reconnect', (attemptNumber) => {
      console.log(`Socket reconnected after ${attemptNumber} attempts`);
      this.isConnected = true;
      this.reconnectAttempts = 0;
    });

    this.socket.on('reconnect_error', (error) => {
      console.error('Socket reconnection error:', error);
      this.reconnectAttempts++;
      
      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        console.error('Max reconnection attempts reached');
        this.disconnect();
      }
    });

    // Handle authentication errors
    this.socket.on('auth_error', (error) => {
      console.error('Socket authentication error:', error);
      this.disconnect();
    });
  }

  // Reconnect to socket
  private reconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      setTimeout(() => {
        console.log(`Attempting to reconnect... (${this.reconnectAttempts + 1}/${this.maxReconnectAttempts})`);
        this.socket?.connect();
      }, this.reconnectDelay * Math.pow(2, this.reconnectAttempts));
    }
  }

  // Disconnect socket
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
      this.eventListeners.clear();
    }
  }

  // Check if socket is connected
  isSocketConnected(): boolean {
    return this.isConnected && this.socket?.connected === true;
  }

  // Subscribe to dashboard updates
  subscribeToDashboard(userId: string): void {
    if (!this.socket) return;
    
    this.socket.emit('dashboard:subscribe', { userId });
  }

  // Unsubscribe from dashboard updates
  unsubscribeFromDashboard(userId: string): void {
    if (!this.socket) return;
    
    this.socket.emit('dashboard:unsubscribe', { userId });
  }

  // Subscribe to campaign updates
  subscribeToCampaign(campaignId: string): void {
    if (!this.socket) return;
    
    this.socket.emit('campaign:subscribe', { campaignId });
  }

  // Unsubscribe from campaign updates
  unsubscribeFromCampaign(campaignId: string): void {
    if (!this.socket) return;
    
    this.socket.emit('campaign:unsubscribe', { campaignId });
  }

  // Subscribe to real-time events
  subscribeToRealTimeEvents(): void {
    if (!this.socket) return;
    
    this.socket.emit('realtime:subscribe');
  }

  // Unsubscribe from real-time events
  unsubscribeFromRealTimeEvents(): void {
    if (!this.socket) return;
    
    this.socket.emit('realtime:unsubscribe');
  }

  // Generic event listener
  on<K extends keyof SocketEvents>(event: K, callback: SocketEvents[K]): void {
    if (!this.socket) return;
    
    this.socket.on(event, callback as any);
    
    // Store listener for cleanup
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, new Set());
    }
    this.eventListeners.get(event)?.add(callback);
  }

  // Remove event listener
  off<K extends keyof SocketEvents>(event: K, callback?: SocketEvents[K]): void {
    if (!this.socket) return;
    
    if (callback) {
      this.socket.off(event, callback as any);
      this.eventListeners.get(event)?.delete(callback);
    } else {
      this.socket.off(event);
      this.eventListeners.delete(event);
    }
  }

  // Emit event to server
  emit(event: string, data?: any): void {
    if (!this.socket || !this.isConnected) {
      console.warn('Socket not connected, cannot emit event:', event);
      return;
    }
    
    this.socket.emit(event, data);
  }

  // Request real-time dashboard data
  requestDashboardData(filters?: any): void {
    this.emit('dashboard:request_data', filters);
  }

  // Send heartbeat to maintain connection
  sendHeartbeat(): void {
    this.emit('heartbeat', { timestamp: Date.now() });
  }

  // Get connection status
  getConnectionStatus(): {
    connected: boolean;
    reconnectAttempts: number;
    socketId?: string;
  } {
    return {
      connected: this.isConnected,
      reconnectAttempts: this.reconnectAttempts,
      socketId: this.socket?.id,
    };
  }

  // Clean up all listeners
  cleanup(): void {
    this.eventListeners.forEach((listeners, event) => {
      listeners.forEach(callback => {
        this.socket?.off(event, callback as any);
      });
    });
    this.eventListeners.clear();
  }
}

// Create singleton instance
export const socketService = new SocketService();
export default socketService;

// Hook for React components
export const useSocket = () => {
  return {
    socket: socketService,
    isConnected: socketService.isSocketConnected(),
    connect: socketService.connect.bind(socketService),
    disconnect: socketService.disconnect.bind(socketService),
    on: socketService.on.bind(socketService),
    off: socketService.off.bind(socketService),
    emit: socketService.emit.bind(socketService),
  };
};