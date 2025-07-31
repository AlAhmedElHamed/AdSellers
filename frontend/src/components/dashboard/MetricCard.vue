<template>
  <div 
    class="metric-card"
    :class="[`metric-card--${color}`, { 'metric-card--loading': loading, 'metric-card--clickable': $attrs.onClick }]"
    @click="handleClick"
  >
    <div class="metric-card__content">
      <div class="metric-card__header">
        <div class="metric-card__icon">
          <i :class="icon" v-if="!loading"></i>
          <div class="loading-spinner" v-else></div>
        </div>
        <div class="metric-card__trend" v-if="!loading">
          <span 
            class="trend-indicator"
            :class="`trend-indicator--${trend}`"
          >
            <i :class="trendIcon"></i>
            {{ change }}
          </span>
        </div>
      </div>
      
      <div class="metric-card__body">
        <div class="metric-card__value" v-if="!loading">
          {{ value }}
        </div>
        <div class="metric-card__skeleton" v-else>
          <div class="skeleton-line skeleton-line--large"></div>
        </div>
        
        <div class="metric-card__title" v-if="!loading">
          {{ title }}
        </div>
        <div class="metric-card__skeleton" v-else>
          <div class="skeleton-line skeleton-line--small"></div>
        </div>
      </div>
    </div>
    
    <!-- Animated background effect -->
    <div class="metric-card__bg-effect"></div>
    
    <!-- Hover overlay -->
    <div class="metric-card__overlay" v-if="$attrs.onClick"></div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  title: string
  value: string | number
  change?: string
  trend?: 'up' | 'down' | 'neutral'
  icon: string
  color: 'blue' | 'green' | 'purple' | 'orange' | 'red' | 'gray'
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  trend: 'neutral',
  loading: false
})

const emit = defineEmits<{
  click: []
}>()

const trendIcon = computed(() => {
  switch (props.trend) {
    case 'up':
      return 'fas fa-arrow-up'
    case 'down':
      return 'fas fa-arrow-down'
    default:
      return 'fas fa-minus'
  }
})

const handleClick = () => {
  if (!props.loading) {
    emit('click')
  }
}
</script>

<style scoped>
.metric-card {
  position: relative;
  background: white;
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
  border: 1px solid transparent;
}

.metric-card--clickable {
  cursor: pointer;
}

.metric-card--clickable:hover {
  transform: translateY(-4px);
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
}

.metric-card--loading {
  pointer-events: none;
}

/* Color variants */
.metric-card--blue {
  border-color: rgba(59, 130, 246, 0.2);
}

.metric-card--blue:hover {
  border-color: rgba(59, 130, 246, 0.4);
  box-shadow: 0 20px 25px -5px rgba(59, 130, 246, 0.1), 0 10px 10px -5px rgba(59, 130, 246, 0.04);
}

.metric-card--green {
  border-color: rgba(16, 185, 129, 0.2);
}

.metric-card--green:hover {
  border-color: rgba(16, 185, 129, 0.4);
  box-shadow: 0 20px 25px -5px rgba(16, 185, 129, 0.1), 0 10px 10px -5px rgba(16, 185, 129, 0.04);
}

.metric-card--purple {
  border-color: rgba(139, 92, 246, 0.2);
}

.metric-card--purple:hover {
  border-color: rgba(139, 92, 246, 0.4);
  box-shadow: 0 20px 25px -5px rgba(139, 92, 246, 0.1), 0 10px 10px -5px rgba(139, 92, 246, 0.04);
}

.metric-card--orange {
  border-color: rgba(245, 158, 11, 0.2);
}

.metric-card--orange:hover {
  border-color: rgba(245, 158, 11, 0.4);
  box-shadow: 0 20px 25px -5px rgba(245, 158, 11, 0.1), 0 10px 10px -5px rgba(245, 158, 11, 0.04);
}

.metric-card--red {
  border-color: rgba(239, 68, 68, 0.2);
}

.metric-card--red:hover {
  border-color: rgba(239, 68, 68, 0.4);
  box-shadow: 0 20px 25px -5px rgba(239, 68, 68, 0.1), 0 10px 10px -5px rgba(239, 68, 68, 0.04);
}

.metric-card__content {
  position: relative;
  z-index: 2;
}

.metric-card__header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.metric-card__icon {
  width: 3rem;
  height: 3rem;
  border-radius: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  background: linear-gradient(135deg, var(--icon-bg-start), var(--icon-bg-end));
  color: white;
  box-shadow: 0 4px 14px 0 var(--icon-shadow);
}

.metric-card--blue .metric-card__icon {
  --icon-bg-start: #3b82f6;
  --icon-bg-end: #1d4ed8;
  --icon-shadow: rgba(59, 130, 246, 0.3);
}

.metric-card--green .metric-card__icon {
  --icon-bg-start: #10b981;
  --icon-bg-end: #047857;
  --icon-shadow: rgba(16, 185, 129, 0.3);
}

.metric-card--purple .metric-card__icon {
  --icon-bg-start: #8b5cf6;
  --icon-bg-end: #6d28d9;
  --icon-shadow: rgba(139, 92, 246, 0.3);
}

.metric-card--orange .metric-card__icon {
  --icon-bg-start: #f59e0b;
  --icon-bg-end: #d97706;
  --icon-shadow: rgba(245, 158, 11, 0.3);
}

.metric-card--red .metric-card__icon {
  --icon-bg-start: #ef4444;
  --icon-bg-end: #dc2626;
  --icon-shadow: rgba(239, 68, 68, 0.3);
}

.loading-spinner {
  width: 1.25rem;
  height: 1.25rem;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: spin 1s ease-in-out infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.metric-card__trend {
  display: flex;
  align-items: center;
}

.trend-indicator {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.5rem;
  border-radius: 0.375rem;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.trend-indicator--up {
  background: rgba(16, 185, 129, 0.1);
  color: #047857;
}

.trend-indicator--down {
  background: rgba(239, 68, 68, 0.1);
  color: #dc2626;
}

.trend-indicator--neutral {
  background: rgba(107, 114, 128, 0.1);
  color: #374151;
}

.metric-card__body {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.metric-card__value {
  font-size: 2rem;
  font-weight: 700;
  color: #1f2937;
  line-height: 1;
}

.metric-card__title {
  font-size: 0.875rem;
  font-weight: 500;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.metric-card__skeleton {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.skeleton-line {
  background: linear-gradient(90deg, #f3f4f6 25%, #e5e7eb 50%, #f3f4f6 75%);
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
  border-radius: 0.25rem;
}

.skeleton-line--large {
  height: 2rem;
  width: 60%;
}

.skeleton-line--small {
  height: 0.875rem;
  width: 80%;
}

@keyframes loading {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

.metric-card__bg-effect {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, transparent 0%, rgba(255, 255, 255, 0.1) 50%, transparent 100%);
  opacity: 0;
  transition: opacity 0.3s ease;
  pointer-events: none;
}

.metric-card:hover .metric-card__bg-effect {
  opacity: 1;
}

.metric-card__overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.05) 0%, rgba(139, 92, 246, 0.05) 100%);
  opacity: 0;
  transition: opacity 0.3s ease;
  pointer-events: none;
}

.metric-card--clickable:hover .metric-card__overlay {
  opacity: 1;
}

@media (max-width: 768px) {
  .metric-card {
    padding: 1rem;
  }
  
  .metric-card__icon {
    width: 2.5rem;
    height: 2.5rem;
    font-size: 1rem;
  }
  
  .metric-card__value {
    font-size: 1.5rem;
  }
  
  .metric-card__header {
    margin-bottom: 0.75rem;
  }
}
</style>


