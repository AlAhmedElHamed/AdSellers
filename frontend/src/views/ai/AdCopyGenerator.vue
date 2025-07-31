<template>
  <div class="ad-copy-generator">
    <div class="container-fluid">
      <!-- Header -->
      <div class="row mb-4">
        <div class="col-12">
          <div class="card border-0 shadow-sm">
            <div class="card-body">
              <h1 class="h3 mb-2 text-primary">
                <i class="fas fa-magic me-2"></i>
                AI Ad Copy Generator
              </h1>
              <p class="text-muted mb-0">
                Generate compelling ad copy variations optimized for different platforms and audiences
              </p>
            </div>
          </div>
        </div>
      </div>

      <div class="row">
        <!-- Input Form -->
        <div class="col-lg-6">
          <div class="card border-0 shadow-sm h-100">
            <div class="card-header bg-light border-0">
              <h5 class="mb-0">
                <i class="fas fa-edit me-2"></i>
                Campaign Details
              </h5>
            </div>
            <div class="card-body">
              <form @submit.prevent="generateAdCopy">
                <!-- Product/Service Name -->
                <div class="mb-3">
                  <label for="productName" class="form-label fw-semibold">
                    Product/Service Name *
                  </label>
                  <input
                    id="productName"
                    v-model="formData.productName"
                    type="text"
                    class="form-control"
                    placeholder="e.g., Premium Coffee Subscription"
                    required
                  >
                </div>

                <!-- Target Audience -->
                <div class="mb-3">
                  <label for="targetAudience" class="form-label fw-semibold">
                    Target Audience *
                  </label>
                  <textarea
                    id="targetAudience"
                    v-model="formData.targetAudience"
                    class="form-control"
                    rows="3"
                    placeholder="e.g., Coffee enthusiasts aged 25-45, professionals who value quality"
                    required
                  ></textarea>
                </div>

                <!-- Platform -->
                <div class="mb-3">
                  <label for="platform" class="form-label fw-semibold">
                    Platform *
                  </label>
                  <select
                    id="platform"
                    v-model="formData.platform"
                    class="form-select"
                    required
                  >
                    <option value="">Select Platform</option>
                    <option value="facebook">Facebook</option>
                    <option value="instagram">Instagram</option>
                    <option value="google">Google Ads</option>
                    <option value="linkedin">LinkedIn</option>
                    <option value="twitter">Twitter</option>
                    <option value="tiktok">TikTok</option>
                  </select>
                </div>

                <!-- Campaign Goal -->
                <div class="mb-3">
                  <label for="campaignGoal" class="form-label fw-semibold">
                    Campaign Goal
                  </label>
                  <select
                    id="campaignGoal"
                    v-model="formData.campaignGoal"
                    class="form-select"
                  >
                    <option value="">Select Goal</option>
                    <option value="awareness">Brand Awareness</option>
                    <option value="traffic">Drive Traffic</option>
                    <option value="conversions">Conversions</option>
                    <option value="engagement">Engagement</option>
                    <option value="leads">Lead Generation</option>
                  </select>
                </div>

                <!-- Tone -->
                <div class="mb-3">
                  <label for="tone" class="form-label fw-semibold">
                    Tone of Voice
                  </label>
                  <select
                    id="tone"
                    v-model="formData.tone"
                    class="form-select"
                  >
                    <option value="">Select Tone</option>
                    <option value="professional">Professional</option>
                    <option value="casual">Casual</option>
                    <option value="friendly">Friendly</option>
                    <option value="urgent">Urgent</option>
                    <option value="luxury">Luxury</option>
                    <option value="playful">Playful</option>
                  </select>
                </div>

                <!-- Key Features -->
                <div class="mb-3">
                  <label for="keyFeatures" class="form-label fw-semibold">
                    Key Features/Benefits
                  </label>
                  <textarea
                    id="keyFeatures"
                    v-model="formData.keyFeatures"
                    class="form-control"
                    rows="3"
                    placeholder="e.g., Premium quality beans, Free shipping, Cancel anytime"
                  ></textarea>
                </div>

                <!-- Number of Variations -->
                <div class="mb-4">
                  <label for="variationCount" class="form-label fw-semibold">
                    Number of Variations
                  </label>
                  <select
                    id="variationCount"
                    v-model="formData.variationCount"
                    class="form-select"
                  >
                    <option value="3">3 Variations</option>
                    <option value="5">5 Variations</option>
                    <option value="10">10 Variations</option>
                  </select>
                </div>

                <!-- Generate Button -->
                <button
                  type="submit"
                  class="btn btn-primary w-100"
                  :disabled="isGenerating"
                >
                  <span v-if="isGenerating" class="spinner-border spinner-border-sm me-2"></span>
                  <i v-else class="fas fa-magic me-2"></i>
                  {{ isGenerating ? 'Generating...' : 'Generate Ad Copy' }}
                </button>
              </form>
            </div>
          </div>
        </div>

        <!-- Results -->
        <div class="col-lg-6">
          <div class="card border-0 shadow-sm h-100">
            <div class="card-header bg-light border-0">
              <h5 class="mb-0">
                <i class="fas fa-lightbulb me-2"></i>
                Generated Ad Copy
              </h5>
            </div>
            <div class="card-body">
              <!-- Loading State -->
              <div v-if="isGenerating" class="text-center py-5">
                <div class="spinner-border text-primary mb-3"></div>
                <p class="text-muted">Generating your ad copy variations...</p>
              </div>

              <!-- Error State -->
              <div v-else-if="error" class="alert alert-danger">
                <i class="fas fa-exclamation-triangle me-2"></i>
                {{ error }}
              </div>

              <!-- Results -->
              <div v-else-if="results" class="results">
                <div class="mb-3">
                  <small class="text-muted">
                    Generated {{ results.variations?.length || 0 }} variations for {{ results.platform }}
                  </small>
                </div>

                <div v-for="(variation, index) in results.variations" :key="index" class="variation-card mb-3">
                  <div class="card border-start border-primary border-3">
                    <div class="card-body">
                      <div class="d-flex justify-content-between align-items-start mb-2">
                        <h6 class="card-title mb-0">
                          Variation {{ index + 1 }}
                          <span v-if="variation.style" class="badge bg-secondary ms-2">
                            {{ variation.style }}
                          </span>
                        </h6>
                        <button
                          class="btn btn-sm btn-outline-primary"
                          @click="copyToClipboard(variation.copy)"
                        >
                          <i class="fas fa-copy"></i>
                        </button>
                      </div>
                      
                      <!-- Headline -->
                      <div v-if="variation.headline" class="mb-2">
                        <strong class="text-primary">Headline:</strong>
                        <p class="mb-1">{{ variation.headline }}</p>
                      </div>
                      
                      <!-- Body Text -->
                      <div v-if="variation.body" class="mb-2">
                        <strong class="text-primary">Body:</strong>
                        <p class="mb-1">{{ variation.body }}</p>
                      </div>
                      
                      <!-- Call to Action -->
                      <div v-if="variation.cta" class="mb-2">
                        <strong class="text-primary">CTA:</strong>
                        <span class="badge bg-success">{{ variation.cta }}</span>
                      </div>
                      
                      <!-- Full Copy -->
                      <div v-if="variation.copy && !variation.headline">
                        <p class="mb-0">{{ variation.copy }}</p>
                      </div>
                      
                      <!-- Performance Score -->
                      <div v-if="variation.performanceScore" class="mt-2">
                        <small class="text-muted">
                          Performance Score: 
                          <span class="fw-semibold text-success">{{ variation.performanceScore }}/100</span>
                        </small>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Brand Voice Compliance -->
                <div v-if="results.brandVoiceCompliance" class="mt-4">
                  <div class="card bg-light">
                    <div class="card-body">
                      <h6 class="card-title">
                        <i class="fas fa-check-circle text-success me-2"></i>
                        Brand Voice Analysis
                      </h6>
                      <div class="row">
                        <div class="col-md-6">
                          <small class="text-muted">Compliance Score:</small>
                          <div class="progress mb-2" style="height: 8px;">
                            <div 
                              class="progress-bar bg-success" 
                              :style="{ width: results.brandVoiceCompliance.score + '%' }"
                            ></div>
                          </div>
                          <small class="fw-semibold">{{ results.brandVoiceCompliance.score }}%</small>
                        </div>
                        <div class="col-md-6">
                          <small class="text-muted">Detected Tone:</small>
                          <p class="mb-0 fw-semibold">{{ results.brandVoiceCompliance.detectedTone }}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Empty State -->
              <div v-else class="text-center py-5">
                <i class="fas fa-magic text-muted mb-3" style="font-size: 3rem;"></i>
                <p class="text-muted">Fill out the form and click "Generate Ad Copy" to get started</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { aiService } from '@/services/aiService'
import { useNotifications } from '@/composables/useNotifications'

const { showNotification } = useNotifications()

// Form data
const formData = reactive({
  productName: '',
  targetAudience: '',
  platform: '',
  campaignGoal: '',
  tone: '',
  keyFeatures: '',
  variationCount: 3
})

// State
const isGenerating = ref(false)
const results = ref(null)
const error = ref('')

// Generate ad copy
const generateAdCopy = async () => {
  if (!formData.productName || !formData.targetAudience || !formData.platform) {
    showNotification('Please fill in all required fields', 'error')
    return
  }

  isGenerating.value = true
  error.value = ''
  results.value = null

  try {
    const request = {
      productName: formData.productName,
      targetAudience: formData.targetAudience,
      platform: formData.platform,
      campaignGoal: formData.campaignGoal || undefined,
      tone: formData.tone || undefined,
      keyFeatures: formData.keyFeatures || undefined,
      variationCount: parseInt(formData.variationCount.toString())
    }

    const response = await aiService.generateAdCopy(request)
    
    if (response.success) {
      results.value = response.data
      showNotification('Ad copy generated successfully!', 'success')
    } else {
      throw new Error(response.error || 'Failed to generate ad copy')
    }
  } catch (err: any) {
    error.value = err.message || 'An error occurred while generating ad copy'
    showNotification('Failed to generate ad copy', 'error')
  } finally {
    isGenerating.value = false
  }
}

// Copy to clipboard
const copyToClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text)
    showNotification('Copied to clipboard!', 'success')
  } catch (err) {
    showNotification('Failed to copy to clipboard', 'error')
  }
}
</script>

<style scoped>
.ad-copy-generator {
  padding: 1.5rem 0;
}

.variation-card {
  transition: transform 0.2s ease;
}

.variation-card:hover {
  transform: translateY(-2px);
}

.card {
  border-radius: 12px;
}

.btn {
  border-radius: 8px;
}

.form-control, .form-select {
  border-radius: 8px;
  border: 1px solid #e0e6ed;
}

.form-control:focus, .form-select:focus {
  border-color: #0d6efd;
  box-shadow: 0 0 0 0.2rem rgba(13, 110, 253, 0.25);
}

.progress {
  border-radius: 4px;
}

.badge {
  font-size: 0.75rem;
}
</style>


