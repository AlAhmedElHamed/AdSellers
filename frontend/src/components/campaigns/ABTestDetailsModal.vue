<template>
  <div class="modal fade" id="abTestDetailsModal" tabindex="-1" aria-labelledby="abTestDetailsModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-lg">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title" id="abTestDetailsModalLabel">A/B Test Details</h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body">
          <div v-if="testData" class="row">
            <!-- Test Overview -->
            <div class="col-12 mb-4">
              <div class="card">
                <div class="card-header">
                  <h6 class="mb-0">Test Overview</h6>
                </div>
                <div class="card-body">
                  <div class="row">
                    <div class="col-md-6">
                      <p><strong>Test Name:</strong> {{ testData.name }}</p>
                      <p><strong>Status:</strong> 
                        <span :class="getStatusClass(testData.status)">{{ testData.status }}</span>
                      </p>
                      <p><strong>Type:</strong> {{ testData.type }}</p>
                    </div>
                    <div class="col-md-6">
                      <p><strong>Start Date:</strong> {{ formatDate(testData.startDate) }}</p>
                      <p><strong>End Date:</strong> {{ formatDate(testData.endDate) }}</p>
                      <p><strong>Duration:</strong> {{ testData.duration }} days</p>
                    </div>
                  </div>
                  <p><strong>Description:</strong> {{ testData.description }}</p>
                </div>
              </div>
            </div>

            <!-- Test Variants -->
            <div class="col-12 mb-4">
              <div class="card">
                <div class="card-header">
                  <h6 class="mb-0">Test Variants</h6>
                </div>
                <div class="card-body">
                  <div class="row">
                    <div v-for="variant in testData.variants" :key="variant.id" class="col-md-6 mb-3">
                      <div class="border rounded p-3">
                        <h6>{{ variant.name }}</h6>
                        <p><strong>Traffic Split:</strong> {{ variant.trafficSplit }}%</p>
                        <p><strong>Conversions:</strong> {{ variant.conversions }}</p>
                        <p><strong>Conversion Rate:</strong> {{ variant.conversionRate }}%</p>
                        <p><strong>Confidence:</strong> {{ variant.confidence }}%</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Performance Metrics -->
            <div class="col-12 mb-4">
              <div class="card">
                <div class="card-header">
                  <h6 class="mb-0">Performance Metrics</h6>
                </div>
                <div class="card-body">
                  <div class="row">
                    <div class="col-md-3">
                      <div class="text-center">
                        <h4 class="text-primary">{{ testData.totalVisitors }}</h4>
                        <p class="mb-0">Total Visitors</p>
                      </div>
                    </div>
                    <div class="col-md-3">
                      <div class="text-center">
                        <h4 class="text-success">{{ testData.totalConversions }}</h4>
                        <p class="mb-0">Total Conversions</p>
                      </div>
                    </div>
                    <div class="col-md-3">
                      <div class="text-center">
                        <h4 class="text-info">{{ testData.overallConversionRate }}%</h4>
                        <p class="mb-0">Overall Conv. Rate</p>
                      </div>
                    </div>
                    <div class="col-md-3">
                      <div class="text-center">
                        <h4 class="text-warning">{{ testData.statisticalSignificance }}%</h4>
                        <p class="mb-0">Statistical Significance</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Winner Analysis -->
            <div v-if="testData.winner" class="col-12">
              <div class="card">
                <div class="card-header">
                  <h6 class="mb-0">Winner Analysis</h6>
                </div>
                <div class="card-body">
                  <div class="alert alert-success">
                    <h6>🏆 Winner: {{ testData.winner.name }}</h6>
                    <p class="mb-0">{{ testData.winner.reason }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
          <button v-if="testData?.status === 'running'" type="button" class="btn btn-danger" @click="stopTest">Stop Test</button>
          <button v-if="testData?.status === 'completed' && testData?.winner" type="button" class="btn btn-primary" @click="implementWinner">Implement Winner</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

interface TestVariant {
  id: string
  name: string
  trafficSplit: number
  conversions: number
  conversionRate: number
  confidence: number
}

interface TestWinner {
  name: string
  reason: string
}

interface ABTestData {
  id: string
  name: string
  description: string
  status: 'draft' | 'running' | 'paused' | 'completed'
  type: string
  startDate: string
  endDate: string
  duration: number
  variants: TestVariant[]
  totalVisitors: number
  totalConversions: number
  overallConversionRate: number
  statisticalSignificance: number
  winner?: TestWinner
}

const props = defineProps<{
  testData?: ABTestData
}>()

const emit = defineEmits<{
  stopTest: [testId: string]
  implementWinner: [testId: string]
}>()

const getStatusClass = (status: string) => {
  const classes = {
    draft: 'badge bg-secondary',
    running: 'badge bg-primary',
    paused: 'badge bg-warning',
    completed: 'badge bg-success'
  }
  return classes[status as keyof typeof classes] || 'badge bg-secondary'
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString()
}

const stopTest = () => {
  if (props.testData) {
    emit('stopTest', props.testData.id)
  }
}

const implementWinner = () => {
  if (props.testData) {
    emit('implementWinner', props.testData.id)
  }
}
</script>

<style scoped>
.card {
  border: 1px solid #e3e6f0;
  border-radius: 0.35rem;
}

.card-header {
  background-color: #f8f9fc;
  border-bottom: 1px solid #e3e6f0;
}

.badge {
  font-size: 0.75rem;
  padding: 0.25rem 0.5rem;
}

.alert {
  border-radius: 0.35rem;
}

.text-primary { color: #4e73df !important; }
.text-success { color: #1cc88a !important; }
.text-info { color: #36b9cc !important; }
.text-warning { color: #f6c23e !important; }
</style>


