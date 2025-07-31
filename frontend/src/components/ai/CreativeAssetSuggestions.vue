<template>
  <div class="creative-asset-suggestions">
    <!-- Header -->
    <div class="header-section">
      <h2 class="page-title">
        <i class="fas fa-palette"></i>
        Creative Asset Suggestions
      </h2>
      <p class="page-description">
        Get AI-powered recommendations for images, videos, and visual design to enhance your ad campaigns.
      </p>
    </div>

    <!-- Input Form -->
    <div class="input-section">
      <form @submit.prevent="generateSuggestions" class="suggestion-form">
        <div class="form-grid">
          <!-- Business Information -->
          <div class="form-group">
            <label for="businessName">Business Name</label>
            <input
              id="businessName"
              v-model="formData.businessInfo.name"
              type="text"
              placeholder="Enter your business name"
              required
            />
          </div>

          <div class="form-group">
            <label for="industry">Industry</label>
            <select id="industry" v-model="formData.businessInfo.industry" required>
              <option value="">Select Industry</option>
              <option value="technology">Technology</option>
              <option value="healthcare">Healthcare</option>
              <option value="finance">Finance</option>
              <option value="retail">Retail</option>
              <option value="education">Education</option>
              <option value="food-beverage">Food & Beverage</option>
              <option value="real-estate">Real Estate</option>
              <option value="automotive">Automotive</option>
              <option value="travel">Travel & Tourism</option>
              <option value="fitness">Fitness & Wellness</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div class="form-group">
            <label for="targetAudience">Target Audience</label>
            <input
              id="targetAudience"
              v-model="formData.businessInfo.targetAudience"
              type="text"
              placeholder="e.g., Young professionals, Parents, Small business owners"
              required
            />
          </div>

          <div class="form-group">
            <label for="valueProposition">Value Proposition</label>
            <textarea
              id="valueProposition"
              v-model="formData.businessInfo.valueProposition"
              placeholder="What makes your business unique?"
              rows="3"
              required
            ></textarea>
          </div>

          <!-- Product Information -->
          <div class="form-group">
            <label for="productName">Product/Service Name</label>
            <input
              id="productName"
              v-model="formData.productInfo.name"
              type="text"
              placeholder="Enter product or service name"
              required
            />
          </div>

          <div class="form-group">
            <label for="productBenefits">Key Benefits</label>
            <textarea
              id="productBenefits"
              v-model="benefitsText"
              placeholder="List key benefits (one per line)"
              rows="4"
              required
            ></textarea>
          </div>

          <!-- Campaign Settings -->
          <div class="form-group">
            <label for="platform">Platform</label>
            <select id="platform" v-model="formData.platform" required>
              <option value="">Select Platform</option>
              <option value="meta">Meta (Facebook/Instagram)</option>
              <option value="google">Google Ads</option>
              <option value="tiktok">TikTok</option>
              <option value="snapchat">Snapchat</option>
            </select>
          </div>

          <div class="form-group">
            <label for="campaignType">Campaign Type</label>
            <select id="campaignType" v-model="formData.campaignType" required>
              <option value="">Select Campaign Type</option>
              <option value="awareness">Brand Awareness</option>
              <option value="traffic">Website Traffic</option>
              <option value="engagement">Engagement</option>
              <option value="leads">Lead Generation</option>
              <option value="conversions">Conversions</option>
              <option value="sales">Sales</option>
            </select>
          </div>

          <!-- Brand Voice -->
          <div class="form-group full-width">
            <label>Brand Voice & Tone</label>
            <div class="checkbox-group">
              <label v-for="tone in availableTones" :key="tone" class="checkbox-label">
                <input
                  type="checkbox"
                  :value="tone"
                  v-model="formData.businessInfo.brandVoice.tone"
                />
                <span>{{ tone }}</span>
              </label>
            </div>
          </div>
        </div>

        <button type="submit" class="generate-btn" :disabled="isLoading">
          <i class="fas fa-magic" v-if="!isLoading"></i>
          <i class="fas fa-spinner fa-spin" v-else></i>
          {{ isLoading ? 'Generating Suggestions...' : 'Generate Creative Suggestions' }}
        </button>
      </form>
    </div>

    <!-- Results Section -->
    <div v-if="suggestions" class="results-section">
      <div class="results-header">
        <h3>Creative Asset Recommendations</h3>
        <div class="confidence-score">
          <span class="score-label">Confidence Score:</span>
          <div class="score-bar">
            <div 
              class="score-fill" 
              :style="{ width: suggestions.confidenceScore + '%' }"
            ></div>
          </div>
          <span class="score-value">{{ suggestions.confidenceScore }}%</span>
        </div>
      </div>

      <!-- Image Style Recommendations -->
      <div class="recommendation-card">
        <h4><i class="fas fa-image"></i> Image Style Recommendations</h4>
        <div class="recommendation-content">
          <div class="style-grid">
            <div class="style-item" v-for="style in suggestions.imageRecommendations.primaryStyles" :key="style">
              <span class="style-tag">{{ style }}</span>
            </div>
          </div>
          
          <div class="composition-guide">
            <h5>Composition Guidelines</h5>
            <div class="guide-item">
              <strong>Layout:</strong> {{ suggestions.imageRecommendations.composition.layout }}
            </div>
            <div class="guide-item">
              <strong>Focus Points:</strong> {{ suggestions.imageRecommendations.composition.focusPoints.join(', ') }}
            </div>
            <div class="guide-item">
              <strong>Visual Weight:</strong> {{ suggestions.imageRecommendations.composition.visualWeight }}
            </div>
          </div>

          <div class="stock-suggestions">
            <h5>Stock Photo Suggestions</h5>
            <div class="suggestion-tags">
              <span class="tag" v-for="keyword in suggestions.imageRecommendations.stockPhotoSuggestions.keywords" :key="keyword">
                {{ keyword }}
              </span>
            </div>
          </div>

          <div class="recommendations-list">
            <h5>Recommendations</h5>
            <ul>
              <li v-for="rec in suggestions.imageRecommendations.recommendations" :key="rec">
                {{ rec }}
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Video Concept Recommendations -->
      <div class="recommendation-card">
        <h4><i class="fas fa-video"></i> Video Concept Recommendations</h4>
        <div class="recommendation-content">
          <div class="script-templates">
            <h5>Script Templates</h5>
            <div v-for="(script, index) in suggestions.videoRecommendations.scriptTemplates" :key="index" class="script-item">
              <div class="script-section">
                <strong>Hook:</strong> {{ script.hook }}
              </div>
              <div class="script-section">
                <strong>Body:</strong> {{ script.body }}
              </div>
              <div class="script-section">
                <strong>CTA:</strong> {{ script.cta }}
              </div>
              <div class="script-section">
                <strong>Duration:</strong> {{ script.duration }}
              </div>
            </div>
          </div>

          <div class="storyboard-concepts">
            <h5>Storyboard Concepts</h5>
            <div class="storyboard-grid">
              <div v-for="(scene, index) in suggestions.videoRecommendations.storyboardConcepts" :key="index" class="scene-card">
                <div class="scene-title">{{ scene.scene }}</div>
                <div class="scene-detail"><strong>Visual:</strong> {{ scene.visual }}</div>
                <div class="scene-detail"><strong>Audio:</strong> {{ scene.audio }}</div>
                <div class="scene-detail"><strong>Duration:</strong> {{ scene.duration }}</div>
              </div>
            </div>
          </div>

          <div class="format-optimization">
            <h5>Format Optimization</h5>
            <div class="format-details">
              <span class="format-item">Aspect Ratio: {{ suggestions.videoRecommendations.formatOptimization.aspectRatio }}</span>
              <span class="format-item">Duration: {{ suggestions.videoRecommendations.formatOptimization.duration }}</span>
              <span class="format-item">Style: {{ suggestions.videoRecommendations.formatOptimization.style }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Visual Hierarchy Guidance -->
      <div class="recommendation-card">
        <h4><i class="fas fa-layer-group"></i> Visual Hierarchy Guidance</h4>
        <div class="recommendation-content">
          <div class="hierarchy-grid">
            <div class="hierarchy-section">
              <h5>Layout</h5>
              <div class="hierarchy-item">Structure: {{ suggestions.visualHierarchy.layout.structure }}</div>
              <div class="hierarchy-item">Grid: {{ suggestions.visualHierarchy.layout.gridSystem }}</div>
              <div class="hierarchy-item">Spacing: {{ suggestions.visualHierarchy.layout.spacing }}</div>
            </div>

            <div class="hierarchy-section">
              <h5>Typography</h5>
              <div class="hierarchy-item" v-for="item in suggestions.visualHierarchy.typography.hierarchy" :key="item">
                {{ item }}
              </div>
            </div>

            <div class="hierarchy-section">
              <h5>Visual Flow</h5>
              <div class="hierarchy-item">Pattern: {{ suggestions.visualHierarchy.visualFlow.readingPattern }}</div>
              <div class="hierarchy-item">Focus: {{ suggestions.visualHierarchy.visualFlow.focusAreas.join(', ') }}</div>
            </div>

            <div class="hierarchy-section">
              <h5>Accessibility</h5>
              <div class="hierarchy-item">Contrast: {{ suggestions.visualHierarchy.accessibility.contrast }}</div>
              <div class="hierarchy-item">Readability: {{ suggestions.visualHierarchy.accessibility.readability }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Platform Guidelines -->
      <div class="recommendation-card">
        <h4><i class="fas fa-cog"></i> Platform-Specific Guidelines</h4>
        <div class="recommendation-content">
          <div class="platform-specs">
            <div class="spec-section">
              <h5>Image Specifications</h5>
              <div class="spec-grid">
                <div class="spec-item">
                  <strong>Dimensions:</strong>
                  <ul>
                    <li v-for="dim in suggestions.platformGuidelines.imageSpecs.dimensions" :key="dim">
                      {{ dim }}
                    </li>
                  </ul>
                </div>
                <div class="spec-item">
                  <strong>Formats:</strong> {{ suggestions.platformGuidelines.imageSpecs.fileFormats.join(', ') }}
                </div>
                <div class="spec-item">
                  <strong>Max Size:</strong> {{ suggestions.platformGuidelines.imageSpecs.maxFileSize }}
                </div>
              </div>
            </div>

            <div class="spec-section">
              <h5>Video Specifications</h5>
              <div class="spec-grid">
                <div class="spec-item">
                  <strong>Dimensions:</strong>
                  <ul>
                    <li v-for="dim in suggestions.platformGuidelines.videoSpecs.dimensions" :key="dim">
                      {{ dim }}
                    </li>
                  </ul>
                </div>
                <div class="spec-item">
                  <strong>Duration:</strong> {{ suggestions.platformGuidelines.videoSpecs.duration }}
                </div>
                <div class="spec-item">
                  <strong>Formats:</strong> {{ suggestions.platformGuidelines.videoSpecs.fileFormats.join(', ') }}
                </div>
              </div>
            </div>

            <div class="spec-section">
              <h5>Best Practices</h5>
              <ul class="best-practices-list">
                <li v-for="practice in suggestions.platformGuidelines.bestPractices" :key="practice">
                  {{ practice }}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="action-buttons">
        <button @click="exportSuggestions" class="export-btn">
          <i class="fas fa-download"></i>
          Export Suggestions
        </button>
        <button @click="generateNewSuggestions" class="regenerate-btn">
          <i class="fas fa-redo"></i>
          Generate New Suggestions
        </button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading" class="loading-state">
      <div class="loading-spinner">
        <i class="fas fa-spinner fa-spin"></i>
      </div>
      <p>Analyzing your business and generating creative recommendations...</p>
    </div>

    <!-- Error State -->
    <div v-if="error" class="error-state">
      <div class="error-icon">
        <i class="fas fa-exclamation-triangle"></i>
      </div>
      <h3>Error Generating Suggestions</h3>
      <p>{{ error }}</p>
      <button @click="clearError" class="retry-btn">
        Try Again
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { aiService } from '@/services/aiService'
import { useNotifications } from '@/composables/useNotifications'

interface CreativeAssetSuggestions {
  imageRecommendations: {
    primaryStyles: string[]
    colorPalette: string[]
    composition: {
      layout: string
      focusPoints: string[]
      visualWeight: string
    }
    stockPhotoSuggestions: {
      keywords: string[]
      styles: string[]
      moods: string[]
    }
    recommendations: string[]
  }
  videoRecommendations: {
    scriptTemplates: Array<{
      hook: string
      body: string
      cta: string
      duration: string
    }>
    storyboardConcepts: Array<{
      scene: string
      visual: string
      audio: string
      duration: string
    }>
    formatOptimization: {
      aspectRatio: string
      duration: string
      style: string
    }
    recommendations: string[]
  }
  visualHierarchy: {
    layout: {
      structure: string
      gridSystem: string
      spacing: string
    }
    typography: {
      hierarchy: string[]
      fontSuggestions: string[]
      sizing: string
    }
    visualFlow: {
      readingPattern: string
      focusAreas: string[]
      calloutElements: string[]
    }
    accessibility: {
      contrast: string
      readability: string
      guidelines: string[]
    }
    recommendations: string[]
  }
  platformGuidelines: {
    platform: string
    imageSpecs: {
      dimensions: string[]
      fileFormats: string[]
      maxFileSize: string
    }
    videoSpecs: {
      dimensions: string[]
      duration: string
      fileFormats: string[]
      maxFileSize: string
    }
    designGuidelines: {
      textOverlay: string
      brandingPlacement: string
      visualStyle: string[]
    }
    bestPractices: string[]
  }
  confidenceScore: number
}

const { showNotification } = useNotifications()

const isLoading = ref(false)
const error = ref('')
const suggestions = ref<CreativeAssetSuggestions | null>(null)

const formData = ref({
  businessInfo: {
    name: '',
    industry: '',
    targetAudience: '',
    valueProposition: '',
    brandVoice: {
      tone: [] as string[]
    }
  },
  productInfo: {
    name: '',
    benefits: [] as string[]
  },
  platform: '',
  campaignType: ''
})

const benefitsText = ref('')
const availableTones = [
  'Professional', 'Friendly', 'Authoritative', 'Casual', 'Enthusiastic',
  'Trustworthy', 'Innovative', 'Caring', 'Bold', 'Sophisticated'
]

const generateSuggestions = async () => {
  if (!validateForm()) return

  isLoading.value = true
  error.value = ''
  
  try {
    // Parse benefits from textarea
    formData.value.productInfo.benefits = benefitsText.value
      .split('\n')
      .map(benefit => benefit.trim())
      .filter(benefit => benefit.length > 0)

    const response = await aiService.generateCreativeAssetSuggestions(formData.value)
    suggestions.value = response
    
    showNotification('Creative asset suggestions generated successfully!', 'success')
  } catch (err: any) {
    error.value = err.message || 'Failed to generate creative suggestions'
    showNotification('Failed to generate suggestions', 'error')
  } finally {
    isLoading.value = false
  }
}

const validateForm = (): boolean => {
  if (!formData.value.businessInfo.name.trim()) {
    showNotification('Please enter your business name', 'warning')
    return false
  }
  if (!formData.value.businessInfo.industry) {
    showNotification('Please select your industry', 'warning')
    return false
  }
  if (!formData.value.platform) {
    showNotification('Please select a platform', 'warning')
    return false
  }
  if (!formData.value.campaignType) {
    showNotification('Please select a campaign type', 'warning')
    return false
  }
  return true
}

const exportSuggestions = () => {
  if (!suggestions.value) return
  
  const dataStr = JSON.stringify(suggestions.value, null, 2)
  const dataBlob = new Blob([dataStr], { type: 'application/json' })
  const url = URL.createObjectURL(dataBlob)
  const link = document.createElement('a')
  link.href = url
  link.download = `creative-suggestions-${Date.now()}.json`
  link.click()
  URL.revokeObjectURL(url)
  
  showNotification('Suggestions exported successfully!', 'success')
}

const generateNewSuggestions = () => {
  suggestions.value = null
  generateSuggestions()
}

const clearError = () => {
  error.value = ''
}

onMounted(() => {
  // Initialize with sample data for demo
  formData.value.businessInfo.name = 'TechStart Solutions'
  formData.value.businessInfo.industry = 'technology'
  formData.value.businessInfo.targetAudience = 'Small business owners and entrepreneurs'
  formData.value.businessInfo.valueProposition = 'Affordable, easy-to-use business automation tools'
  formData.value.businessInfo.brandVoice.tone = ['Professional', 'Trustworthy', 'Innovative']
  formData.value.productInfo.name = 'Business Automation Suite'
  benefitsText.value = 'Save time with automated workflows\nReduce manual errors\nIncrease productivity\nAffordable pricing'
  formData.value.platform = 'meta'
  formData.value.campaignType = 'leads'
})
</script>

<style scoped>
.creative-asset-suggestions {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
  font-family: 'Inter', sans-serif;
}

.header-section {
  text-align: center;
  margin-bottom: 3rem;
}

.page-title {
  font-size: 2.5rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
}

.page-title i {
  color: #8b5cf6;
}

.page-description {
  font-size: 1.1rem;
  color: #6b7280;
  max-width: 600px;
  margin: 0 auto;
  line-height: 1.6;
}

.input-section {
  background: white;
  border-radius: 1rem;
  padding: 2rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group.full-width {
  grid-column: 1 / -1;
}

.form-group label {
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.5rem;
}

.form-group input,
.form-group select,
.form-group textarea {
  padding: 0.75rem;
  border: 2px solid #e5e7eb;
  border-radius: 0.5rem;
  font-size: 1rem;
  transition: border-color 0.2s;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #8b5cf6;
  box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
}

.checkbox-group {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
  margin-top: 0.5rem;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 0.5rem;
  transition: background-color 0.2s;
}

.checkbox-label:hover {
  background-color: #f3f4f6;
}

.checkbox-label input[type="checkbox"] {
  margin: 0;
  width: auto;
}

.generate-btn {
  width: 100%;
  padding: 1rem 2rem;
  background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
  color: white;
  border: none;
  border-radius: 0.75rem;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.generate-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px rgba(139, 92, 246, 0.3);
}

.generate-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.results-section {
  margin-top: 2rem;
}

.results-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: white;
  border-radius: 1rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.results-header h3 {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1f2937;
  margin: 0;
}

.confidence-score {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.score-label {
  font-weight: 600;
  color: #6b7280;
}

.score-bar {
  width: 100px;
  height: 8px;
  background-color: #e5e7eb;
  border-radius: 4px;
  overflow: hidden;
}

.score-fill {
  height: 100%;
  background: linear-gradient(90deg, #ef4444 0%, #f59e0b 50%, #10b981 100%);
  transition: width 0.3s ease;
}

.score-value {
  font-weight: 700;
  color: #1f2937;
}

.recommendation-card {
  background: white;
  border-radius: 1rem;
  padding: 2rem;
  margin-bottom: 1.5rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.recommendation-card h4 {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.recommendation-card h4 i {
  color: #8b5cf6;
}

.recommendation-content h5 {
  font-size: 1rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 1rem;
  margin-top: 1.5rem;
}

.style-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.style-tag {
  display: inline-block;
  padding: 0.5rem 1rem;
  background: #f3f4f6;
  border-radius: 0.5rem;
  font-weight: 500;
  text-align: center;
}

.composition-guide,
.stock-suggestions,
.recommendations-list {
  margin-bottom: 1.5rem;
}

.guide-item {
  padding: 0.5rem 0;
  border-bottom: 1px solid #e5e7eb;
}

.guide-item:last-child {
  border-bottom: none;
}

.suggestion-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.tag {
  padding: 0.25rem 0.75rem;
  background: #ddd6fe;
  color: #7c3aed;
  border-radius: 1rem;
  font-size: 0.875rem;
  font-weight: 500;
}

.recommendations-list ul {
  list-style: none;
  padding: 0;
}

.recommendations-list li {
  padding: 0.5rem 0;
  padding-left: 1.5rem;
  position: relative;
}

.recommendations-list li::before {
  content: '✓';
  position: absolute;
  left: 0;
  color: #10b981;
  font-weight: bold;
}

.script-templates {
  margin-bottom: 2rem;
}

.script-item {
  background: #f9fafb;
  border-radius: 0.5rem;
  padding: 1rem;
  margin-bottom: 1rem;
}

.script-section {
  margin-bottom: 0.5rem;
}

.script-section:last-child {
  margin-bottom: 0;
}

.storyboard-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.scene-card {
  background: #f9fafb;
  border-radius: 0.5rem;
  padding: 1rem;
}

.scene-title {
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.5rem;
}

.scene-detail {
  font-size: 0.875rem;
  color: #6b7280;
  margin-bottom: 0.25rem;
}

.format-details {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.format-item {
  padding: 0.5rem 1rem;
  background: #f3f4f6;
  border-radius: 0.5rem;
  font-weight: 500;
}

.hierarchy-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
}

.hierarchy-section {
  background: #f9fafb;
  border-radius: 0.5rem;
  padding: 1rem;
}

.hierarchy-item {
  padding: 0.25rem 0;
  font-size: 0.875rem;
  color: #6b7280;
}

.platform-specs {
  display: grid;
  gap: 2rem;
}

.spec-section {
  background: #f9fafb;
  border-radius: 0.5rem;
  padding: 1.5rem;
}

.spec-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-top: 1rem;
}

.spec-item {
  background: white;
  border-radius: 0.5rem;
  padding: 1rem;
}

.spec-item ul {
  margin: 0.5rem 0 0 0;
  padding-left: 1rem;
}

.best-practices-list {
  list-style: none;
  padding: 0;
  margin-top: 1rem;
}

.best-practices-list li {
  padding: 0.5rem 0;
  padding-left: 1.5rem;
  position: relative;
}

.best-practices-list li::before {
  content: '→';
  position: absolute;
  left: 0;
  color: #8b5cf6;
  font-weight: bold;
}

.action-buttons {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-top: 2rem;
}

.export-btn,
.regenerate-btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.export-btn {
  background: #10b981;
  color: white;
}

.export-btn:hover {
  background: #059669;
  transform: translateY(-1px);
}

.regenerate-btn {
  background: #6b7280;
  color: white;
}

.regenerate-btn:hover {
  background: #4b5563;
  transform: translateY(-1px);
}

.loading-state,
.error-state {
  text-align: center;
  padding: 3rem;
  background: white;
  border-radius: 1rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.loading-spinner i {
  font-size: 3rem;
  color: #8b5cf6;
  margin-bottom: 1rem;
}

.error-icon i {
  font-size: 3rem;
  color: #ef4444;
  margin-bottom: 1rem;
}

.error-state h3 {
  color: #1f2937;
  margin-bottom: 1rem;
}

.error-state p {
  color: #6b7280;
  margin-bottom: 2rem;
}

.retry-btn {
  padding: 0.75rem 1.5rem;
  background: #8b5cf6;
  color: white;
  border: none;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.retry-btn:hover {
  background: #7c3aed;
  transform: translateY(-1px);
}

@media (max-width: 768px) {
  .creative-asset-suggestions {
    padding: 1rem;
  }
  
  .form-grid {
    grid-template-columns: 1fr;
  }
  
  .results-header {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .hierarchy-grid,
  .storyboard-grid,
  .style-grid {
    grid-template-columns: 1fr;
  }
}
</style>


