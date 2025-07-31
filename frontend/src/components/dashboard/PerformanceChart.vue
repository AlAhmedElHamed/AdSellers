<template>
  <div class="performance-chart">
    <div class="chart-wrapper" :style="{ height: `${height}px` }">
      <div v-if="loading" class="chart-loading">
        <div class="loading-spinner"></div>
        <p class="loading-text">Loading chart data...</p>
      </div>
      
      <div v-else-if="!hasData" class="chart-empty">
        <i class="fas fa-chart-line chart-empty-icon"></i>
        <p class="chart-empty-text">No data available</p>
        <p class="chart-empty-subtext">Data will appear here once campaigns are running</p>
      </div>
      
      <canvas 
        v-else
        ref="chartCanvas"
        class="chart-canvas"
      ></canvas>
    </div>
    
    <!-- Chart Legend -->
    <div v-if="!loading && hasData" class="chart-legend">
      <div 
        v-for="(dataset, index) in data.datasets"
        :key="index"
        class="legend-item"
        @click="toggleDataset(index)"
        :class="{ 'legend-item--hidden': hiddenDatasets.includes(index) }"
      >
        <div 
          class="legend-color"
          :style="{ backgroundColor: dataset.borderColor }"
        ></div>
        <span class="legend-label">{{ dataset.label }}</span>
        <span class="legend-value">{{ getLatestValue(dataset.data) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, computed, nextTick } from 'vue'
import {
  Chart,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'

// Register Chart.js components
Chart.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

interface ChartData {
  labels: string[]
  datasets: {
    label: string
    data: number[]
    borderColor: string
    backgroundColor: string
    tension?: number
    fill?: boolean
  }[]
}

interface Props {
  data: ChartData
  loading?: boolean
  height?: number
  responsive?: boolean
  maintainAspectRatio?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  height: 300,
  responsive: true,
  maintainAspectRatio: false
})

const chartCanvas = ref<HTMLCanvasElement | null>(null)
const chartInstance = ref<Chart | null>(null)
const hiddenDatasets = ref<number[]>([])

const hasData = computed(() => {
  return props.data?.datasets?.length > 0 && 
         props.data.datasets.some(dataset => dataset.data.length > 0)
})

const chartOptions = computed(() => ({
  responsive: props.responsive,
  maintainAspectRatio: props.maintainAspectRatio,
  interaction: {
    intersect: false,
    mode: 'index' as const
  },
  plugins: {
    legend: {
      display: false // We use custom legend
    },
    tooltip: {
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      titleColor: '#ffffff',
      bodyColor: '#ffffff',
      borderColor: 'rgba(255, 255, 255, 0.1)',
      borderWidth: 1,
      cornerRadius: 8,
      displayColors: true,
      callbacks: {
        title: (context: any) => {
          return `Period: ${context[0].label}`
        },
        label: (context: any) => {
          const label = context.dataset.label || ''
          const value = context.parsed.y
          return `${label}: ${formatValue(value)}`
        }
      }
    }
  },
  scales: {
    x: {
      grid: {
        display: true,
        color: 'rgba(0, 0, 0, 0.05)'
      },
      ticks: {
        color: '#6b7280',
        font: {
          size: 12
        }
      }
    },
    y: {
      beginAtZero: true,
      grid: {
        display: true,
        color: 'rgba(0, 0, 0, 0.05)'
      },
      ticks: {
        color: '#6b7280',
        font: {
          size: 12
        },
        callback: (value: any) => formatValue(value)
      }
    }
  },
  elements: {
    point: {
      radius: 4,
      hoverRadius: 6,
      borderWidth: 2,
      hoverBorderWidth: 3
    },
    line: {
      tension: 0.4,
      borderWidth: 3
    }
  },
  animation: {
    duration: 1000,
    easing: 'easeInOutQuart'
  }
}))

const formatValue = (value: number): string => {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`
  } else if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`
  }
  return value.toString()
}

const getLatestValue = (data: number[]): string => {
  if (!data || data.length === 0) return '0'
  return formatValue(data[data.length - 1])
}

const createChart = async () => {
  if (!chartCanvas.value || !hasData.value) return
  
  await nextTick()
  
  const ctx = chartCanvas.value.getContext('2d')
  if (!ctx) return
  
  // Destroy existing chart
  if (chartInstance.value) {
    chartInstance.value.destroy()
  }
  
  // Prepare data with hidden datasets
  const chartData = {
    ...props.data,
    datasets: props.data.datasets.map((dataset, index) => ({
      ...dataset,
      hidden: hiddenDatasets.value.includes(index)
    }))
  }
  
  chartInstance.value = new Chart(ctx, {
    type: 'line',
    data: chartData,
    options: chartOptions.value
  })
}

const updateChart = () => {
  if (!chartInstance.value || !hasData.value) return
  
  chartInstance.value.data = {
    ...props.data,
    datasets: props.data.datasets.map((dataset, index) => ({
      ...dataset,
      hidden: hiddenDatasets.value.includes(index)
    }))
  }
  
  chartInstance.value.update('active')
}

const toggleDataset = (index: number) => {
  const hiddenIndex = hiddenDatasets.value.indexOf(index)
  if (hiddenIndex > -1) {
    hiddenDatasets.value.splice(hiddenIndex, 1)
  } else {
    hiddenDatasets.value.push(index)
  }
  updateChart()
}

const resizeChart = () => {
  if (chartInstance.value) {
    chartInstance.value.resize()
  }
}

// Lifecycle
onMounted(() => {
  if (!props.loading && hasData.value) {
    createChart()
  }
  window.addEventListener('resize', resizeChart)
})

onUnmounted(() => {
  if (chartInstance.value) {
    chartInstance.value.destroy()
  }
  window.removeEventListener('resize', resizeChart)
})

// Watchers
watch(
  () => props.data,
  () => {
    if (!props.loading && hasData.value) {
      if (chartInstance.value) {
        updateChart()
      } else {
        createChart()
      }
    }
  },
  { deep: true }
)

watch(
  () => props.loading,
  (newLoading) => {
    if (!newLoading && hasData.value) {
      nextTick(() => {
        createChart()
      })
    }
  }
)
</script>

<style scoped>
.performance-chart {
  width: 100%;
}

.chart-wrapper {
  position: relative;
  width: 100%;
  background: #fafafa;
  border-radius: 0.5rem;
  overflow: hidden;
}

.chart-canvas {
  width: 100% !important;
  height: 100% !important;
}

.chart-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #6b7280;
}

.loading-spinner {
  width: 2rem;
  height: 2rem;
  border: 3px solid #e5e7eb;
  border-radius: 50%;
  border-top-color: #3b82f6;
  animation: spin 1s ease-in-out infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.loading-text {
  font-size: 0.875rem;
  font-weight: 500;
  margin: 0;
}

.chart-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #9ca3af;
  text-align: center;
  padding: 2rem;
}

.chart-empty-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.chart-empty-text {
  font-size: 1.125rem;
  font-weight: 600;
  margin: 0 0 0.5rem 0;
  color: #6b7280;
}

.chart-empty-subtext {
  font-size: 0.875rem;
  margin: 0;
  color: #9ca3af;
}

.chart-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 1rem;
  padding: 1rem;
  background: #f9fafb;
  border-radius: 0.5rem;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 0.375rem;
  transition: all 0.2s;
  user-select: none;
}

.legend-item:hover {
  background: #f3f4f6;
}

.legend-item--hidden {
  opacity: 0.5;
}

.legend-item--hidden .legend-color {
  background: #d1d5db !important;
}

.legend-color {
  width: 0.75rem;
  height: 0.75rem;
  border-radius: 50%;
  flex-shrink: 0;
}

.legend-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
}

.legend-value {
  font-size: 0.875rem;
  font-weight: 600;
  color: #1f2937;
  margin-left: auto;
}

@media (max-width: 768px) {
  .chart-legend {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .legend-item {
    justify-content: space-between;
  }
  
  .legend-value {
    margin-left: 0;
  }
}
</style>


