<template>
  <div class="ai-analysis-container">
    <!-- Header Section -->
    <div class="analysis-header">
      <h1 class="page-title">AI Website Analysis</h1>
      <p class="page-description">
        Let our AI analyze your website and generate intelligent campaign recommendations
      </p>
    </div>

    <!-- URL Input Section -->
    <div class="url-input-section" v-if="!analysisResult">
      <div class="input-card">
        <h2>Enter Website URL</h2>
        <form @submit.prevent="startAnalysis" class="url-form">
          <div class="input-group">
            <input
              v-model="websiteUrl"
              type="url"
              placeholder="https://example.com"
              class="url-input"
              :disabled="isAnalyzing"
              required
            />
            <button
              type="submit"
              class="analyze-btn"
              :disabled="isAnalyzing || !websiteUrl"
            >
              <span v-if="!isAnalyzing">Analyze Website</span>
              <span v-else class="loading-text">
                <i class="spinner"></i>
                Analyzing...
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Loading Section -->
    <div class="loading-section" v-if="isAnalyzing">
      <div class="loading-card">
        <div class="loading-animation">
          <div class="pulse-circle"></div>
        </div>
        <h3>AI Analysis in Progress</h3>
        <p class="loading-status">{{ loadingStatus }}</p>
        <div class="progress-steps">
          <div class="step" :class="{ active: currentStep >= 1, completed: currentStep > 1 }">
            <div class="step-icon">1</div>
            <span>Scraping Website</span>
          </div>
          <div class="step" :class="{ active: currentStep >= 2, completed: currentStep > 2 }">
            <div class="step-icon">2</div>
            <span>Analyzing Content</span>
          </div>
          <div class="step" :class="{ active: currentStep >= 3, completed: currentStep > 3 }">
            <div class="step-icon">3</div>
            <span>Generating Recommendations</span>
          </div>
          <div class="step" :class="{ active: currentStep >= 4, completed: currentStep > 4 }">
            <div class="step-icon">4</div>
            <span>Finalizing Results</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Results Section -->
    <div class="results-section" v-if="analysisResult && !isAnalyzing">
      <!-- Website Analysis Results -->
      <div class="analysis-results">
        <div class="result-header">
          <h2>Analysis Complete</h2>
          <button @click="startNewAnalysis" class="new-analysis-btn">
            Analyze New Website
          </button>
        </div>

        <!-- Website Overview -->
        <div class="website-overview card">
          <h3>Website Overview</h3>
          <div class="overview-content">
            <div class="website-info">
              <p><strong>URL:</strong> {{ analysisResult.url }}</p>
              <p><strong>Title:</strong> {{ analysisResult.websiteContent?.title || 'N/A' }}</p>
              <p><strong>Business Type:</strong> {{ analysisResult.businessClassification?.businessType || 'N/A' }}</p>
              <p><strong>Industry:</strong> {{ analysisResult.businessClassification?.industry || 'N/A' }}</p>
            </div>
          </div>
        </div>

        <!-- Business Classification -->
        <div class="business-classification card" v-if="analysisResult.businessClassification">
          <h3>Business Classification</h3>
          <div class="classification-content">
            <div class="classification-item">
              <span class="label">Business Type:</span>
              <span class="value">{{ analysisResult.businessClassification.businessType }}</span>
            </div>
            <div class="classification-item">
              <span class="label">Industry:</span>
              <span class="value">{{ analysisResult.businessClassification.industry }}</span>
            </div>
            <div class="classification-item">
              <span class="label">Target Market:</span>
              <span class="value">{{ analysisResult.businessClassification.targetMarket }}</span>
            </div>
            <div class="classification-item" v-if="analysisResult.businessClassification.confidence">
              <span class="label">Confidence:</span>
              <span class="value confidence">{{ Math.round(analysisResult.businessClassification.confidence * 100) }}%</span>
            </div>
          </div>
        </div>

        <!-- Brand Voice Analysis -->
        <div class="brand-voice card" v-if="analysisResult.brandVoice">
          <h3>Brand Voice Analysis</h3>
          <div class="brand-voice-content">
            <div class="voice-item">
              <span class="label">Tone:</span>
              <span class="value">{{ analysisResult.brandVoice.tone }}</span>
            </div>
            <div class="voice-item">
              <span class="label">Style:</span>
              <span class="value">{{ analysisResult.brandVoice.style }}</span>
            </div>
            <div class="voice-item" v-if="analysisResult.brandVoice.keyMessages">
              <span class="label">Key Messages:</span>
              <div class="key-messages">
                <span v-for="message in analysisResult.brandVoice.keyMessages" :key="message" class="message-tag">
                  {{ message }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Campaign Recommendations -->
      <div class="recommendations-section">
        <div class="recommendations-header">
          <h2>AI Campaign Recommendations</h2>
          <button @click="generateRecommendations" class="generate-btn" :disabled="isGeneratingRecommendations">
            <span v-if="!isGeneratingRecommendations">Generate New Recommendations</span>
            <span v-else>Generating...</span>
          </button>
        </div>

        <div v-if="recommendations.length > 0" class="recommendations-list">
          <div v-for="recommendation in recommendations" :key="recommendation.id" class="recommendation-card">
            <div class="recommendation-header">
              <h3>{{ recommendation.campaignName }}</h3>
              <div class="recommendation-actions">
                <button @click="applyRecommendation(recommendation)" class="apply-btn">
                  Apply Recommendation
                </button>
              </div>
            </div>
            <div class="recommendation-content">
              <div class="recommendation-item">
                <span class="label">Platform:</span>
                <span class="value">{{ recommendation.platform }}</span>
              </div>
              <div class="recommendation-item">
                <span class="label">Objective:</span>
                <span class="value">{{ recommendation.objective }}</span>
              </div>
              <div class="recommendation-item">
                <span class="label">Budget:</span>
                <span class="value">${{ recommendation.budget }}</span>
              </div>
              <div class="recommendation-item">
                <span class="label">Target Audience:</span>
                <span class="value">{{ recommendation.targetAudience }}</span>
              </div>
              <div class="recommendation-item" v-if="recommendation.adCopy">
                <span class="label">Ad Copy:</span>
                <div class="ad-copy">{{ recommendation.adCopy }}</div>
              </div>
            </div>
          </div>
        </div>

        <div v-else-if="!isGeneratingRecommendations" class="no-recommendations">
          <p>No recommendations available. Click "Generate New Recommendations" to create AI-powered campaign suggestions.</p>
        </div>

        <div v-if="isGeneratingRecommendations" class="generating-recommendations">
          <div class="loading-animation">
            <div class="pulse-circle small"></div>
          </div>
          <p>Generating AI recommendations...</p>
        </div>
      </div>
    </div>

    <!-- Error Section -->
    <div class="error-section" v-if="error">
      <div class="error-card">
        <h3>Analysis Error</h3>
        <p>{{ error }}</p>
        <button @click="clearError" class="retry-btn">Try Again</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { aiService } from '@/services/aiService'

// Reactive data
const websiteUrl = ref('')
const isAnalyzing = ref(false)
const isGeneratingRecommendations = ref(false)
const analysisResult = ref(null)
const recommendations = ref([])
const error = ref('')
const loadingStatus = ref('')
const currentStep = ref(0)

// Methods
const startAnalysis = async () => {
  if (!websiteUrl.value) return
  
  isAnalyzing.value = true
  error.value = ''
  currentStep.value = 1
  loadingStatus.value = 'Scraping website content...'
  
  try {
    // Simulate progress steps
    setTimeout(() => {
      currentStep.value = 2
      loadingStatus.value = 'Analyzing business content...'
    }, 2000)
    
    setTimeout(() => {
      currentStep.value = 3
      loadingStatus.value = 'Generating AI insights...'
    }, 4000)
    
    setTimeout(() => {
      currentStep.value = 4
      loadingStatus.value = 'Finalizing analysis...'
    }, 6000)
    
    const result = await aiService.analyzeWebsite(websiteUrl.value)
    analysisResult.value = result
    currentStep.value = 4
  } catch (err) {
    error.value = err.message || 'Failed to analyze website'
  } finally {
    isAnalyzing.value = false
    loadingStatus.value = ''
    currentStep.value = 0
  }
}

const generateRecommendations = async () => {
  if (!analysisResult.value) return
  
  isGeneratingRecommendations.value = true
  error.value = ''
  
  try {
    const recs = await aiService.generateRecommendations(analysisResult.value.id)
    recommendations.value = recs
  } catch (err) {
    error.value = err.message || 'Failed to generate recommendations'
  } finally {
    isGeneratingRecommendations.value = false
  }
}

const applyRecommendation = async (recommendation) => {
  try {
    // Navigate to campaign creation with pre-filled data
    // This would integrate with the campaign creation flow
    // Apply recommendation logic here
    // TODO: Implement campaign creation integration
  } catch (err) {
    error.value = err.message || 'Failed to apply recommendation'
  }
}

const runAnalysis = () => {
  // Run analysis
}

const exportResults = () => {
  // Export results
}

const startNewAnalysis = () => {
  analysisResult.value = null
  recommendations.value = []
  websiteUrl.value = ''
  error.value = ''
}

const clearError = () => {
  error.value = ''
}

// Lifecycle
onMounted(() => {
  // Any initialization logic
})
</script>

<style scoped>
.ai-analysis-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.analysis-header {
  text-align: center;
  margin-bottom: 3rem;
}

.page-title {
  font-size: 2.5rem;
  font-weight: 700;
  color: #1a202c;
  margin-bottom: 1rem;
}

.page-description {
  font-size: 1.1rem;
  color: #718096;
  max-width: 600px;
  margin: 0 auto;
}

.input-card, .loading-card, .error-card {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
}

.url-form {
  margin-top: 1rem;
}

.input-group {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.url-input {
  flex: 1;
  padding: 0.75rem 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.2s;
}

.url-input:focus {
  outline: none;
  border-color: #3182ce;
}

.analyze-btn, .generate-btn, .apply-btn {
  background: #3182ce;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
}

.analyze-btn:hover, .generate-btn:hover, .apply-btn:hover {
  background: #2c5aa0;
}

.analyze-btn:disabled, .generate-btn:disabled, .apply-btn:disabled {
  background: #a0aec0;
  cursor: not-allowed;
}

.loading-animation {
  display: flex;
  justify-content: center;
  margin-bottom: 1rem;
}

.pulse-circle {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: #3182ce;
  animation: pulse 2s infinite;
}

.pulse-circle.small {
  width: 30px;
  height: 30px;
}

@keyframes pulse {
  0% {
    transform: scale(0.95);
    box-shadow: 0 0 0 0 rgba(49, 130, 206, 0.7);
  }
  70% {
    transform: scale(1);
    box-shadow: 0 0 0 10px rgba(49, 130, 206, 0);
  }
  100% {
    transform: scale(0.95);
    box-shadow: 0 0 0 0 rgba(49, 130, 206, 0);
  }
}

.progress-steps {
  display: flex;
  justify-content: space-between;
  margin-top: 2rem;
}

.step {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  opacity: 0.5;
  transition: opacity 0.3s;
}

.step.active {
  opacity: 1;
}

.step.completed {
  opacity: 1;
  color: #38a169;
}

.step-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.step.active .step-icon {
  background: #3182ce;
  color: white;
}

.step.completed .step-icon {
  background: #38a169;
  color: white;
}

.card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin-bottom: 1.5rem;
}

.result-header, .recommendations-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.new-analysis-btn, .retry-btn {
  background: #718096;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.new-analysis-btn:hover, .retry-btn:hover {
  background: #4a5568;
}

.classification-content, .brand-voice-content {
  display: grid;
  gap: 1rem;
}

.classification-item, .voice-item, .recommendation-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0;
  border-bottom: 1px solid #e2e8f0;
}

.label {
  font-weight: 600;
  color: #4a5568;
}

.value {
  color: #1a202c;
}

.confidence {
  font-weight: 600;
  color: #38a169;
}

.key-messages {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.message-tag {
  background: #edf2f7;
  color: #4a5568;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.875rem;
}

.recommendation-card {
  background: #f7fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 1rem;
}

.recommendation-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.ad-copy {
  background: white;
  padding: 1rem;
  border-radius: 6px;
  border: 1px solid #e2e8f0;
  font-style: italic;
  margin-top: 0.5rem;
}

.no-recommendations, .generating-recommendations {
  text-align: center;
  padding: 2rem;
  color: #718096;
}

.error-card {
  background: #fed7d7;
  border: 1px solid #fc8181;
  color: #c53030;
}

.spinner {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid #ffffff;
  border-radius: 50%;
  border-top-color: transparent;
  animation: spin 1s ease-in-out infinite;
  margin-right: 0.5rem;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.loading-text {
  display: flex;
  align-items: center;
}

@media (max-width: 768px) {
  .ai-analysis-container {
    padding: 1rem;
  }
  
  .input-group {
    flex-direction: column;
  }
  
  .url-input {
    width: 100%;
  }
  
  .result-header, .recommendations-header {
    flex-direction: column;
    gap: 1rem;
    align-items: stretch;
  }
  
  .recommendation-header {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
  }
  
  .progress-steps {
    flex-direction: column;
    gap: 1rem;
  }
}
</style>


