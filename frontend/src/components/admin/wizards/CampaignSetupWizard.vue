<template>
  <div class="campaign-setup-wizard">
    <div class="wizard-overlay" @click="closeWizard"></div>
    <div class="wizard-container">
      <div class="wizard-header">
        <div class="header-content">
          <h2 class="wizard-title">
            <i class="fas fa-bullhorn"></i>
            Campaign Setup Wizard
          </h2>
          <p class="wizard-subtitle">Create and configure a new advertising campaign</p>
        </div>
        <button @click="closeWizard" class="close-btn">
          <i class="fas fa-times"></i>
        </button>
      </div>

      <div class="wizard-progress">
        <div class="progress-steps">
          <div 
            v-for="(step, index) in steps" 
            :key="step.id" 
            class="progress-step"
            :class="{
              'active': currentStep === index + 1,
              'completed': currentStep > index + 1,
              'disabled': currentStep < index + 1
            }"
          >
            <div class="step-indicator">
              <i v-if="currentStep > index + 1" class="fas fa-check"></i>
              <span v-else>{{ index + 1 }}</span>
            </div>
            <div class="step-info">
              <div class="step-title">{{ step.title }}</div>
              <div class="step-description">{{ step.description }}</div>
            </div>
          </div>
        </div>
        <div class="progress-bar">
          <div 
            class="progress-fill" 
            :style="{ width: `${(currentStep / steps.length) * 100}%` }"
          ></div>
        </div>
      </div>

      <div class="wizard-content">
        <!-- Step 1: Campaign Basics -->
        <div v-if="currentStep === 1" class="wizard-step">
          <div class="step-header">
            <h3 class="step-title">
              <i class="fas fa-info-circle"></i>
              Campaign Basics
            </h3>
            <p class="step-description">Set up basic campaign information and objectives</p>
          </div>
          <div class="step-content">
            <div class="form-grid">
              <div class="form-group full-width">
                <label class="form-label required">Campaign Name</label>
                <input 
                  v-model="campaignData.name" 
                  type="text" 
                  class="form-input"
                  placeholder="Enter campaign name"
                  :class="{ 'error': errors.name }"
                >
                <span v-if="errors.name" class="error-message">{{ errors.name }}</span>
              </div>
              <div class="form-group">
                <label class="form-label required">Campaign Type</label>
                <select v-model="campaignData.type" class="form-select" :class="{ 'error': errors.type }">
                  <option value="">Select campaign type</option>
                  <option value="awareness">Brand Awareness</option>
                  <option value="traffic">Traffic</option>
                  <option value="engagement">Engagement</option>
                  <option value="leads">Lead Generation</option>
                  <option value="conversions">Conversions</option>
                  <option value="sales">Sales</option>
                </select>
                <span v-if="errors.type" class="error-message">{{ errors.type }}</span>
              </div>
              <div class="form-group">
                <label class="form-label required">Platform</label>
                <select v-model="campaignData.platform" class="form-select" :class="{ 'error': errors.platform }">
                  <option value="">Select platform</option>
                  <option value="facebook">Facebook</option>
                  <option value="instagram">Instagram</option>
                  <option value="google">Google Ads</option>
                  <option value="tiktok">TikTok</option>
                  <option value="snapchat">Snapchat</option>
                  <option value="linkedin">LinkedIn</option>
                </select>
                <span v-if="errors.platform" class="error-message">{{ errors.platform }}</span>
              </div>
              <div class="form-group">
                <label class="form-label">Client/Brand</label>
                <select v-model="campaignData.clientId" class="form-select">
                  <option value="">Select client</option>
                  <option v-for="client in clients" :key="client.id" :value="client.id">
                    {{ client.name }}
                  </option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Campaign Manager</label>
                <select v-model="campaignData.managerId" class="form-select">
                  <option value="">Select manager</option>
                  <option v-for="manager in managers" :key="manager.id" :value="manager.id">
                    {{ manager.name }}
                  </option>
                </select>
              </div>
              <div class="form-group full-width">
                <label class="form-label">Description</label>
                <textarea 
                  v-model="campaignData.description" 
                  class="form-textarea"
                  rows="3"
                  placeholder="Describe the campaign objectives and strategy"
                ></textarea>
              </div>
            </div>

            <div class="objective-selection">
              <h4 class="section-title">Campaign Objective</h4>
              <div class="objective-cards">
                <div 
                  v-for="objective in objectives" 
                  :key="objective.id" 
                  class="objective-card"
                  :class="{ 'selected': campaignData.objective === objective.id }"
                  @click="selectObjective(objective.id)"
                >
                  <div class="objective-icon">
                    <i :class="objective.icon"></i>
                  </div>
                  <div class="objective-info">
                    <div class="objective-name">{{ objective.name }}</div>
                    <div class="objective-description">{{ objective.description }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 2: Budget & Schedule -->
        <div v-if="currentStep === 2" class="wizard-step">
          <div class="step-header">
            <h3 class="step-title">
              <i class="fas fa-calendar-dollar"></i>
              Budget & Schedule
            </h3>
            <p class="step-description">Configure campaign budget and scheduling</p>
          </div>
          <div class="step-content">
            <div class="budget-section">
              <h4 class="section-title">Budget Configuration</h4>
              <div class="form-grid">
                <div class="form-group">
                  <label class="form-label required">Budget Type</label>
                  <select v-model="campaignData.budget.type" class="form-select" :class="{ 'error': errors.budgetType }">
                    <option value="">Select budget type</option>
                    <option value="daily">Daily Budget</option>
                    <option value="lifetime">Lifetime Budget</option>
                  </select>
                  <span v-if="errors.budgetType" class="error-message">{{ errors.budgetType }}</span>
                </div>
                <div class="form-group">
                  <label class="form-label required">Budget Amount ($)</label>
                  <input 
                    v-model.number="campaignData.budget.amount" 
                    type="number" 
                    class="form-input"
                    placeholder="Enter budget amount"
                    min="1"
                    :class="{ 'error': errors.budgetAmount }"
                  >
                  <span v-if="errors.budgetAmount" class="error-message">{{ errors.budgetAmount }}</span>
                </div>
                <div class="form-group">
                  <label class="form-label">Bid Strategy</label>
                  <select v-model="campaignData.budget.bidStrategy" class="form-select">
                    <option value="automatic">Automatic Bidding</option>
                    <option value="manual_cpc">Manual CPC</option>
                    <option value="manual_cpm">Manual CPM</option>
                    <option value="target_cpa">Target CPA</option>
                    <option value="target_roas">Target ROAS</option>
                  </select>
                </div>
                <div class="form-group" v-if="campaignData.budget.bidStrategy.startsWith('manual')">
                  <label class="form-label">Bid Amount ($)</label>
                  <input 
                    v-model.number="campaignData.budget.bidAmount" 
                    type="number" 
                    class="form-input"
                    placeholder="Enter bid amount"
                    step="0.01"
                    min="0.01"
                  >
                </div>
              </div>
            </div>

            <div class="schedule-section">
              <h4 class="section-title">Campaign Schedule</h4>
              <div class="form-grid">
                <div class="form-group">
                  <label class="form-label required">Start Date</label>
                  <input 
                    v-model="campaignData.schedule.startDate" 
                    type="datetime-local" 
                    class="form-input"
                    :class="{ 'error': errors.startDate }"
                  >
                  <span v-if="errors.startDate" class="error-message">{{ errors.startDate }}</span>
                </div>
                <div class="form-group">
                  <label class="form-label">End Date</label>
                  <input 
                    v-model="campaignData.schedule.endDate" 
                    type="datetime-local" 
                    class="form-input"
                  >
                  <small class="form-hint">Leave empty for continuous campaign</small>
                </div>
                <div class="form-group">
                  <label class="form-label">Time Zone</label>
                  <select v-model="campaignData.schedule.timezone" class="form-select">
                    <option value="UTC">UTC</option>
                    <option value="America/New_York">Eastern Time</option>
                    <option value="America/Chicago">Central Time</option>
                    <option value="America/Denver">Mountain Time</option>
                    <option value="America/Los_Angeles">Pacific Time</option>
                    <option value="Europe/London">London</option>
                    <option value="Europe/Paris">Paris</option>
                    <option value="Asia/Tokyo">Tokyo</option>
                  </select>
                </div>
              </div>

              <div class="schedule-options">
                <label class="schedule-toggle">
                  <input 
                    type="checkbox" 
                    v-model="campaignData.schedule.useAdScheduling"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                  <div class="toggle-info">
                    <div class="toggle-name">Use Ad Scheduling</div>
                    <div class="toggle-description">Run ads only during specific hours and days</div>
                  </div>
                </label>
              </div>

              <div v-if="campaignData.schedule.useAdScheduling" class="ad-schedule">
                <h5 class="subsection-title">Ad Schedule</h5>
                <div class="schedule-grid">
                  <div 
                    v-for="day in daysOfWeek" 
                    :key="day.id" 
                    class="day-schedule"
                  >
                    <label class="day-toggle">
                      <input 
                        type="checkbox" 
                        :value="day.id"
                        v-model="campaignData.schedule.activeDays"
                        class="checkbox-input"
                      >
                      <span class="checkbox-custom"></span>
                      <span class="day-name">{{ day.name }}</span>
                    </label>
                    <div v-if="campaignData.schedule.activeDays.includes(day.id)" class="time-range">
                      <input 
                        v-model="campaignData.schedule.timeRanges[day.id].start" 
                        type="time" 
                        class="time-input"
                      >
                      <span class="time-separator">to</span>
                      <input 
                        v-model="campaignData.schedule.timeRanges[day.id].end" 
                        type="time" 
                        class="time-input"
                      >
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 3: Targeting -->
        <div v-if="currentStep === 3" class="wizard-step">
          <div class="step-header">
            <h3 class="step-title">
              <i class="fas fa-crosshairs"></i>
              Audience Targeting
            </h3>
            <p class="step-description">Define your target audience and demographics</p>
          </div>
          <div class="step-content">
            <div class="targeting-section">
              <h4 class="section-title">Demographics</h4>
              <div class="form-grid">
                <div class="form-group">
                  <label class="form-label">Age Range</label>
                  <div class="age-range">
                    <input 
                      v-model.number="campaignData.targeting.demographics.ageMin" 
                      type="number" 
                      class="age-input"
                      placeholder="Min"
                      min="13"
                      max="65"
                    >
                    <span class="age-separator">to</span>
                    <input 
                      v-model.number="campaignData.targeting.demographics.ageMax" 
                      type="number" 
                      class="age-input"
                      placeholder="Max"
                      min="18"
                      max="65"
                    >
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label">Gender</label>
                  <div class="gender-options">
                    <label class="gender-option">
                      <input 
                        type="checkbox" 
                        value="male"
                        v-model="campaignData.targeting.demographics.gender"
                        class="checkbox-input"
                      >
                      <span class="checkbox-custom"></span>
                      <span>Male</span>
                    </label>
                    <label class="gender-option">
                      <input 
                        type="checkbox" 
                        value="female"
                        v-model="campaignData.targeting.demographics.gender"
                        class="checkbox-input"
                      >
                      <span class="checkbox-custom"></span>
                      <span>Female</span>
                    </label>
                    <label class="gender-option">
                      <input 
                        type="checkbox" 
                        value="all"
                        v-model="campaignData.targeting.demographics.gender"
                        class="checkbox-input"
                      >
                      <span class="checkbox-custom"></span>
                      <span>All</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div class="location-section">
              <h4 class="section-title">Location Targeting</h4>
              <div class="form-grid">
                <div class="form-group">
                  <label class="form-label">Target Type</label>
                  <select v-model="campaignData.targeting.location.type" class="form-select">
                    <option value="countries">Countries</option>
                    <option value="regions">Regions/States</option>
                    <option value="cities">Cities</option>
                    <option value="radius">Radius Around Location</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Locations</label>
                  <div class="location-input">
                    <input 
                      v-model="locationSearch" 
                      type="text" 
                      class="form-input"
                      placeholder="Search and add locations"
                      @keyup.enter="addLocation"
                    >
                    <button @click="addLocation" class="add-btn">
                      <i class="fas fa-plus"></i>
                    </button>
                  </div>
                  <div v-if="campaignData.targeting.location.locations.length > 0" class="location-tags">
                    <span 
                      v-for="(location, index) in campaignData.targeting.location.locations" 
                      :key="index" 
                      class="location-tag"
                    >
                      {{ location }}
                      <button @click="removeLocation(index)" class="remove-tag">
                        <i class="fas fa-times"></i>
                      </button>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div class="interests-section">
              <h4 class="section-title">Interests & Behaviors</h4>
              <div class="interests-grid">
                <div 
                  v-for="category in interestCategories" 
                  :key="category.id" 
                  class="interest-category"
                >
                  <h5 class="category-title">{{ category.name }}</h5>
                  <div class="interest-items">
                    <label 
                      v-for="interest in category.interests" 
                      :key="interest.id" 
                      class="interest-item"
                    >
                      <input 
                        type="checkbox" 
                        :value="interest.id"
                        v-model="campaignData.targeting.interests"
                        class="checkbox-input"
                      >
                      <span class="checkbox-custom"></span>
                      <span class="interest-name">{{ interest.name }}</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div class="custom-audiences">
              <h4 class="section-title">Custom Audiences</h4>
              <div class="audience-options">
                <label class="audience-toggle">
                  <input 
                    type="checkbox" 
                    v-model="campaignData.targeting.useCustomAudiences"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                  <div class="toggle-info">
                    <div class="toggle-name">Use Custom Audiences</div>
                    <div class="toggle-description">Target specific customer lists or website visitors</div>
                  </div>
                </label>
              </div>
              <div v-if="campaignData.targeting.useCustomAudiences" class="custom-audience-list">
                <div class="audience-selection">
                  <select v-model="selectedCustomAudience" class="form-select">
                    <option value="">Select custom audience</option>
                    <option v-for="audience in customAudiences" :key="audience.id" :value="audience.id">
                      {{ audience.name }} ({{ audience.size }} people)
                    </option>
                  </select>
                  <button @click="addCustomAudience" class="add-btn" :disabled="!selectedCustomAudience">
                    <i class="fas fa-plus"></i>
                    Add
                  </button>
                </div>
                <div v-if="campaignData.targeting.customAudiences.length > 0" class="selected-audiences">
                  <div 
                    v-for="audienceId in campaignData.targeting.customAudiences" 
                    :key="audienceId" 
                    class="audience-item"
                  >
                    <div class="audience-info">
                      <span class="audience-name">{{ getAudienceName(audienceId) }}</span>
                      <span class="audience-size">{{ getAudienceSize(audienceId) }} people</span>
                    </div>
                    <button @click="removeCustomAudience(audienceId)" class="remove-btn">
                      <i class="fas fa-times"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 4: Ad Creative -->
        <div v-if="currentStep === 4" class="wizard-step">
          <div class="step-header">
            <h3 class="step-title">
              <i class="fas fa-palette"></i>
              Ad Creative
            </h3>
            <p class="step-description">Design your ad creative and messaging</p>
          </div>
          <div class="step-content">
            <div class="creative-type">
              <h4 class="section-title">Creative Type</h4>
              <div class="creative-options">
                <div 
                  v-for="type in creativeTypes" 
                  :key="type.id" 
                  class="creative-option"
                  :class="{ 'selected': campaignData.creative.type === type.id }"
                  @click="selectCreativeType(type.id)"
                >
                  <div class="option-icon">
                    <i :class="type.icon"></i>
                  </div>
                  <div class="option-info">
                    <div class="option-name">{{ type.name }}</div>
                    <div class="option-description">{{ type.description }}</div>
                  </div>
                </div>
              </div>
            </div>

            <div class="ad-copy">
              <h4 class="section-title">Ad Copy</h4>
              <div class="form-grid">
                <div class="form-group full-width">
                  <label class="form-label required">Headline</label>
                  <input 
                    v-model="campaignData.creative.headline" 
                    type="text" 
                    class="form-input"
                    placeholder="Enter compelling headline"
                    :class="{ 'error': errors.headline }"
                    maxlength="100"
                  >
                  <div class="char-count">{{ campaignData.creative.headline.length }}/100</div>
                  <span v-if="errors.headline" class="error-message">{{ errors.headline }}</span>
                </div>
                <div class="form-group full-width">
                  <label class="form-label">Description</label>
                  <textarea 
                    v-model="campaignData.creative.description" 
                    class="form-textarea"
                    rows="3"
                    placeholder="Enter ad description"
                    maxlength="300"
                  ></textarea>
                  <div class="char-count">{{ campaignData.creative.description.length }}/300</div>
                </div>
                <div class="form-group">
                  <label class="form-label">Call to Action</label>
                  <select v-model="campaignData.creative.callToAction" class="form-select">
                    <option value="">Select CTA</option>
                    <option value="learn_more">Learn More</option>
                    <option value="shop_now">Shop Now</option>
                    <option value="sign_up">Sign Up</option>
                    <option value="download">Download</option>
                    <option value="get_quote">Get Quote</option>
                    <option value="contact_us">Contact Us</option>
                    <option value="book_now">Book Now</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Landing Page URL</label>
                  <input 
                    v-model="campaignData.creative.landingUrl" 
                    type="url" 
                    class="form-input"
                    placeholder="https://example.com"
                  >
                </div>
              </div>
            </div>

            <div class="media-upload">
              <h4 class="section-title">Media Assets</h4>
              <div class="upload-area">
                <div class="upload-zone" @click="triggerFileUpload" @dragover.prevent @drop.prevent="handleFileDrop">
                  <div class="upload-content">
                    <i class="fas fa-cloud-upload-alt upload-icon"></i>
                    <p class="upload-text">Click to upload or drag and drop</p>
                    <p class="upload-hint">Images, videos up to 10MB</p>
                  </div>
                  <input 
                    ref="fileInput" 
                    type="file" 
                    multiple 
                    accept="image/*,video/*"
                    @change="handleFileSelect"
                    class="file-input"
                  >
                </div>
                <div v-if="campaignData.creative.mediaFiles.length > 0" class="media-preview">
                  <div 
                    v-for="(file, index) in campaignData.creative.mediaFiles" 
                    :key="index" 
                    class="media-item"
                  >
                    <div class="media-thumbnail">
                      <img v-if="file.type.startsWith('image')" :src="file.preview" alt="Preview">
                      <div v-else class="video-placeholder">
                        <i class="fas fa-video"></i>
                      </div>
                    </div>
                    <div class="media-info">
                      <div class="media-name">{{ file.name }}</div>
                      <div class="media-size">{{ formatFileSize(file.size) }}</div>
                    </div>
                    <button @click="removeMediaFile(index)" class="remove-media">
                      <i class="fas fa-times"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div class="creative-preview">
              <h4 class="section-title">Preview</h4>
              <div class="preview-container">
                <div class="ad-preview">
                  <div class="preview-header">
                    <div class="brand-info">
                      <div class="brand-avatar">{{ getClientInitials() }}</div>
                      <div class="brand-details">
                        <div class="brand-name">{{ getClientName() }}</div>
                        <div class="sponsored-label">Sponsored</div>
                      </div>
                    </div>
                  </div>
                  <div class="preview-media">
                    <div v-if="campaignData.creative.mediaFiles.length > 0" class="media-display">
                      <img 
                        v-if="campaignData.creative.mediaFiles[0].type.startsWith('image')" 
                        :src="campaignData.creative.mediaFiles[0].preview" 
                        alt="Ad media"
                      >
                      <div v-else class="video-display">
                        <i class="fas fa-play-circle"></i>
                      </div>
                    </div>
                    <div v-else class="placeholder-media">
                      <i class="fas fa-image"></i>
                      <span>No media uploaded</span>
                    </div>
                  </div>
                  <div class="preview-content">
                    <div class="ad-headline">{{ campaignData.creative.headline || 'Your headline here' }}</div>
                    <div class="ad-description">{{ campaignData.creative.description || 'Your description here' }}</div>
                    <div v-if="campaignData.creative.callToAction" class="cta-button">
                      {{ formatCTA(campaignData.creative.callToAction) }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 5: Review & Launch -->
        <div v-if="currentStep === 5" class="wizard-step">
          <div class="step-header">
            <h3 class="step-title">
              <i class="fas fa-rocket"></i>
              Review & Launch
            </h3>
            <p class="step-description">Review all settings before launching your campaign</p>
          </div>
          <div class="step-content">
            <div class="review-sections">
              <div class="review-section">
                <h4 class="review-title">
                  <i class="fas fa-info-circle"></i>
                  Campaign Basics
                </h4>
                <div class="review-content">
                  <div class="review-item">
                    <span class="review-label">Name:</span>
                    <span class="review-value">{{ campaignData.name }}</span>
                  </div>
                  <div class="review-item">
                    <span class="review-label">Type:</span>
                    <span class="review-value">{{ formatCampaignType(campaignData.type) }}</span>
                  </div>
                  <div class="review-item">
                    <span class="review-label">Platform:</span>
                    <span class="review-value platform" :class="campaignData.platform">
                      {{ formatPlatform(campaignData.platform) }}
                    </span>
                  </div>
                  <div class="review-item">
                    <span class="review-label">Objective:</span>
                    <span class="review-value">{{ getObjectiveName(campaignData.objective) }}</span>
                  </div>
                </div>
              </div>

              <div class="review-section">
                <h4 class="review-title">
                  <i class="fas fa-calendar-dollar"></i>
                  Budget & Schedule
                </h4>
                <div class="review-content">
                  <div class="review-item">
                    <span class="review-label">Budget:</span>
                    <span class="review-value budget">
                      ${{ campaignData.budget.amount }} {{ campaignData.budget.type }}
                    </span>
                  </div>
                  <div class="review-item">
                    <span class="review-label">Bid Strategy:</span>
                    <span class="review-value">{{ formatBidStrategy(campaignData.budget.bidStrategy) }}</span>
                  </div>
                  <div class="review-item">
                    <span class="review-label">Start Date:</span>
                    <span class="review-value">{{ formatDateTime(campaignData.schedule.startDate) }}</span>
                  </div>
                  <div class="review-item" v-if="campaignData.schedule.endDate">
                    <span class="review-label">End Date:</span>
                    <span class="review-value">{{ formatDateTime(campaignData.schedule.endDate) }}</span>
                  </div>
                </div>
              </div>

              <div class="review-section">
                <h4 class="review-title">
                  <i class="fas fa-crosshairs"></i>
                  Targeting
                </h4>
                <div class="review-content">
                  <div class="review-item">
                    <span class="review-label">Age Range:</span>
                    <span class="review-value">
                      {{ campaignData.targeting.demographics.ageMin }}-{{ campaignData.targeting.demographics.ageMax }} years
                    </span>
                  </div>
                  <div class="review-item">
                    <span class="review-label">Gender:</span>
                    <span class="review-value">{{ campaignData.targeting.demographics.gender.join(', ') }}</span>
                  </div>
                  <div class="review-item">
                    <span class="review-label">Locations:</span>
                    <div class="review-tags">
                      <span 
                        v-for="location in campaignData.targeting.location.locations" 
                        :key="location" 
                        class="review-tag"
                      >
                        {{ location }}
                      </span>
                    </div>
                  </div>
                  <div class="review-item" v-if="campaignData.targeting.interests.length > 0">
                    <span class="review-label">Interests:</span>
                    <div class="review-tags">
                      <span 
                        v-for="interestId in campaignData.targeting.interests.slice(0, 5)" 
                        :key="interestId" 
                        class="review-tag"
                      >
                        {{ getInterestName(interestId) }}
                      </span>
                      <span v-if="campaignData.targeting.interests.length > 5" class="review-tag more">
                        +{{ campaignData.targeting.interests.length - 5 }} more
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div class="review-section">
                <h4 class="review-title">
                  <i class="fas fa-palette"></i>
                  Creative
                </h4>
                <div class="review-content">
                  <div class="review-item">
                    <span class="review-label">Type:</span>
                    <span class="review-value">{{ getCreativeTypeName(campaignData.creative.type) }}</span>
                  </div>
                  <div class="review-item">
                    <span class="review-label">Headline:</span>
                    <span class="review-value">{{ campaignData.creative.headline }}</span>
                  </div>
                  <div class="review-item" v-if="campaignData.creative.description">
                    <span class="review-label">Description:</span>
                    <span class="review-value">{{ campaignData.creative.description }}</span>
                  </div>
                  <div class="review-item">
                    <span class="review-label">Media Files:</span>
                    <span class="review-value">{{ campaignData.creative.mediaFiles.length }} file(s)</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="launch-options">
              <h4 class="section-title">Launch Options</h4>
              <div class="options-grid">
                <label class="option-toggle">
                  <input 
                    type="checkbox" 
                    v-model="launchOptions.sendNotification"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                  <div class="option-info">
                    <div class="option-name">Send Launch Notification</div>
                    <div class="option-description">Notify team members when campaign goes live</div>
                  </div>
                </label>
                <label class="option-toggle">
                  <input 
                    type="checkbox" 
                    v-model="launchOptions.enableTracking"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                  <div class="option-info">
                    <div class="option-name">Enable Advanced Tracking</div>
                    <div class="option-description">Set up conversion tracking and analytics</div>
                  </div>
                </label>
                <label class="option-toggle">
                  <input 
                    type="checkbox" 
                    v-model="launchOptions.autoOptimize"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                  <div class="option-info">
                    <div class="option-name">Auto-Optimization</div>
                    <div class="option-description">Automatically optimize based on performance</div>
                  </div>
                </label>
              </div>
            </div>

            <div class="estimated-reach">
              <h4 class="section-title">Estimated Performance</h4>
              <div class="performance-metrics">
                <div class="metric-card">
                  <div class="metric-icon">
                    <i class="fas fa-users"></i>
                  </div>
                  <div class="metric-info">
                    <div class="metric-value">{{ estimatedReach.toLocaleString() }}</div>
                    <div class="metric-label">Estimated Reach</div>
                  </div>
                </div>
                <div class="metric-card">
                  <div class="metric-icon">
                    <i class="fas fa-mouse-pointer"></i>
                  </div>
                  <div class="metric-info">
                    <div class="metric-value">{{ estimatedClicks.toLocaleString() }}</div>
                    <div class="metric-label">Estimated Clicks</div>
                  </div>
                </div>
                <div class="metric-card">
                  <div class="metric-icon">
                    <i class="fas fa-dollar-sign"></i>
                  </div>
                  <div class="metric-info">
                    <div class="metric-value">${{ estimatedCPC.toFixed(2) }}</div>
                    <div class="metric-label">Estimated CPC</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="wizard-footer">
        <div class="footer-actions">
          <button 
            v-if="currentStep > 1" 
            @click="previousStep" 
            class="btn-secondary"
          >
            <i class="fas fa-chevron-left"></i>
            Previous
          </button>
          <div class="spacer"></div>
          <button 
            v-if="currentStep < steps.length" 
            @click="nextStep" 
            class="btn-primary"
            :disabled="!canProceed"
          >
            Next
            <i class="fas fa-chevron-right"></i>
          </button>
          <button 
            v-if="currentStep === steps.length" 
            @click="launchCampaign" 
            class="btn-success"
            :disabled="isLaunching"
          >
            <i v-if="isLaunching" class="fas fa-spinner fa-spin"></i>
            <i v-else class="fas fa-rocket"></i>
            {{ isLaunching ? 'Launching...' : 'Launch Campaign' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'
import { api } from '@/services/api'

interface CampaignData {
  name: string
  type: string
  platform: string
  clientId: string
  managerId: string
  description: string
  objective: string
  budget: {
    type: string
    amount: number
    bidStrategy: string
    bidAmount: number
  }
  schedule: {
    startDate: string
    endDate: string
    timezone: string
    useAdScheduling: boolean
    activeDays: string[]
    timeRanges: Record<string, { start: string; end: string }>
  }
  targeting: {
    demographics: {
      ageMin: number
      ageMax: number
      gender: string[]
    }
    location: {
      type: string
      locations: string[]
    }
    interests: string[]
    useCustomAudiences: boolean
    customAudiences: string[]
  }
  creative: {
    type: string
    headline: string
    description: string
    callToAction: string
    landingUrl: string
    mediaFiles: File[]
  }
}

const emit = defineEmits(['close', 'campaign-created'])
const notificationStore = useNotificationStore()

// Reactive data
const currentStep = ref(1)
const isLaunching = ref(false)
const loadingData = ref(false)
const errors = ref<Record<string, string>>({})
const locationSearch = ref('')
const selectedCustomAudience = ref('')
const fileInput = ref<HTMLInputElement>()

const campaignData = reactive<CampaignData>({
  name: '',
  type: '',
  platform: '',
  clientId: '',
  managerId: '',
  description: '',
  objective: '',
  budget: {
    type: '',
    amount: 0,
    bidStrategy: 'automatic',
    bidAmount: 0
  },
  schedule: {
    startDate: '',
    endDate: '',
    timezone: 'UTC',
    useAdScheduling: false,
    activeDays: [],
    timeRanges: {
      monday: { start: '09:00', end: '17:00' },
      tuesday: { start: '09:00', end: '17:00' },
      wednesday: { start: '09:00', end: '17:00' },
      thursday: { start: '09:00', end: '17:00' },
      friday: { start: '09:00', end: '17:00' },
      saturday: { start: '10:00', end: '16:00' },
      sunday: { start: '10:00', end: '16:00' }
    }
  },
  targeting: {
    demographics: {
      ageMin: 18,
      ageMax: 65,
      gender: ['all']
    },
    location: {
      type: 'countries',
      locations: []
    },
    interests: [],
    useCustomAudiences: false,
    customAudiences: []
  },
  creative: {
    type: '',
    headline: '',
    description: '',
    callToAction: '',
    landingUrl: '',
    mediaFiles: []
  }
})

const launchOptions = reactive({
  sendNotification: true,
  enableTracking: true,
  autoOptimize: false
})

// Mock data
const steps = [
  { id: 'basics', title: 'Basics', description: 'Campaign info' },
  { id: 'budget', title: 'Budget', description: 'Budget & schedule' },
  { id: 'targeting', title: 'Targeting', description: 'Audience targeting' },
  { id: 'creative', title: 'Creative', description: 'Ad creative' },
  { id: 'review', title: 'Review', description: 'Launch campaign' }
]

const objectives = [
  {
    id: 'awareness',
    name: 'Brand Awareness',
    description: 'Increase brand recognition and reach',
    icon: 'fas fa-eye'
  },
  {
    id: 'traffic',
    name: 'Website Traffic',
    description: 'Drive visitors to your website',
    icon: 'fas fa-globe'
  },
  {
    id: 'engagement',
    name: 'Engagement',
    description: 'Increase likes, comments, and shares',
    icon: 'fas fa-heart'
  },
  {
    id: 'leads',
    name: 'Lead Generation',
    description: 'Collect leads and contact information',
    icon: 'fas fa-user-plus'
  },
  {
    id: 'conversions',
    name: 'Conversions',
    description: 'Drive specific actions on your website',
    icon: 'fas fa-shopping-cart'
  },
  {
    id: 'sales',
    name: 'Sales',
    description: 'Increase online and offline sales',
    icon: 'fas fa-dollar-sign'
  }
]

const clients = ref<Array<{ id: string; name: string }>>([])
const managers = ref<Array<{ id: string; name: string }>>([])

const daysOfWeek = [
  { id: 'monday', name: 'Monday' },
  { id: 'tuesday', name: 'Tuesday' },
  { id: 'wednesday', name: 'Wednesday' },
  { id: 'thursday', name: 'Thursday' },
  { id: 'friday', name: 'Friday' },
  { id: 'saturday', name: 'Saturday' },
  { id: 'sunday', name: 'Sunday' }
]

const interestCategories = [
  {
    id: 'technology',
    name: 'Technology',
    interests: [
      { id: 'smartphones', name: 'Smartphones' },
      { id: 'laptops', name: 'Laptops' },
      { id: 'gaming', name: 'Gaming' },
      { id: 'software', name: 'Software' }
    ]
  },
  {
    id: 'lifestyle',
    name: 'Lifestyle',
    interests: [
      { id: 'fitness', name: 'Fitness' },
      { id: 'travel', name: 'Travel' },
      { id: 'food', name: 'Food & Dining' },
      { id: 'fashion', name: 'Fashion' }
    ]
  },
  {
    id: 'business',
    name: 'Business',
    interests: [
      { id: 'entrepreneurship', name: 'Entrepreneurship' },
      { id: 'marketing', name: 'Marketing' },
      { id: 'finance', name: 'Finance' },
      { id: 'leadership', name: 'Leadership' }
    ]
  }
]

const customAudiences = ref<Array<{ id: string; name: string; size: number }>>([])

const creativeTypes = [
  {
    id: 'single_image',
    name: 'Single Image',
    description: 'One image with text overlay',
    icon: 'fas fa-image'
  },
  {
    id: 'carousel',
    name: 'Carousel',
    description: 'Multiple images in a swipeable format',
    icon: 'fas fa-images'
  },
  {
    id: 'video',
    name: 'Video',
    description: 'Video content with audio',
    icon: 'fas fa-video'
  },
  {
    id: 'slideshow',
    name: 'Slideshow',
    description: 'Lightweight video-like experience',
    icon: 'fas fa-play-circle'
  }
]

// Computed properties
const canProceed = computed(() => {
  switch (currentStep.value) {
    case 1:
      return campaignData.name && campaignData.type && campaignData.platform
    case 2:
      return campaignData.budget.type && campaignData.budget.amount > 0 && campaignData.schedule.startDate
    case 3:
      return campaignData.targeting.location.locations.length > 0
    case 4:
      return campaignData.creative.type && campaignData.creative.headline
    case 5:
      return true
    default:
      return false
  }
})

const estimatedReach = computed(() => {
  // Mock calculation based on budget and targeting
  const baseReach = campaignData.budget.amount * 100
  const targetingMultiplier = campaignData.targeting.interests.length > 0 ? 0.8 : 1.2
  return Math.round(baseReach * targetingMultiplier)
})

const estimatedClicks = computed(() => {
  return Math.round(estimatedReach.value * 0.02) // 2% CTR
})

const estimatedCPC = computed(() => {
  return campaignData.budget.amount / Math.max(estimatedClicks.value, 1)
})

// Methods
const closeWizard = () => {
  emit('close')
}

const nextStep = () => {
  if (validateCurrentStep()) {
    currentStep.value++
  }
}

const previousStep = () => {
  currentStep.value--
  errors.value = {}
}

const validateCurrentStep = (): boolean => {
  errors.value = {}
  
  switch (currentStep.value) {
    case 1:
      if (!campaignData.name) errors.value.name = 'Campaign name is required'
      if (!campaignData.type) errors.value.type = 'Campaign type is required'
      if (!campaignData.platform) errors.value.platform = 'Platform is required'
      break
    case 2:
      if (!campaignData.budget.type) errors.value.budgetType = 'Budget type is required'
      if (!campaignData.budget.amount || campaignData.budget.amount <= 0) {
        errors.value.budgetAmount = 'Budget amount must be greater than 0'
      }
      if (!campaignData.schedule.startDate) errors.value.startDate = 'Start date is required'
      break
    case 4:
      if (!campaignData.creative.headline) errors.value.headline = 'Headline is required'
      break
  }
  
  return Object.keys(errors.value).length === 0
}

const selectObjective = (objectiveId: string) => {
  campaignData.objective = objectiveId
}

const selectCreativeType = (typeId: string) => {
  campaignData.creative.type = typeId
}

const addLocation = () => {
  if (locationSearch.value.trim()) {
    campaignData.targeting.location.locations.push(locationSearch.value.trim())
    locationSearch.value = ''
  }
}

const removeLocation = (index: number) => {
  campaignData.targeting.location.locations.splice(index, 1)
}

const addCustomAudience = () => {
  if (selectedCustomAudience.value && !campaignData.targeting.customAudiences.includes(selectedCustomAudience.value)) {
    campaignData.targeting.customAudiences.push(selectedCustomAudience.value)
    selectedCustomAudience.value = ''
  }
}

const removeCustomAudience = (audienceId: string) => {
  const index = campaignData.targeting.customAudiences.indexOf(audienceId)
  if (index > -1) {
    campaignData.targeting.customAudiences.splice(index, 1)
  }
}

const triggerFileUpload = () => {
  fileInput.value?.click()
}

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files) {
    handleFiles(Array.from(target.files))
  }
}

const handleFileDrop = (event: DragEvent) => {
  if (event.dataTransfer?.files) {
    handleFiles(Array.from(event.dataTransfer.files))
  }
}

const handleFiles = (files: File[]) => {
  files.forEach(file => {
    if (file.size <= 10 * 1024 * 1024) { // 10MB limit
      const fileWithPreview = Object.assign(file, {
        preview: URL.createObjectURL(file)
      })
      campaignData.creative.mediaFiles.push(fileWithPreview)
    }
  })
}

const removeMediaFile = (index: number) => {
  const file = campaignData.creative.mediaFiles[index]
  if (file.preview) {
    URL.revokeObjectURL(file.preview)
  }
  campaignData.creative.mediaFiles.splice(index, 1)
}

// API functions
const fetchWizardData = async () => {
  loadingData.value = true
  try {
    const [clientsResponse, managersResponse, audiencesResponse] = await Promise.all([
      api.get('/admin/clients'),
      api.get('/admin/users/directory?role=manager'),
      api.get('/admin/campaigns/audiences')
    ])
    
    if (clientsResponse.data.success) {
      clients.value = clientsResponse.data.data
    }
    
    if (managersResponse.data.success) {
      managers.value = managersResponse.data.data.map((user: any) => ({
        id: user.id,
        name: `${user.firstName} ${user.lastName}`
      }))
    }
    
    if (audiencesResponse.data.success) {
      customAudiences.value = audiencesResponse.data.data
    }
  } catch (error) {
    console.error('Failed to fetch wizard data:', error)
    // Use empty arrays if API fails - component will still work
  } finally {
    loadingData.value = false
  }
}

const launchCampaign = async () => {
  isLaunching.value = true
  
  try {
    const campaignPayload = {
      ...campaignData,
      launchOptions: {
        sendNotification: launchOptions.sendNotification,
        enableTracking: launchOptions.enableTracking,
        autoOptimize: launchOptions.autoOptimize
      }
    }
    
    const response = await api.post('/admin/campaigns', campaignPayload)
    
    if (response.data.success) {
      const newCampaign = response.data.data
      
      emit('campaign-created', newCampaign)
      
      notificationStore.addNotification({
        type: 'success',
        title: 'Campaign Launched Successfully',
        message: response.data.message || `Campaign "${campaignData.name}" has been launched and is now active`
      })
      
      closeWizard()
    } else {
      throw new Error(response.data.message || 'Failed to launch campaign')
    }
  } catch (error: any) {
    console.error('Campaign launch failed:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Campaign Launch Failed',
      message: error.response?.data?.message || error.message || 'An error occurred while launching the campaign'
    })
  } finally {
    isLaunching.value = false
  }
}

// Utility functions
const getClientName = (): string => {
  const client = clients.value.find(c => c.id === campaignData.clientId)
  return client?.name || 'Your Brand'
}

const getClientInitials = (): string => {
  const name = getClientName()
  return name.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2)
}

const getObjectiveName = (objectiveId: string): string => {
  const objective = objectives.find(o => o.id === objectiveId)
  return objective?.name || 'Unknown'
}

const getCreativeTypeName = (typeId: string): string => {
  const type = creativeTypes.find(t => t.id === typeId)
  return type?.name || 'Unknown'
}

const getAudienceName = (audienceId: string): string => {
  const audience = customAudiences.value.find(a => a.id === audienceId)
  return audience?.name || 'Unknown'
}

const getAudienceSize = (audienceId: string): number => {
  const audience = customAudiences.value.find(a => a.id === audienceId)
  return audience?.size || 0
}

const getInterestName = (interestId: string): string => {
  for (const category of interestCategories) {
    const interest = category.interests.find(i => i.id === interestId)
    if (interest) return interest.name
  }
  return 'Unknown'
}

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const formatCTA = (cta: string): string => {
  return cta.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
}

const formatCampaignType = (type: string): string => {
  return type.charAt(0).toUpperCase() + type.slice(1)
}

const formatPlatform = (platform: string): string => {
  return platform.charAt(0).toUpperCase() + platform.slice(1)
}

// Lifecycle hooks
onMounted(async () => {
  await fetchWizardData()
})

const formatBidStrategy = (strategy: string): string => {
  return strategy.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
}

const formatDateTime = (dateTime: string): string => {
  if (!dateTime) return 'Not set'
  return new Date(dateTime).toLocaleString()
}

// Lifecycle
onMounted(() => {
  // Set default start date to tomorrow
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  campaignData.schedule.startDate = tomorrow.toISOString().slice(0, 16)
})
</script>

<style scoped>
/* Base styles - reusing from UserSetupWizard */
.campaign-setup-wizard {
  @apply fixed inset-0 z-50 flex items-center justify-center;
}

.wizard-overlay {
  @apply absolute inset-0 bg-black bg-opacity-50;
}

.wizard-container {
  @apply relative bg-white rounded-lg shadow-xl max-w-5xl w-full mx-4 max-h-[95vh] overflow-hidden;
}

.wizard-header {
  @apply flex items-center justify-between p-6 border-b border-gray-200;
}

.header-content {
  @apply flex-1;
}

.wizard-title {
  @apply text-2xl font-bold text-gray-900 flex items-center gap-3;
}

.wizard-subtitle {
  @apply text-gray-600 mt-1;
}

.close-btn {
  @apply p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors;
}

/* Progress styles */
.wizard-progress {
  @apply p-6 bg-gray-50 border-b border-gray-200;
}

.progress-steps {
  @apply flex justify-between mb-4;
}

.progress-step {
  @apply flex items-center gap-3 flex-1;
}

.progress-step:not(:last-child)::after {
  content: '';
  @apply flex-1 h-px bg-gray-300 ml-4;
}

.progress-step.completed:not(:last-child)::after {
  @apply bg-blue-500;
}

.step-indicator {
  @apply w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium;
  @apply bg-gray-200 text-gray-600;
}

.progress-step.active .step-indicator {
  @apply bg-blue-500 text-white;
}

.progress-step.completed .step-indicator {
  @apply bg-green-500 text-white;
}

.step-info {
  @apply text-left;
}

.step-title {
  @apply font-medium text-gray-900;
}

.step-description {
  @apply text-sm text-gray-500;
}

.progress-bar {
  @apply w-full bg-gray-200 rounded-full h-2;
}

.progress-fill {
  @apply bg-blue-500 h-2 rounded-full transition-all duration-300;
}

/* Content styles */
.wizard-content {
  @apply p-6 overflow-y-auto max-h-[60vh];
}

.wizard-step {
  @apply space-y-6;
}

.step-header {
  @apply text-center;
}

.step-title {
  @apply text-xl font-semibold text-gray-900 flex items-center justify-center gap-2;
}

.step-description {
  @apply text-gray-600 mt-2;
}

.step-content {
  @apply space-y-6;
}

/* Form styles */
.form-grid {
  @apply grid grid-cols-1 md:grid-cols-2 gap-4;
}

.form-group {
  @apply space-y-2;
}

.form-group.full-width {
  @apply md:col-span-2;
}

.form-label {
  @apply block text-sm font-medium text-gray-700;
}

.form-label.required::after {
  content: '*';
  @apply text-red-500 ml-1;
}

.form-input, .form-select, .form-textarea {
  @apply w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.form-input.error, .form-select.error {
  @apply border-red-500 focus:ring-red-500 focus:border-red-500;
}

.error-message {
  @apply text-sm text-red-600;
}

.form-hint {
  @apply text-xs text-gray-500;
}

.char-count {
  @apply text-xs text-gray-500 text-right;
}

/* Section styles */
.section-title {
  @apply text-lg font-semibold text-gray-900 mb-4;
}

.subsection-title {
  @apply text-base font-medium text-gray-800 mb-3;
}

/* Objective cards */
.objective-selection {
  @apply mt-6;
}

.objective-cards {
  @apply grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4;
}

.objective-card {
  @apply p-4 border border-gray-200 rounded-lg cursor-pointer transition-all;
  @apply hover:border-blue-300 hover:shadow-md;
}

.objective-card.selected {
  @apply border-blue-500 bg-blue-50;
}

.objective-icon {
  @apply text-2xl text-blue-500 mb-2;
}

.objective-name {
  @apply font-medium text-gray-900;
}

.objective-description {
  @apply text-sm text-gray-600 mt-1;
}

/* Budget section */
.budget-section, .schedule-section {
  @apply space-y-4;
}

/* Schedule styles */
.schedule-options {
  @apply mt-4;
}

.schedule-toggle, .option-toggle, .audience-toggle {
  @apply flex items-center gap-3 p-4 border border-gray-200 rounded-lg cursor-pointer;
  @apply hover:bg-gray-50;
}

.toggle-input {
  @apply sr-only;
}

.toggle-slider {
  @apply relative w-12 h-6 bg-gray-300 rounded-full transition-colors;
}

.toggle-input:checked + .toggle-slider {
  @apply bg-blue-500;
}

.toggle-slider::after {
  content: '';
  @apply absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform;
}

.toggle-input:checked + .toggle-slider::after {
  @apply transform translate-x-6;
}

.toggle-info, .option-info {
  @apply flex-1;
}

.toggle-name, .option-name {
  @apply font-medium text-gray-900;
}

.toggle-description, .option-description {
  @apply text-sm text-gray-600;
}

/* Ad schedule */
.ad-schedule {
  @apply mt-4 p-4 bg-gray-50 rounded-lg;
}

.schedule-grid {
  @apply space-y-3;
}

.day-schedule {
  @apply flex items-center justify-between;
}

.day-toggle {
  @apply flex items-center gap-2;
}

.checkbox-input {
  @apply sr-only;
}

.checkbox-custom {
  @apply w-4 h-4 border border-gray-300 rounded flex items-center justify-center;
}

.checkbox-input:checked + .checkbox-custom {
  @apply bg-blue-500 border-blue-500;
}

.checkbox-input:checked + .checkbox-custom::after {
  content: '✓';
  @apply text-white text-xs;
}

.day-name {
  @apply font-medium text-gray-700;
}

.time-range {
  @apply flex items-center gap-2;
}

.time-input {
  @apply px-2 py-1 border border-gray-300 rounded text-sm;
}

.time-separator {
  @apply text-gray-500 text-sm;
}

/* Targeting styles */
.targeting-section, .location-section, .interests-section {
  @apply space-y-4;
}

.age-range {
  @apply flex items-center gap-2;
}

.age-input {
  @apply w-20 px-2 py-1 border border-gray-300 rounded text-center;
}

.age-separator {
  @apply text-gray-500;
}

.gender-options {
  @apply flex gap-4;
}

.gender-option {
  @apply flex items-center gap-2;
}

/* Location styles */
.location-input {
  @apply flex gap-2;
}

.add-btn {
  @apply px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors;
}

.location-tags {
  @apply flex flex-wrap gap-2 mt-2;
}

.location-tag {
  @apply inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm;
}

.remove-tag {
  @apply text-blue-600 hover:text-blue-800;
}

/* Interests styles */
.interests-grid {
  @apply grid grid-cols-1 md:grid-cols-3 gap-6;
}

.interest-category {
  @apply space-y-3;
}

.category-title {
  @apply font-medium text-gray-800;
}

.interest-items {
  @apply space-y-2;
}

.interest-item {
  @apply flex items-center gap-2 text-sm;
}

.interest-name {
  @apply text-gray-700;
}

/* Custom audiences */
.custom-audiences {
  @apply space-y-4;
}

.custom-audience-list {
  @apply mt-4 space-y-4;
}

.audience-selection {
  @apply flex gap-2;
}

.selected-audiences {
  @apply space-y-2;
}

.audience-item {
  @apply flex items-center justify-between p-3 bg-gray-50 rounded-lg;
}

.audience-info {
  @apply flex-1;
}

.audience-name {
  @apply font-medium text-gray-900;
}

.audience-size {
  @apply text-sm text-gray-600;
}

.remove-btn {
  @apply p-1 text-gray-400 hover:text-red-500 transition-colors;
}

/* Creative styles */
.creative-type {
  @apply space-y-4;
}

.creative-options {
  @apply grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4;
}

.creative-option {
  @apply p-4 border border-gray-200 rounded-lg cursor-pointer transition-all text-center;
  @apply hover:border-blue-300 hover:shadow-md;
}

.creative-option.selected {
  @apply border-blue-500 bg-blue-50;
}

.option-icon {
  @apply text-2xl text-blue-500 mb-2;
}

.option-name {
  @apply font-medium text-gray-900;
}

/* Media upload */
.media-upload {
  @apply space-y-4;
}

.upload-area {
  @apply space-y-4;
}

.upload-zone {
  @apply border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer;
  @apply hover:border-blue-400 hover:bg-blue-50 transition-colors;
}

.upload-content {
  @apply space-y-2;
}

.upload-icon {
  @apply text-4xl text-gray-400;
}

.upload-text {
  @apply text-lg font-medium text-gray-700;
}

.upload-hint {
  @apply text-sm text-gray-500;
}

.file-input {
  @apply hidden;
}

.media-preview {
  @apply grid grid-cols-2 md:grid-cols-4 gap-4;
}

.media-item {
  @apply relative border border-gray-200 rounded-lg overflow-hidden;
}

.media-thumbnail {
  @apply aspect-square bg-gray-100 flex items-center justify-center;
}

.media-thumbnail img {
  @apply w-full h-full object-cover;
}

.video-placeholder {
  @apply text-2xl text-gray-400;
}

.media-info {
  @apply p-2;
}

.media-name {
  @apply text-sm font-medium text-gray-900 truncate;
}

.media-size {
  @apply text-xs text-gray-500;
}

.remove-media {
  @apply absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full text-xs;
  @apply hover:bg-red-600 transition-colors;
}

/* Preview styles */
.creative-preview {
  @apply space-y-4;
}

.preview-container {
  @apply flex justify-center;
}

.ad-preview {
  @apply w-80 bg-white border border-gray-200 rounded-lg overflow-hidden shadow-lg;
}

.preview-header {
  @apply p-3 border-b border-gray-100;
}

.brand-info {
  @apply flex items-center gap-3;
}

.brand-avatar {
  @apply w-10 h-10 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold;
}

.brand-details {
  @apply flex-1;
}

.brand-name {
  @apply font-medium text-gray-900;
}

.sponsored-label {
  @apply text-xs text-gray-500;
}

.preview-media {
  @apply aspect-video bg-gray-100 flex items-center justify-center;
}

.media-display img {
  @apply w-full h-full object-cover;
}

.video-display {
  @apply text-4xl text-gray-400;
}

.placeholder-media {
  @apply flex flex-col items-center gap-2 text-gray-400;
}

.preview-content {
  @apply p-3 space-y-2;
}

.ad-headline {
  @apply font-semibold text-gray-900;
}

.ad-description {
  @apply text-gray-700 text-sm;
}

.cta-button {
  @apply inline-block px-4 py-2 bg-blue-500 text-white rounded-lg text-sm font-medium;
}

/* Review styles */
.review-sections {
  @apply space-y-6;
}

.review-section {
  @apply border border-gray-200 rounded-lg p-4;
}

.review-title {
  @apply text-lg font-semibold text-gray-900 flex items-center gap-2 mb-4;
}

.review-content {
  @apply space-y-3;
}

.review-item {
  @apply flex justify-between items-start;
}

.review-label {
  @apply font-medium text-gray-700 min-w-0 flex-shrink-0 mr-4;
}

.review-value {
  @apply text-gray-900 text-right;
}

.review-value.budget {
  @apply font-semibold text-green-600;
}

.review-value.platform {
  @apply px-2 py-1 rounded text-xs font-medium;
}

.review-value.platform.facebook {
  @apply bg-blue-100 text-blue-800;
}

.review-value.platform.instagram {
  @apply bg-pink-100 text-pink-800;
}

.review-value.platform.google {
  @apply bg-red-100 text-red-800;
}

.review-tags {
  @apply flex flex-wrap gap-1 justify-end;
}

.review-tag {
  @apply px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs;
}

.review-tag.more {
  @apply bg-blue-100 text-blue-700;
}

/* Launch options */
.launch-options {
  @apply space-y-4;
}

.options-grid {
  @apply space-y-3;
}

/* Performance metrics */
.estimated-reach {
  @apply space-y-4;
}

.performance-metrics {
  @apply grid grid-cols-1 md:grid-cols-3 gap-4;
}

.metric-card {
  @apply flex items-center gap-3 p-4 bg-gray-50 rounded-lg;
}

.metric-icon {
  @apply text-2xl text-blue-500;
}

.metric-info {
  @apply flex-1;
}

.metric-value {
  @apply text-xl font-bold text-gray-900;
}

.metric-label {
  @apply text-sm text-gray-600;
}

/* Footer styles */
.wizard-footer {
  @apply p-6 border-t border-gray-200 bg-gray-50;
}

.footer-actions {
  @apply flex items-center gap-4;
}

.spacer {
  @apply flex-1;
}

.btn-primary, .btn-secondary, .btn-success {
  @apply px-6 py-2 rounded-lg font-medium transition-colors flex items-center gap-2;
}

.btn-primary {
  @apply bg-blue-500 text-white hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed;
}

.btn-secondary {
  @apply bg-gray-200 text-gray-700 hover:bg-gray-300;
}

.btn-success {
  @apply bg-green-500 text-white hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed;
}
</style>


