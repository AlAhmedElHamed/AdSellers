<template>
  <div class="websocket-manager">
    <!-- Connection Status Indicator -->
    <div v-if="showConnectionStatus" class="connection-status" :class="getConnectionStatusClass()">
      <div class="status-indicator">
        <div class="status-dot" :class="getStatusDotClass()"></div>
        <span class="status-text">{{ getConnectionStatusText() }}</span>
      </div>
      
      <div v-if="!connectionStats.connected && lastError" class="error-details">
        <i class="fas fa-exclamation-triangle"></i>
        <span>{{ lastError }}</span>
      </div>

      <div v-if="isConnecting" class="connecting-spinner">
        <i class="fas fa-spinner fa-spin"></i>
        <span>Connecting...</span>
      </div>

      <div class="connection-actions">
        <button
          v-if="!connectionStats.connected && !isConnecting"
          @click="reconnect"
          class="btn btn-sm btn-primary"
        >
          <i class="fas fa-sync-alt"></i>
          Reconnect
        </button>
        
        <button
          v-if="connectionStats.connected"
          @click="toggleDetails"
          class="btn btn-sm btn-outline-secondary"
        >
          <i class="fas fa-info-circle"></i>
          Details
        </button>
      </div>
    </div>

    <!-- Connection Details Modal -->
    <div v-if="showDetails" class="connection-details-modal" @click.self="showDetails = false">
      <div class="modal-content">
        <div class="modal-header">
          <h3>WebSocket Connection Details</h3>
          <button @click="showDetails = false" class="close-btn">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
        <div class="modal-body">
          <div class="details-grid">
            <div class="detail-item">
              <label>Status</label>
              <span :class="getConnectionStatusClass()">
                {{ connectionStats.connected ? 'Connected' : 'Disconnected' }}
              </span>
            </div>
            
            <div class="detail-item">
              <label>Last Connected</label>
              <span>{{ formatTimestamp(connectionStats.lastConnected) }}</span>
            </div>
            
            <div class="detail-item">
              <label>Last Disconnected</label>
              <span>{{ formatTimestamp(connectionStats.lastDisconnected) }}</span>
            </div>
            
            <div class="detail-item">
              <label>Reconnect Attempts</label>
              <span>{{ connectionStats.reconnectAttempts }}</span>
            </div>
            
            <div class="detail-item">
              <label>Messages Received</label>
              <span>{{ connectionStats.messagesReceived }}</span>
            </div>
            
            <div class="detail-item">
              <label>Messages Sent</label>
              <span>{{ connectionStats.messagesSent }}</span>
            </div>
            
            <div class="detail-item">
              <label>Queued Messages</label>
              <span>{{ queuedMessageCount }}</span>
            </div>
            
            <div v-if="lastError" class="detail-item full-width">
              <label>Last Error</label>
              <span class="error-text">{{ lastError }}</span>
            </div>
          </div>
        </div>
        
        <div class="modal-footer">
          <button @click="clearQueue" class="btn btn-outline-secondary">
            Clear Queue
          </button>
          <button @click="forceReconnect" class="btn btn-primary">
            Force Reconnect
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useWebSocketConnection } from '@/services/webSocketService'
import { useAuthStore } from '@/stores/auth'

interface Props {
  showConnectionStatus?: boolean
  autoConnect?: boolean
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'
}

const props = withDefaults(defineProps<Props>(), {
  showConnectionStatus: true,
  autoConnect: true,
  position: 'top-right'
})

const authStore = useAuthStore()
const {
  connectionStats,
  isConnecting,
  lastError,
  connect,
  disconnect,
  subscribe,
  unsubscribe
} = useWebSocketConnection()

// Local state
const showDetails = ref(false)
const queuedMessageCount = ref(0)

// Computed
const isAuthenticated = computed(() => authStore.isAuthenticated)

// Methods
const reconnect = async () => {
  try {
    await connect()
  } catch (error) {
    console.error('Failed to reconnect WebSocket:', error)
  }
}

const forceReconnect = async () => {
  disconnect()
  await new Promise(resolve => setTimeout(resolve, 1000))
  await reconnect()
  showDetails.value = false
}

const toggleDetails = () => {
  showDetails.value = !showDetails.value
}

const clearQueue = () => {
  // Implementation would depend on WebSocket service method
  queuedMessageCount.value = 0
}

const getConnectionStatusClass = () => {
  if (isConnecting.value) return 'status-connecting'
  if (connectionStats.connected) return 'status-connected'
  return 'status-disconnected'
}

const getStatusDotClass = () => {
  if (isConnecting.value) return 'dot-connecting'
  if (connectionStats.connected) return 'dot-connected'
  return 'dot-disconnected'
}

const getConnectionStatusText = () => {
  if (isConnecting.value) return 'Connecting...'
  if (connectionStats.connected) return 'Real-time Connected'
  return 'Disconnected'
}

const formatTimestamp = (timestamp?: Date) => {
  if (!timestamp) return 'Never'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }).format(timestamp)
}

// Lifecycle
onMounted(async () => {
  if (props.autoConnect && isAuthenticated.value) {
    try {
      await connect()
    } catch (error) {
      console.error('Failed to establish WebSocket connection:', error)
    }
  }
})

onUnmounted(() => {
  disconnect()
})

// Watch for authentication changes
watch(isAuthenticated, async (authenticated) => {
  if (authenticated && props.autoConnect) {
    try {
      await connect()
    } catch (error) {
      console.error('Failed to connect WebSocket after authentication:', error)
    }
  } else if (!authenticated) {
    disconnect()
  }
})

// Close modal when clicking outside
const handleClickOutside = (event: MouseEvent) => {
  if (showDetails.value && !(event.target as Element).closest('.modal-content')) {
    showDetails.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.websocket-manager {
  position: relative;
}

.connection-status {
  position: fixed;
  z-index: 1000;
  padding: 12px 16px;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  min-width: 200px;
  transition: all 0.3s ease;
}

.connection-status.top-right {
  top: 20px;
  right: 20px;
}

.connection-status.top-left {
  top: 20px;
  left: 20px;
}

.connection-status.bottom-right {
  bottom: 20px;
  right: 20px;
}

.connection-status.bottom-left {
  bottom: 20px;
  left: 20px;
}

.status-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  transition: all 0.3s ease;
}

.dot-connected {
  background-color: #10b981;
  box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.2);
}

.dot-connecting {
  background-color: #f59e0b;
  animation: pulse 2s infinite;
}

.dot-disconnected {
  background-color: #ef4444;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.status-text {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

.status-connected .status-text {
  color: #10b981;
}

.status-connecting .status-text {
  color: #f59e0b;
}

.status-disconnected .status-text {
  color: #ef4444;
}

.error-details {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px;
  background-color: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 4px;
  margin-bottom: 8px;
  font-size: 12px;
  color: #dc2626;
}

.connecting-spinner {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #f59e0b;
  margin-bottom: 8px;
}

.connection-actions {
  display: flex;
  gap: 8px;
}

.connection-details-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1100;
}

.modal-content {
  background: white;
  border-radius: 8px;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
  max-width: 500px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: between;
  padding: 20px;
  border-bottom: 1px solid #e5e7eb;
}

.modal-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  flex: 1;
}

.close-btn {
  background: none;
  border: none;
  font-size: 16px;
  color: #6b7280;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: colors 0.2s;
}

.close-btn:hover {
  color: #374151;
  background-color: #f3f4f6;
}

.modal-body {
  padding: 20px;
}

.details-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-item.full-width {
  grid-column: 1 / -1;
}

.detail-item label {
  font-size: 12px;
  font-weight: 500;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.detail-item span {
  font-size: 14px;
  color: #111827;
  font-weight: 500;
}

.error-text {
  color: #dc2626 !important;
  font-family: monospace;
  font-size: 12px !important;
  font-weight: 400 !important;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px;
  border-top: 1px solid #e5e7eb;
}

.btn {
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.btn-sm {
  padding: 6px 12px;
  font-size: 12px;
}

.btn-primary {
  background-color: #3b82f6;
  color: white;
}

.btn-primary:hover {
  background-color: #2563eb;
}

.btn-outline-secondary {
  background-color: transparent;
  color: #6b7280;
  border: 1px solid #d1d5db;
}

.btn-outline-secondary:hover {
  background-color: #f9fafb;
  color: #374151;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Dark mode support */
@media (prefers-color-scheme: dark) {
  .connection-status {
    background: #1f2937;
    border-color: #374151;
  }

  .status-text {
    color: #d1d5db;
  }

  .modal-content {
    background: #1f2937;
  }

  .modal-header {
    border-bottom-color: #374151;
  }

  .modal-header h3 {
    color: #f9fafb;
  }

  .modal-footer {
    border-top-color: #374151;
  }

  .detail-item label {
    color: #9ca3af;
  }

  .detail-item span {
    color: #f9fafb;
  }

  .btn-outline-secondary {
    color: #9ca3af;
    border-color: #4b5563;
  }

  .btn-outline-secondary:hover {
    background-color: #374151;
    color: #d1d5db;
  }
}
</style>


