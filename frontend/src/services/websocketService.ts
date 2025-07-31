import { ref, reactive } from 'vue'
import type { Ref } from 'vue'

interface WebSocketMessage {
  type: string
  data: any
  timestamp?: number
}

interface WebSocketEventHandlers {
  [key: string]: (data: any) => void
}

class WebSocketService {
  private ws: WebSocket | null = null
  private url: string = ''
  private reconnectAttempts: number = 0
  private maxReconnectAttempts: number = 5
  private reconnectInterval: number = 3000
  private eventHandlers: WebSocketEventHandlers = {}
  private isConnecting: boolean = false
  
  public isConnected: Ref<boolean> = ref(false)
  public connectionStatus: Ref<'disconnected' | 'connecting' | 'connected' | 'error'> = ref('disconnected')

  connect(url: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.isConnecting || this.isConnected.value) {
        resolve()
        return
      }

      this.url = url
      this.isConnecting = true
      this.connectionStatus.value = 'connecting'

      try {
        this.ws = new WebSocket(url)

        this.ws.onopen = () => {
          this.isConnected.value = true
          this.connectionStatus.value = 'connected'
          this.isConnecting = false
          this.reconnectAttempts = 0
          console.log('WebSocket connected')
          resolve()
        }

        this.ws.onmessage = (event) => {
          try {
            const message: WebSocketMessage = JSON.parse(event.data)
            this.handleMessage(message)
          } catch (error) {
            console.error('Error parsing WebSocket message:', error)
          }
        }

        this.ws.onclose = () => {
          this.isConnected.value = false
          this.connectionStatus.value = 'disconnected'
          this.isConnecting = false
          console.log('WebSocket disconnected')
          this.attemptReconnect()
        }

        this.ws.onerror = (error) => {
          this.connectionStatus.value = 'error'
          this.isConnecting = false
          console.error('WebSocket error:', error)
          reject(error)
        }
      } catch (error) {
        this.isConnecting = false
        this.connectionStatus.value = 'error'
        reject(error)
      }
    })
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
    this.isConnected.value = false
    this.connectionStatus.value = 'disconnected'
    this.reconnectAttempts = this.maxReconnectAttempts // Prevent reconnection
  }

  send(message: WebSocketMessage): void {
    if (this.ws && this.isConnected.value) {
      try {
        this.ws.send(JSON.stringify(message))
      } catch (error) {
        console.error('Error sending WebSocket message:', error)
      }
    } else {
      console.warn('WebSocket is not connected')
    }
  }

  on(eventType: string, handler: (data: any) => void): void {
    this.eventHandlers[eventType] = handler
  }

  off(eventType: string): void {
    delete this.eventHandlers[eventType]
  }

  private handleMessage(message: WebSocketMessage): void {
    const handler = this.eventHandlers[message.type]
    if (handler) {
      handler(message.data)
    }
  }

  private attemptReconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++
      console.log(`Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`)
      
      setTimeout(() => {
        this.connect(this.url).catch(error => {
          console.error('Reconnection failed:', error)
        })
      }, this.reconnectInterval)
    } else {
      console.log('Max reconnection attempts reached')
      this.connectionStatus.value = 'error'
    }
  }
}

// Create a singleton instance
const webSocketService = new WebSocketService()

// Vue composable for using WebSocket connection
export function useWebSocketConnection() {
  const connect = (url: string) => webSocketService.connect(url)
  const disconnect = () => webSocketService.disconnect()
  const send = (message: WebSocketMessage) => webSocketService.send(message)
  const on = (eventType: string, handler: (data: any) => void) => webSocketService.on(eventType, handler)
  const off = (eventType: string) => webSocketService.off(eventType)

  return {
    isConnected: webSocketService.isConnected,
    connectionStatus: webSocketService.connectionStatus,
    connect,
    disconnect,
    send,
    on,
    off
  }
}

export default webSocketService
export type { WebSocketMessage, WebSocketEventHandlers }


