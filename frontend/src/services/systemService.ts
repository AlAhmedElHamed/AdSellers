/**
 * System Service
 * Provides system-level operations including logs, health checks, and system monitoring
 */

import { api } from './api'
import { useNotificationStore } from '@/stores/notifications';

export interface SystemLog {
  id: string
  timestamp: Date
  level: 'info' | 'warn' | 'error' | 'debug'
  message: string
  source: string
  userId?: string
  metadata?: Record<string, any>
}

export interface LogFilters {
  level?: string
  source?: string
  startDate?: Date
  endDate?: Date
  userId?: string
  limit?: number
  offset?: number
}

export interface LogResponse {
  logs: SystemLog[]
  total: number
  hasMore: boolean
}

class SystemService {
  private notifications = useNotificationStore();

  /**
   * Get system logs with optional filtering
   */
  async getLogs(filters: LogFilters = {}): Promise<LogResponse> {
    try {
      const params = new URLSearchParams()
      
      if (filters.level) params.append('level', filters.level)
      if (filters.source) params.append('source', filters.source)
      if (filters.startDate) params.append('startDate', filters.startDate.toISOString())
      if (filters.endDate) params.append('endDate', filters.endDate.toISOString())
      if (filters.userId) params.append('userId', filters.userId)
      if (filters.limit) params.append('limit', filters.limit.toString())
      if (filters.offset) params.append('offset', filters.offset.toString())

      const response = await api.get(`/system/logs?${params.toString()}`)
      
      if (response.data.success) {
        return {
          logs: response.data.data.logs.map((log: any) => ({
            ...log,
            timestamp: new Date(log.timestamp)
          })),
          total: response.data.data.total,
          hasMore: response.data.data.hasMore
        }
      } else {
        throw new Error(response.data.message || 'Failed to fetch logs')
      }
    } catch (error: any) {
      console.error('Failed to fetch system logs:', error)
      this.notifications.error('Failed to load system logs')
      
      // Return empty result on error
      return {
        logs: [],
        total: 0,
        hasMore: false
      }
    }
  }

  /**
   * Get system health status
   */
  async getSystemHealth() {
    try {
      const response = await api.get('/system/health')
      return response.data
    } catch (error: any) {
      console.error('Failed to fetch system health:', error)
      this.notifications.error('Failed to load system health')
      throw error
    }
  }

  /**
   * Get system metrics
   */
  async getSystemMetrics(timeRange: string = '24h') {
    try {
      const response = await api.get(`/system/metrics?timeRange=${timeRange}`)
      return response.data
    } catch (error: any) {
      console.error('Failed to fetch system metrics:', error)
      this.notifications.error('Failed to load system metrics')
      throw error
    }
  }

  /**
   * Clear system logs (admin only)
   */
  async clearLogs(olderThan?: Date): Promise<{ deletedCount: number }> {
    try {
      const params = olderThan ? `?olderThan=${olderThan.toISOString()}` : ''
      const response = await api.delete(`/system/logs${params}`)
      
      if (response.data.success) {
        this.notifications.success('System logs cleared successfully')
        return { deletedCount: response.data.data.deletedCount }
      } else {
        throw new Error(response.data.message || 'Failed to clear logs')
      }
    } catch (error: any) {
      console.error('Failed to clear system logs:', error)
      this.notifications.error('Failed to clear system logs')
      throw error
    }
  }

  /**
   * Export system logs
   */
  async exportLogs(filters: LogFilters = {}, format: 'json' | 'csv' = 'json'): Promise<Blob> {
    try {
      const params = new URLSearchParams()
      
      if (filters.level) params.append('level', filters.level)
      if (filters.source) params.append('source', filters.source)
      if (filters.startDate) params.append('startDate', filters.startDate.toISOString())
      if (filters.endDate) params.append('endDate', filters.endDate.toISOString())
      if (filters.userId) params.append('userId', filters.userId)
      params.append('format', format)

      const response = await api.get(`/system/logs/export?${params.toString()}`, {
        responseType: 'blob'
      })
      
      return response.data
    } catch (error: any) {
      console.error('Failed to export system logs:', error)
      this.notifications.error('Failed to export system logs')
      throw error
    }
  }
}

export const systemService = new SystemService()
export default systemService