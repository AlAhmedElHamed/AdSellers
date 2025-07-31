<template>
  <div class="campaign-table">
    <div class="table-container">
      <div v-if="loading" class="table-loading">
        <div class="loading-rows">
          <div 
            v-for="i in (compact ? 3 : 5)"
            :key="i"
            class="loading-row"
          >
            <div class="skeleton-cell skeleton-cell--name"></div>
            <div class="skeleton-cell skeleton-cell--status"></div>
            <div class="skeleton-cell skeleton-cell--metric"></div>
            <div class="skeleton-cell skeleton-cell--metric"></div>
            <div class="skeleton-cell skeleton-cell--metric"></div>
            <div class="skeleton-cell skeleton-cell--actions" v-if="!compact"></div>
          </div>
        </div>
      </div>
      
      <div v-else-if="!campaigns.length" class="table-empty">
        <i class="fas fa-bullhorn table-empty-icon"></i>
        <p class="table-empty-text">No campaigns found</p>
        <p class="table-empty-subtext">Create your first campaign to get started</p>
        <button class="create-campaign-btn" @click="$emit('create-campaign')">
          <i class="fas fa-plus"></i>
          Create Campaign
        </button>
      </div>
      
      <table v-else class="campaigns-table">
        <thead>
          <tr>
            <th class="th-name">
              <button 
                class="sort-button"
                @click="updateSort('name')"
                :class="{ active: sortBy === 'name' }"
              >
                Campaign Name
                <i 
                  class="fas fa-sort"
                  :class="getSortIcon('name')"
                ></i>
              </button>
            </th>
            <th class="th-status">
              <button 
                class="sort-button"
                @click="updateSort('status')"
                :class="{ active: sortBy === 'status' }"
              >
                Status
                <i 
                  class="fas fa-sort"
                  :class="getSortIcon('status')"
                ></i>
              </button>
            </th>
            <th class="th-metric">
              <button 
                class="sort-button"
                @click="updateSort('impressions')"
                :class="{ active: sortBy === 'impressions' }"
              >
                Impressions
                <i 
                  class="fas fa-sort"
                  :class="getSortIcon('impressions')"
                ></i>
              </button>
            </th>
            <th class="th-metric">
              <button 
                class="sort-button"
                @click="updateSort('clicks')"
                :class="{ active: sortBy === 'clicks' }"
              >
                Clicks
                <i 
                  class="fas fa-sort"
                  :class="getSortIcon('clicks')"
                ></i>
              </button>
            </th>
            <th class="th-metric">
              <button 
                class="sort-button"
                @click="updateSort('ctr')"
                :class="{ active: sortBy === 'ctr' }"
              >
                CTR
                <i 
                  class="fas fa-sort"
                  :class="getSortIcon('ctr')"
                ></i>
              </button>
            </th>
            <th class="th-metric">
              <button 
                class="sort-button"
                @click="updateSort('spend')"
                :class="{ active: sortBy === 'spend' }"
              >
                Spend
                <i 
                  class="fas fa-sort"
                  :class="getSortIcon('spend')"
                ></i>
              </button>
            </th>
            <th class="th-metric">
              <button 
                class="sort-button"
                @click="updateSort('roas')"
                :class="{ active: sortBy === 'roas' }"
              >
                ROAS
                <i 
                  class="fas fa-sort"
                  :class="getSortIcon('roas')"
                ></i>
              </button>
            </th>
            <th v-if="!compact" class="th-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr 
            v-for="campaign in sortedCampaigns"
            :key="campaign.id"
            class="campaign-row"
            @click="handleCampaignClick(campaign)"
          >
            <td class="td-name">
              <div class="campaign-name-cell">
                <div class="campaign-icon">
                  <i class="fas fa-bullhorn"></i>
                </div>
                <div class="campaign-info">
                  <div class="campaign-name">{{ campaign.name }}</div>
                  <div class="campaign-id">ID: {{ campaign.id }}</div>
                </div>
              </div>
            </td>
            <td class="td-status">
              <span 
                class="status-badge"
                :class="`status-badge--${campaign.status}`"
              >
                <i :class="getStatusIcon(campaign.status)"></i>
                {{ formatStatus(campaign.status) }}
              </span>
            </td>
            <td class="td-metric">
              <div class="metric-cell">
                <span class="metric-value">{{ formatNumber(campaign.impressions) }}</span>
                <span class="metric-label">impressions</span>
              </div>
            </td>
            <td class="td-metric">
              <div class="metric-cell">
                <span class="metric-value">{{ formatNumber(campaign.clicks) }}</span>
                <span class="metric-label">clicks</span>
              </div>
            </td>
            <td class="td-metric">
              <div class="metric-cell">
                <span class="metric-value">{{ campaign.ctr.toFixed(2) }}%</span>
                <span class="metric-label">click rate</span>
              </div>
            </td>
            <td class="td-metric">
              <div class="metric-cell">
                <span class="metric-value">${{ formatNumber(campaign.spend) }}</span>
                <span class="metric-label">spent</span>
              </div>
            </td>
            <td class="td-metric">
              <div class="metric-cell">
                <span 
                  class="metric-value"
                  :class="{
                    'metric-value--good': campaign.roas >= 3,
                    'metric-value--warning': campaign.roas >= 2 && campaign.roas < 3,
                    'metric-value--poor': campaign.roas < 2
                  }"
                >
                  {{ campaign.roas.toFixed(1) }}x
                </span>
                <span class="metric-label">return</span>
              </div>
            </td>
            <td v-if="!compact" class="td-actions">
              <div class="action-buttons">
                <button 
                  class="action-btn action-btn--edit"
                  @click.stop="$emit('edit-campaign', campaign.id)"
                  title="Edit Campaign"
                >
                  <i class="fas fa-edit"></i>
                </button>
                <button 
                  class="action-btn action-btn--analytics"
                  @click.stop="$emit('view-analytics', campaign.id)"
                  title="View Analytics"
                >
                  <i class="fas fa-chart-bar"></i>
                </button>
                <button 
                  class="action-btn action-btn--toggle"
                  @click.stop="$emit('toggle-campaign', campaign.id, campaign.status)"
                  :title="campaign.status === 'active' ? 'Pause Campaign' : 'Resume Campaign'"
                >
                  <i :class="campaign.status === 'active' ? 'fas fa-pause' : 'fas fa-play'"></i>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    
    <!-- Pagination for non-compact mode -->
    <div v-if="!compact && !loading && campaigns.length > 0" class="table-pagination">
      <div class="pagination-info">
        Showing {{ campaigns.length }} campaigns
      </div>
      <div class="pagination-controls">
        <button class="pagination-btn" disabled>
          <i class="fas fa-chevron-left"></i>
          Previous
        </button>
        <span class="pagination-current">Page 1 of 1</span>
        <button class="pagination-btn" disabled>
          Next
          <i class="fas fa-chevron-right"></i>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

interface Campaign {
  id: string
  name: string
  status: 'active' | 'paused' | 'completed' | 'draft'
  impressions: number
  clicks: number
  conversions: number
  spend: number
  ctr: number
  cpc: number
  roas: number
}

interface Props {
  campaigns: Campaign[]
  loading?: boolean
  compact?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  compact: false
})

const emit = defineEmits<{
  'campaign-click': [campaign: Campaign]
  'edit-campaign': [campaignId: string]
  'view-analytics': [campaignId: string]
  'toggle-campaign': [campaignId: string, currentStatus: string]
  'create-campaign': []
}>()

const sortBy = ref<keyof Campaign>('name')
const sortOrder = ref<'asc' | 'desc'>('asc')

const sortedCampaigns = computed(() => {
  const sorted = [...props.campaigns].sort((a, b) => {
    const aValue = a[sortBy.value]
    const bValue = b[sortBy.value]
    
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortOrder.value === 'asc' 
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue)
    }
    
    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortOrder.value === 'asc' 
        ? aValue - bValue
        : bValue - aValue
    }
    
    return 0
  })
  
  return props.compact ? sorted.slice(0, 5) : sorted
})

const updateSort = (field: keyof Campaign) => {
  if (sortBy.value === field) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortBy.value = field
    sortOrder.value = 'asc'
  }
}

const getSortIcon = (field: keyof Campaign) => {
  if (sortBy.value !== field) return ''
  return sortOrder.value === 'asc' ? 'fa-sort-up' : 'fa-sort-down'
}

const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`
  } else if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`
  }
  return num.toString()
}

const formatStatus = (status: string): string => {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

const getStatusIcon = (status: string): string => {
  switch (status) {
    case 'active':
      return 'fas fa-play-circle'
    case 'paused':
      return 'fas fa-pause-circle'
    case 'completed':
      return 'fas fa-check-circle'
    case 'draft':
      return 'fas fa-edit'
    default:
      return 'fas fa-circle'
  }
}

const handleCampaignClick = (campaign: Campaign) => {
  emit('campaign-click', campaign)
}
</script>

<style scoped>
.campaign-table {
  width: 100%;
}

.table-container {
  background: white;
  border-radius: 0.5rem;
  overflow: hidden;
  border: 1px solid #e5e7eb;
}

.table-loading {
  padding: 1rem;
}

.loading-rows {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.loading-row {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr 1fr 1fr 1fr 0.5fr;
  gap: 1rem;
  align-items: center;
  padding: 0.75rem;
}

.skeleton-cell {
  height: 1rem;
  background: linear-gradient(90deg, #f3f4f6 25%, #e5e7eb 50%, #f3f4f6 75%);
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
  border-radius: 0.25rem;
}

.skeleton-cell--name {
  height: 2rem;
}

.skeleton-cell--status {
  height: 1.5rem;
  width: 80%;
}

.skeleton-cell--metric {
  height: 1rem;
  width: 60%;
}

.skeleton-cell--actions {
  height: 1.5rem;
  width: 100%;
}

@keyframes loading {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

.table-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 2rem;
  text-align: center;
  color: #9ca3af;
}

.table-empty-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.table-empty-text {
  font-size: 1.125rem;
  font-weight: 600;
  margin: 0 0 0.5rem 0;
  color: #6b7280;
}

.table-empty-subtext {
  font-size: 0.875rem;
  margin: 0 0 1.5rem 0;
  color: #9ca3af;
}

.create-campaign-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.create-campaign-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
}

.campaigns-table {
  width: 100%;
  border-collapse: collapse;
}

.campaigns-table th,
.campaigns-table td {
  padding: 0.75rem 1rem;
  text-align: left;
  border-bottom: 1px solid #e5e7eb;
}

.campaigns-table th {
  background: #f9fafb;
  font-weight: 600;
  color: #374151;
  font-size: 0.875rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.sort-button {
  background: none;
  border: none;
  color: inherit;
  font: inherit;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0;
  transition: color 0.2s;
}

.sort-button:hover,
.sort-button.active {
  color: #667eea;
}

.sort-button i {
  font-size: 0.75rem;
  opacity: 0.5;
}

.sort-button.active i {
  opacity: 1;
}

.campaign-row {
  cursor: pointer;
  transition: background-color 0.2s;
}

.campaign-row:hover {
  background: #f9fafb;
}

.campaign-name-cell {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.campaign-icon {
  width: 2rem;
  height: 2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 0.875rem;
}

.campaign-info {
  flex: 1;
}

.campaign-name {
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.25rem;
}

.campaign-id {
  font-size: 0.75rem;
  color: #6b7280;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.status-badge--active {
  background: rgba(16, 185, 129, 0.1);
  color: #047857;
}

.status-badge--paused {
  background: rgba(245, 158, 11, 0.1);
  color: #d97706;
}

.status-badge--completed {
  background: rgba(59, 130, 246, 0.1);
  color: #1d4ed8;
}

.status-badge--draft {
  background: rgba(107, 114, 128, 0.1);
  color: #374151;
}

.metric-cell {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.metric-value {
  font-weight: 600;
  color: #1f2937;
}

.metric-value--good {
  color: #047857;
}

.metric-value--warning {
  color: #d97706;
}

.metric-value--poor {
  color: #dc2626;
}

.metric-label {
  font-size: 0.75rem;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.action-buttons {
  display: flex;
  gap: 0.5rem;
}

.action-btn {
  width: 2rem;
  height: 2rem;
  border: none;
  border-radius: 0.375rem;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
}

.action-btn--edit {
  background: rgba(59, 130, 246, 0.1);
  color: #1d4ed8;
}

.action-btn--edit:hover {
  background: rgba(59, 130, 246, 0.2);
}

.action-btn--analytics {
  background: rgba(139, 92, 246, 0.1);
  color: #6d28d9;
}

.action-btn--analytics:hover {
  background: rgba(139, 92, 246, 0.2);
}

.action-btn--toggle {
  background: rgba(245, 158, 11, 0.1);
  color: #d97706;
}

.action-btn--toggle:hover {
  background: rgba(245, 158, 11, 0.2);
}

.table-pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: #f9fafb;
  border-top: 1px solid #e5e7eb;
}

.pagination-info {
  font-size: 0.875rem;
  color: #6b7280;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.pagination-btn {
  background: white;
  border: 1px solid #d1d5db;
  padding: 0.5rem 1rem;
  border-radius: 0.375rem;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
}

.pagination-btn:hover:not(:disabled) {
  background: #f3f4f6;
  border-color: #9ca3af;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-current {
  font-size: 0.875rem;
  color: #374151;
  font-weight: 500;
}

@media (max-width: 1024px) {
  .campaigns-table {
    font-size: 0.875rem;
  }
  
  .campaigns-table th,
  .campaigns-table td {
    padding: 0.5rem 0.75rem;
  }
  
  .loading-row {
    grid-template-columns: 2fr 1fr 1fr 1fr 1fr;
    gap: 0.5rem;
  }
  
  .th-metric:nth-child(n+6),
  .td-metric:nth-child(n+6) {
    display: none;
  }
}

@media (max-width: 768px) {
  .campaigns-table {
    font-size: 0.75rem;
  }
  
  .th-metric:nth-child(n+5),
  .td-metric:nth-child(n+5) {
    display: none;
  }
  
  .campaign-name-cell {
    gap: 0.5rem;
  }
  
  .campaign-icon {
    width: 1.5rem;
    height: 1.5rem;
    font-size: 0.75rem;
  }
  
  .action-buttons {
    flex-direction: column;
    gap: 0.25rem;
  }
  
  .action-btn {
    width: 1.5rem;
    height: 1.5rem;
    font-size: 0.625rem;
  }
}
</style>


