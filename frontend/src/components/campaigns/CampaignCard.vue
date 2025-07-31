<template>
  <div class="campaign-card card border-0 shadow-sm h-100">
    <div class="card-header bg-white border-bottom-0 pb-2">
      <div class="d-flex justify-content-between align-items-start">
        <div class="d-flex align-items-center">
          <div class="campaign-icon me-3">
            <div class="bg-primary bg-opacity-10 rounded-3 p-2">
              <i class="ti ti-speakerphone text-primary"></i>
            </div>
          </div>
          <div>
            <h6 class="mb-1 fw-bold">{{ campaign.name }}</h6>
            <div class="d-flex gap-2 align-items-center">
              <span 
                class="badge"
                :class="getStatusBadgeClass(campaign.status)"
              >
                {{ formatStatus(campaign.status) }}
              </span>
              <span class="badge bg-light text-dark">
                {{ formatCampaignType(campaign.type) }}
              </span>
            </div>
          </div>
        </div>
        
        <div class="dropdown">
          <CoreUIFormButton
            variant="outline-secondary"
            size="sm"
            type="button"
            data-bs-toggle="dropdown"
            icon="ti ti-dots-vertical"
            class="dropdown-toggle"
          >
          </CoreUIFormButton>
          <ul class="dropdown-menu dropdown-menu-end">
            <li>
              <a class="dropdown-item" href="#" @click.prevent="$emit('edit', campaign)">
                <i class="ti ti-edit me-2"></i>Edit
              </a>
            </li>
            <li>
              <a class="dropdown-item" href="#" @click.prevent="$emit('duplicate', campaign)">
                <i class="ti ti-copy me-2"></i>Duplicate
              </a>
            </li>
            <li>
              <a class="dropdown-item" href="#" @click.prevent="$emit('view-analytics', campaign.id)">
                <i class="ti ti-chart-line me-2"></i>Analytics
              </a>
            </li>
            <li><hr class="dropdown-divider"></li>
            <li>
              <a 
                class="dropdown-item"
                :class="{ 'text-success': campaign.status === 'paused', 'text-warning': campaign.status === 'active' }"
                href="#" 
                @click.prevent="$emit('toggle-status', campaign)"
              >
                <i 
                  class="me-2"
                  :class="campaign.status === 'active' ? 'ti ti-player-pause' : 'ti ti-player-play'"
                ></i>
                {{ campaign.status === 'active' ? 'Pause' : 'Resume' }}
              </a>
            </li>
            <li>
              <a class="dropdown-item text-danger" href="#" @click.prevent="$emit('delete', campaign)">
                <i class="ti ti-trash me-2"></i>Delete
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <div class="card-body pt-2">
      <!-- Platforms -->
      <div class="mb-3">
        <div class="d-flex flex-wrap gap-1">
          <span 
            v-for="platform in campaign.platforms.slice(0, 4)" 
            :key="platform"
            class="badge"
            :class="getPlatformBadgeClass(platform)"
          >
            <i :class="getPlatformIcon(platform)" class="me-1"></i>
            {{ platform }}
          </span>
          <span 
            v-if="campaign.platforms.length > 4"
            class="badge bg-secondary"
          >
            +{{ campaign.platforms.length - 4 }}
          </span>
        </div>
      </div>

      <!-- Budget Progress -->
      <div class="mb-3">
        <div class="d-flex justify-content-between align-items-center mb-1">
          <small class="text-muted">Budget Usage</small>
          <small class="fw-bold">
            ${{ formatCurrency(campaign.budget.spentAmount) }} / ${{ formatCurrency(campaign.budget.amount) }}
          </small>
        </div>
        <div class="progress" style="height: 6px;">
          <div 
            class="progress-bar"
            :class="getBudgetProgressClass(budgetUsagePercent)"
            :style="{ width: `${Math.min(budgetUsagePercent, 100)}%` }"
          ></div>
        </div>
        <small class="text-muted">{{ budgetUsagePercent.toFixed(1) }}% used</small>
      </div>

      <!-- Key Metrics -->
      <div class="row g-2 mb-3">
        <div class="col-6">
          <div class="metric-card bg-light rounded p-2 text-center">
            <div class="fw-bold text-primary">{{ formatNumber(campaign.metrics.impressions) }}</div>
            <small class="text-muted">Impressions</small>
          </div>
        </div>
        <div class="col-6">
          <div class="metric-card bg-light rounded p-2 text-center">
            <div class="fw-bold text-success">{{ campaign.metrics.leads }}</div>
            <small class="text-muted">Leads</small>
          </div>
        </div>
        <div class="col-6">
          <div class="metric-card bg-light rounded p-2 text-center">
            <div class="fw-bold text-info">{{ campaign.metrics.ctr.toFixed(2) }}%</div>
            <small class="text-muted">CTR</small>
          </div>
        </div>
        <div class="col-6">
          <div class="metric-card bg-light rounded p-2 text-center">
            <div class="fw-bold text-warning">${{ formatCurrency(campaign.metrics.costPerLead) }}</div>
            <small class="text-muted">CPL</small>
          </div>
        </div>
      </div>

      <!-- Performance Indicator -->
      <div class="mb-3">
        <div class="d-flex justify-content-between align-items-center mb-1">
          <small class="text-muted">Performance Score</small>
          <small class="fw-bold" :class="getPerformanceScoreClass(campaign.metrics.qualityScore)">
            {{ campaign.metrics.qualityScore }}/10
          </small>
        </div>
        <div class="progress" style="height: 4px;">
          <div 
            class="progress-bar"
            :class="getPerformanceScoreClass(campaign.metrics.qualityScore)"
            :style="{ width: `${(campaign.metrics.qualityScore / 10) * 100}%` }"
          ></div>
        </div>
      </div>

      <!-- Campaign Schedule -->
      <div class="mb-2">
        <div class="d-flex justify-content-between align-items-center">
          <small class="text-muted">
            <i class="fas fa-calendar me-1"></i>
            Started {{ formatRelativeDate(campaign.createdAt) }}
          </small>
          <small class="text-muted">
            <i class="ti ti-clock me-1"></i>
            {{ campaign.schedule.endDate ? `Ends ${formatRelativeDate(campaign.schedule.endDate)}` : 'Continuous' }}
          </small>
        </div>
      </div>
    </div>

    <div class="card-footer bg-white border-top-0 pt-0">
      <div class="d-flex gap-2">
        <CoreUIFormButton
          variant="primary"
          size="sm"
          @click="$emit('edit', campaign)"
          icon="ti ti-edit"
          class="flex-fill"
        >
          Edit
        </CoreUIFormButton>
        <CoreUIFormButton
          variant="outline-secondary"
          size="sm"
          @click="$emit('view-analytics', campaign.id)"
          icon="ti ti-chart-line"
        >
        </CoreUIFormButton>
        <CoreUIFormButton
          :variant="getToggleButtonVariant(campaign.status)"
          size="sm"
          @click="$emit('toggle-status', campaign)"
          :icon="campaign.status === 'active' ? 'ti ti-player-pause' : 'ti ti-player-play'"
        >
        </CoreUIFormButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Campaign } from '@/services/campaignService'
import CoreUIFormButton from '@/components/coreui/CoreUIFormButton.vue'

// Props
const props = defineProps<{
  campaign: Campaign
}>()

// Emits
defineEmits<{
  edit: [campaign: Campaign]
  duplicate: [campaign: Campaign]
  delete: [campaign: Campaign]
  'toggle-status': [campaign: Campaign]
  'view-analytics': [campaignId: string]
}>()

// Computed
const budgetUsagePercent = computed(() => {
  return (props.campaign.budget.spentAmount / props.campaign.budget.amount) * 100
})

// Methods
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount)
}

const formatNumber = (num: number) => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K'
  }
  return num.toString()
}

const formatRelativeDate = (date: Date) => {
  return new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(
    Math.ceil((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24)),
    'day'
  )
}

const formatCampaignType = (type: string) => {
  return type.split('_').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ')
}

const formatStatus = (status: string) => {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

const getStatusBadgeClass = (status: string) => {
  const classes = {
    draft: 'bg-secondary',
    review: 'bg-warning',
    approved: 'bg-info',
    active: 'bg-success',
    paused: 'bg-warning',
    completed: 'bg-primary',
    cancelled: 'bg-danger',
    archived: 'bg-dark'
  }
  return classes[status as keyof typeof classes] || 'bg-secondary'
}

const getPlatformBadgeClass = (platform: string) => {
  const classes = {
    facebook: 'bg-primary',
    instagram: 'bg-danger',
    google: 'bg-warning text-dark',
    linkedin: 'bg-info',
    twitter: 'bg-info'
  }
  return classes[platform as keyof typeof classes] || 'bg-secondary'
}

const getPlatformIcon = (platform: string) => {
  const icons = {
    facebook: 'ti ti-brand-facebook',
    instagram: 'ti ti-brand-instagram',
    google: 'ti ti-brand-google',
    linkedin: 'ti ti-brand-linkedin',
    twitter: 'ti ti-brand-twitter'
  }
  return icons[platform as keyof typeof icons] || 'ti ti-world'
}

const getBudgetProgressClass = (percentage: number) => {
  if (percentage >= 90) return 'bg-danger'
  if (percentage >= 75) return 'bg-warning'
  return 'bg-success'
}

const getPerformanceScoreClass = (score: number) => {
  if (score >= 8) return 'text-success bg-success'
  if (score >= 6) return 'text-warning bg-warning'
  return 'text-danger bg-danger'
}

const getToggleButtonVariant = (status: string) => {
  if (status === 'paused') return 'outline-success'
  if (status === 'active') return 'outline-warning'
  return 'outline-secondary'
}
</script>

<style scoped>
.campaign-card {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.campaign-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15) !important;
}

.campaign-icon {
  flex-shrink: 0;
}

.metric-card {
  transition: background-color 0.2s ease;
}

.metric-card:hover {
  background-color: var(--bs-gray-200) !important;
}

.progress {
  border-radius: 10px;
}

.progress-bar {
  border-radius: 10px;
}
</style>


