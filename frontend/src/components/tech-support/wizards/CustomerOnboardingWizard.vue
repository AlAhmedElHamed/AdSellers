<template>
  <div class="onboarding-wizard">
    <!-- Wizard Header -->
    <div class="wizard-header">
      <h2>Customer Onboarding Wizard</h2>
      <p class="wizard-description">{{ currentStep.description }}</p>
      <div class="wizard-progress">
        <div 
          v-for="(step, index) in steps" 
          :key="index"
          class="progress-step"
          :class="{
            'active': currentStepIndex === index,
            'completed': currentStepIndex > index
          }"
        >
          <div class="step-indicator">
            <span v-if="currentStepIndex > index" class="step-check">✓</span>
            <span v-else>{{ index + 1 }}</span>
          </div>
          <div class="step-label">{{ step.label }}</div>
        </div>
        <div class="progress-line"></div>
      </div>
    </div>

    <!-- Wizard Content -->
    <div class="wizard-content">
      <!-- Step 1: Customer Information -->
      <div v-if="currentStepIndex === 0" class="wizard-step">
        <div class="form-section">
          <h3>Basic Information</h3>
          
          <div class="form-group">
            <label for="company-name">Company Name <span class="required">*</span></label>
            <input 
              type="text" 
              id="company-name" 
              v-model="customerData.companyName"
              class="form-control"
              :class="{ 'error': validationErrors.companyName }"
              placeholder="Enter company name"
            >
            <span v-if="validationErrors.companyName" class="error-message">{{ validationErrors.companyName }}</span>
          </div>

          <div class="form-group">
            <label for="industry">Industry <span class="required">*</span></label>
            <select 
              id="industry" 
              v-model="customerData.industry"
              class="form-control"
              :class="{ 'error': validationErrors.industry }"
            >
              <option value="">Select industry</option>
              <option v-for="industry in industries" :key="industry.id" :value="industry.id">
                {{ industry.name }}
              </option>
            </select>
            <span v-if="validationErrors.industry" class="error-message">{{ validationErrors.industry }}</span>
          </div>

          <div class="form-group">
            <label for="company-size">Company Size <span class="required">*</span></label>
            <select 
              id="company-size" 
              v-model="customerData.companySize"
              class="form-control"
              :class="{ 'error': validationErrors.companySize }"
            >
              <option value="">Select company size</option>
              <option v-for="size in companySizes" :key="size.id" :value="size.id">
                {{ size.name }}
              </option>
            </select>
            <span v-if="validationErrors.companySize" class="error-message">{{ validationErrors.companySize }}</span>
          </div>

          <div class="form-group">
            <label for="website">Website</label>
            <input 
              type="url" 
              id="website" 
              v-model="customerData.website"
              class="form-control"
              :class="{ 'error': validationErrors.website }"
              placeholder="https://example.com"
            >
            <span v-if="validationErrors.website" class="error-message">{{ validationErrors.website }}</span>
          </div>
        </div>

        <div class="form-section">
          <h3>Primary Contact</h3>
          
          <div class="form-row">
            <div class="form-group">
              <label for="contact-first-name">First Name <span class="required">*</span></label>
              <input 
                type="text" 
                id="contact-first-name" 
                v-model="customerData.contactFirstName"
                class="form-control"
                :class="{ 'error': validationErrors.contactFirstName }"
                placeholder="Enter first name"
              >
              <span v-if="validationErrors.contactFirstName" class="error-message">{{ validationErrors.contactFirstName }}</span>
            </div>

            <div class="form-group">
              <label for="contact-last-name">Last Name <span class="required">*</span></label>
              <input 
                type="text" 
                id="contact-last-name" 
                v-model="customerData.contactLastName"
                class="form-control"
                :class="{ 'error': validationErrors.contactLastName }"
                placeholder="Enter last name"
              >
              <span v-if="validationErrors.contactLastName" class="error-message">{{ validationErrors.contactLastName }}</span>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="contact-email">Email <span class="required">*</span></label>
              <input 
                type="email" 
                id="contact-email" 
                v-model="customerData.contactEmail"
                class="form-control"
                :class="{ 'error': validationErrors.contactEmail }"
                placeholder="Enter email address"
              >
              <span v-if="validationErrors.contactEmail" class="error-message">{{ validationErrors.contactEmail }}</span>
            </div>

            <div class="form-group">
              <label for="contact-phone">Phone <span class="required">*</span></label>
              <input 
                type="tel" 
                id="contact-phone" 
                v-model="customerData.contactPhone"
                class="form-control"
                :class="{ 'error': validationErrors.contactPhone }"
                placeholder="Enter phone number"
              >
              <span v-if="validationErrors.contactPhone" class="error-message">{{ validationErrors.contactPhone }}</span>
            </div>
          </div>

          <div class="form-group">
            <label for="contact-role">Role <span class="required">*</span></label>
            <input 
              type="text" 
              id="contact-role" 
              v-model="customerData.contactRole"
              class="form-control"
              :class="{ 'error': validationErrors.contactRole }"
              placeholder="Enter job title/role"
            >
            <span v-if="validationErrors.contactRole" class="error-message">{{ validationErrors.contactRole }}</span>
          </div>
        </div>
      </div>

      <!-- Step 2: Subscription & Services -->
      <div v-if="currentStepIndex === 1" class="wizard-step">
        <div class="form-section">
          <h3>Subscription Plan</h3>
          
          <div class="form-group">
            <label for="subscription-plan">Select Plan <span class="required">*</span></label>
            <div class="plan-selection">
              <div 
                v-for="plan in subscriptionPlans" 
                :key="plan.id"
                class="plan-option"
                :class="{ 'selected': customerData.subscriptionPlan === plan.id }"
                @click="selectPlan(plan.id)"
              >
                <div class="plan-header">
                  <div class="plan-name">{{ plan.name }}</div>
                  <div class="plan-price">
                    <span class="currency">$</span>
                    <span class="amount">{{ plan.price }}</span>
                    <span class="period">/month</span>
                  </div>
                </div>
                <div class="plan-features">
                  <div 
                    v-for="(feature, index) in plan.features" 
                    :key="index"
                    class="plan-feature"
                  >
                    <i class="fas fa-check"></i>
                    <span>{{ feature }}</span>
                  </div>
                </div>
                <div class="plan-footer">
                  <span class="plan-select-btn">{{ customerData.subscriptionPlan === plan.id ? 'Selected' : 'Select' }}</span>
                </div>
              </div>
            </div>
            <span v-if="validationErrors.subscriptionPlan" class="error-message">{{ validationErrors.subscriptionPlan }}</span>
          </div>

          <div class="form-group">
            <label for="billing-cycle">Billing Cycle <span class="required">*</span></label>
            <div class="radio-group">
              <label class="radio-label">
                <input 
                  type="radio" 
                  name="billing-cycle" 
                  value="monthly"
                  v-model="customerData.billingCycle"
                >
                Monthly
              </label>
              <label class="radio-label">
                <input 
                  type="radio" 
                  name="billing-cycle" 
                  value="quarterly"
                  v-model="customerData.billingCycle"
                >
                Quarterly (5% discount)
              </label>
              <label class="radio-label">
                <input 
                  type="radio" 
                  name="billing-cycle" 
                  value="annual"
                  v-model="customerData.billingCycle"
                >
                Annual (15% discount)
              </label>
            </div>
            <span v-if="validationErrors.billingCycle" class="error-message">{{ validationErrors.billingCycle }}</span>
          </div>
        </div>

        <div class="form-section">
          <h3>Additional Services</h3>
          
          <div class="form-group">
            <label>Select Additional Services</label>
            <div class="services-selection">
              <div 
                v-for="service in additionalServices" 
                :key="service.id"
                class="service-option"
                :class="{ 'selected': customerData.additionalServices.includes(service.id) }"
                @click="toggleService(service.id)"
              >
                <div class="service-icon">
                  <i :class="service.icon"></i>
                </div>
                <div class="service-details">
                  <div class="service-name">{{ service.name }}</div>
                  <div class="service-description">{{ service.description }}</div>
                  <div class="service-price">{{ service.price }}</div>
                </div>
                <div class="service-checkbox">
                  <i v-if="customerData.additionalServices.includes(service.id)" class="fas fa-check-circle"></i>
                  <i v-else class="far fa-circle"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="form-section">
          <h3>Billing Summary</h3>
          <div class="billing-summary">
            <div class="summary-item">
              <span class="summary-label">Subscription Plan:</span>
              <span class="summary-value">{{ getSelectedPlanName() }}</span>
              <span class="summary-price">{{ getSelectedPlanPrice() }}</span>
            </div>
            
            <div v-if="getDiscountAmount() > 0" class="summary-item discount">
              <span class="summary-label">{{ getBillingCycleDiscount() }} Discount:</span>
              <span class="summary-value"></span>
              <span class="summary-price">-${{ getDiscountAmount() }}</span>
            </div>
            
            <div v-for="serviceId in customerData.additionalServices" :key="serviceId" class="summary-item">
              <span class="summary-label">{{ getServiceName(serviceId) }}:</span>
              <span class="summary-value"></span>
              <span class="summary-price">{{ getServicePrice(serviceId) }}</span>
            </div>
            
            <div class="summary-total">
              <span class="summary-label">Total:</span>
              <span class="summary-value"></span>
              <span class="summary-price">${{ calculateTotal() }}/{{ customerData.billingCycle }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 3: Account Setup -->
      <div v-if="currentStepIndex === 2" class="wizard-step">
        <div class="form-section">
          <h3>Account Details</h3>
          
          <div class="form-group">
            <label for="account-name">Account Name <span class="required">*</span></label>
            <input 
              type="text" 
              id="account-name" 
              v-model="customerData.accountName"
              class="form-control"
              :class="{ 'error': validationErrors.accountName }"
              placeholder="Enter account name"
            >
            <span v-if="validationErrors.accountName" class="error-message">{{ validationErrors.accountName }}</span>
            <span class="form-hint">This will be used for login and account identification</span>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="username">Username <span class="required">*</span></label>
              <div class="input-with-status">
                <input 
                  type="text" 
                  id="username" 
                  v-model="customerData.username"
                  class="form-control"
                  :class="{ 'error': validationErrors.username }"
                  placeholder="Enter username"
                  @input="checkUsernameAvailability"
                >
                <div v-if="isCheckingUsername" class="input-status checking">
                  <span class="spinner"></span>
                </div>
                <div v-else-if="usernameAvailable === true" class="input-status available">
                  <i class="fas fa-check"></i>
                </div>
                <div v-else-if="usernameAvailable === false" class="input-status unavailable">
                  <i class="fas fa-times"></i>
                </div>
              </div>
              <span v-if="validationErrors.username" class="error-message">{{ validationErrors.username }}</span>
              <span v-else-if="usernameAvailable === false" class="error-message">This username is already taken</span>
            </div>

            <div class="form-group">
              <label for="domain">Custom Domain (Optional)</label>
              <input 
                type="text" 
                id="domain" 
                v-model="customerData.domain"
                class="form-control"
                placeholder="example.com"
              >
              <span class="form-hint">Leave blank to use our default domain</span>
            </div>
          </div>

          <div class="form-group">
            <label>Initial User Accounts</label>
            <div class="user-accounts">
              <div 
                v-for="(user, index) in customerData.initialUsers" 
                :key="index"
                class="user-account-item"
              >
                <div class="user-account-header">
                  <h4>User {{ index + 1 }}</h4>
                  <button 
                    v-if="index > 0" 
                    type="button" 
                    class="btn-icon" 
                    @click="removeUser(index)"
                  >
                    <i class="fas fa-trash"></i>
                  </button>
                </div>
                
                <div class="form-row">
                  <div class="form-group">
                    <label :for="`user-${index}-name`">Name <span class="required">*</span></label>
                    <input 
                      type="text" 
                      :id="`user-${index}-name`" 
                      v-model="user.name"
                      class="form-control"
                      :class="{ 'error': getUserValidationError(index, 'name') }"
                      placeholder="Enter name"
                    >
                    <span v-if="getUserValidationError(index, 'name')" class="error-message">{{ getUserValidationError(index, 'name') }}</span>
                  </div>

                  <div class="form-group">
                    <label :for="`user-${index}-email`">Email <span class="required">*</span></label>
                    <input 
                      type="email" 
                      :id="`user-${index}-email`" 
                      v-model="user.email"
                      class="form-control"
                      :class="{ 'error': getUserValidationError(index, 'email') }"
                      placeholder="Enter email"
                    >
                    <span v-if="getUserValidationError(index, 'email')" class="error-message">{{ getUserValidationError(index, 'email') }}</span>
                  </div>
                </div>
                
                <div class="form-row">
                  <div class="form-group">
                    <label :for="`user-${index}-role`">Role <span class="required">*</span></label>
                    <select 
                      :id="`user-${index}-role`" 
                      v-model="user.role"
                      class="form-control"
                      :class="{ 'error': getUserValidationError(index, 'role') }"
                    >
                      <option value="">Select role</option>
                      <option v-for="role in userRoles" :key="role.id" :value="role.id">
                        {{ role.name }}
                      </option>
                    </select>
                    <span v-if="getUserValidationError(index, 'role')" class="error-message">{{ getUserValidationError(index, 'role') }}</span>
                  </div>

                  <div class="form-group">
                    <label :for="`user-${index}-department`">Department</label>
                    <input 
                      type="text" 
                      :id="`user-${index}-department`" 
                      v-model="user.department"
                      class="form-control"
                      placeholder="Enter department"
                    >
                  </div>
                </div>
              </div>
              
              <button 
                type="button" 
                class="btn btn-outline" 
                @click="addUser"
                :disabled="customerData.initialUsers.length >= 5"
              >
                <i class="fas fa-plus"></i> Add Another User
              </button>
              <span v-if="customerData.initialUsers.length >= 5" class="form-hint">
                Maximum 5 initial users. More can be added after onboarding.
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 4: Preferences & Settings -->
      <div v-if="currentStepIndex === 3" class="wizard-step">
        <div class="form-section">
          <h3>Communication Preferences</h3>
          
          <div class="form-group">
            <label>Notification Preferences</label>
            <div class="checkbox-group">
              <label class="checkbox-label">
                <input 
                  type="checkbox" 
                  v-model="customerData.preferences.emailUpdates"
                >
                Product Updates & News
              </label>
              <label class="checkbox-label">
                <input 
                  type="checkbox" 
                  v-model="customerData.preferences.serviceAlerts"
                >
                Service Alerts & Maintenance
              </label>
              <label class="checkbox-label">
                <input 
                  type="checkbox" 
                  v-model="customerData.preferences.marketingEmails"
                >
                Marketing & Promotional Emails
              </label>
              <label class="checkbox-label">
                <input 
                  type="checkbox" 
                  v-model="customerData.preferences.usageTips"
                >
                Usage Tips & Best Practices
              </label>
            </div>
          </div>

          <div class="form-group">
            <label for="preferred-language">Preferred Language</label>
            <select 
              id="preferred-language" 
              v-model="customerData.preferences.language"
              class="form-control"
            >
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
              <option value="pt">Portuguese</option>
              <option value="ar">Arabic</option>
            </select>
          </div>

          <div class="form-group">
            <label for="timezone">Timezone <span class="required">*</span></label>
            <select 
              id="timezone" 
              v-model="customerData.preferences.timezone"
              class="form-control"
              :class="{ 'error': validationErrors['preferences.timezone'] }"
            >
              <option value="">Select timezone</option>
              <option v-for="(timezone, index) in timezones" :key="index" :value="timezone.value">
                {{ timezone.label }}
              </option>
            </select>
            <span v-if="validationErrors['preferences.timezone']" class="error-message">{{ validationErrors['preferences.timezone'] }}</span>
          </div>
        </div>

        <div class="form-section">
          <h3>Integration Settings</h3>
          
          <div class="form-group">
            <label>Enable Integrations</label>
            <div class="integration-options">
              <div 
                v-for="integration in availableIntegrations" 
                :key="integration.id"
                class="integration-option"
                :class="{ 'selected': customerData.integrations.includes(integration.id) }"
                @click="toggleIntegration(integration.id)"
              >
                <div class="integration-icon">
                  <i :class="integration.icon"></i>
                </div>
                <div class="integration-details">
                  <div class="integration-name">{{ integration.name }}</div>
                  <div class="integration-description">{{ integration.description }}</div>
                </div>
                <div class="integration-toggle">
                  <div class="toggle-switch">
                    <div class="toggle-slider" :class="{ 'active': customerData.integrations.includes(integration.id) }"></div>
                  </div>
                </div>
              </div>
            </div>
            <span class="form-hint">Integrations can be configured in detail after onboarding</span>
          </div>
        </div>

        <div class="form-section">
          <h3>Data & Privacy</h3>
          
          <div class="form-group">
            <label>Data Processing Agreement</label>
            <div class="agreement-box">
              <div class="agreement-content">
                <p>By proceeding with this onboarding, you agree to our Data Processing Agreement (DPA) which outlines how we process and protect your data in compliance with applicable data protection laws including GDPR, CCPA, and other relevant regulations.</p>
                <p>The DPA covers:</p>
                <ul>
                  <li>Scope and purpose of data processing</li>
                  <li>Data security measures</li>
                  <li>Data subject rights</li>
                  <li>Data breach notification procedures</li>
                  <li>Data retention and deletion policies</li>
                </ul>
                <p>For the complete DPA, please <a href="#" @click.prevent="viewFullDPA">click here</a>.</p>
              </div>
            </div>
            <div class="agreement-confirmation">
              <label class="checkbox-label">
                <input 
                  type="checkbox" 
                  v-model="customerData.agreements.dpa"
                  :class="{ 'error': validationErrors['agreements.dpa'] }"
                >
                I have read and agree to the Data Processing Agreement
              </label>
              <span v-if="validationErrors['agreements.dpa']" class="error-message">{{ validationErrors['agreements.dpa'] }}</span>
            </div>
          </div>

          <div class="form-group">
            <label>Terms of Service</label>
            <div class="agreement-confirmation">
              <label class="checkbox-label">
                <input 
                  type="checkbox" 
                  v-model="customerData.agreements.tos"
                  :class="{ 'error': validationErrors['agreements.tos'] }"
                >
                I have read and agree to the <a href="#" @click.prevent="viewTermsOfService">Terms of Service</a>
              </label>
              <span v-if="validationErrors['agreements.tos']" class="error-message">{{ validationErrors['agreements.tos'] }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 5: Review & Submit -->
      <div v-if="currentStepIndex === 4" class="wizard-step">
        <div class="review-section">
          <h3>Review Customer Information</h3>
          <p class="review-intro">Please review all information before submitting the onboarding request.</p>
          
          <div class="review-group">
            <h4>Company Information</h4>
            <div class="review-item">
              <span class="review-label">Company Name:</span>
              <span class="review-value">{{ customerData.companyName }}</span>
            </div>
            <div class="review-item">
              <span class="review-label">Industry:</span>
              <span class="review-value">{{ getIndustryName(customerData.industry) }}</span>
            </div>
            <div class="review-item">
              <span class="review-label">Company Size:</span>
              <span class="review-value">{{ getCompanySizeName(customerData.companySize) }}</span>
            </div>
            <div class="review-item" v-if="customerData.website">
              <span class="review-label">Website:</span>
              <span class="review-value">{{ customerData.website }}</span>
            </div>
          </div>
          
          <div class="review-group">
            <h4>Primary Contact</h4>
            <div class="review-item">
              <span class="review-label">Name:</span>
              <span class="review-value">{{ customerData.contactFirstName }} {{ customerData.contactLastName }}</span>
            </div>
            <div class="review-item">
              <span class="review-label">Email:</span>
              <span class="review-value">{{ customerData.contactEmail }}</span>
            </div>
            <div class="review-item">
              <span class="review-label">Phone:</span>
              <span class="review-value">{{ customerData.contactPhone }}</span>
            </div>
            <div class="review-item">
              <span class="review-label">Role:</span>
              <span class="review-value">{{ customerData.contactRole }}</span>
            </div>
          </div>
          
          <div class="review-group">
            <h4>Subscription & Services</h4>
            <div class="review-item">
              <span class="review-label">Plan:</span>
              <span class="review-value">{{ getSelectedPlanName() }}</span>
            </div>
            <div class="review-item">
              <span class="review-label">Billing Cycle:</span>
              <span class="review-value">{{ getBillingCycleName() }}</span>
            </div>
            <div class="review-item" v-if="customerData.additionalServices.length > 0">
              <span class="review-label">Additional Services:</span>
              <div class="review-value">
                <div v-for="serviceId in customerData.additionalServices" :key="serviceId" class="review-tag">
                  {{ getServiceName(serviceId) }}
                </div>
              </div>
            </div>
            <div class="review-item">
              <span class="review-label">Total:</span>
              <span class="review-value">${{ calculateTotal() }}/{{ customerData.billingCycle }}</span>
            </div>
          </div>
          
          <div class="review-group">
            <h4>Account Setup</h4>
            <div class="review-item">
              <span class="review-label">Account Name:</span>
              <span class="review-value">{{ customerData.accountName }}</span>
            </div>
            <div class="review-item">
              <span class="review-label">Username:</span>
              <span class="review-value">{{ customerData.username }}</span>
            </div>
            <div class="review-item" v-if="customerData.domain">
              <span class="review-label">Custom Domain:</span>
              <span class="review-value">{{ customerData.domain }}</span>
            </div>
            <div class="review-item">
              <span class="review-label">Initial Users:</span>
              <div class="review-value">
                <div v-for="(user, index) in customerData.initialUsers" :key="index" class="review-user">
                  {{ user.name }} ({{ getUserRoleName(user.role) }})
                </div>
              </div>
            </div>
          </div>
          
          <div class="review-group">
            <h4>Preferences & Settings</h4>
            <div class="review-item">
              <span class="review-label">Language:</span>
              <span class="review-value">{{ getLanguageName(customerData.preferences.language) }}</span>
            </div>
            <div class="review-item">
              <span class="review-label">Timezone:</span>
              <span class="review-value">{{ getTimezoneName(customerData.preferences.timezone) }}</span>
            </div>
            <div class="review-item" v-if="customerData.integrations.length > 0">
              <span class="review-label">Integrations:</span>
              <div class="review-value">
                <div v-for="integrationId in customerData.integrations" :key="integrationId" class="review-tag">
                  {{ getIntegrationName(integrationId) }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Wizard Footer -->
    <div class="wizard-footer">
      <div class="wizard-actions">
        <button 
          v-if="currentStepIndex > 0" 
          type="button" 
          class="btn btn-secondary" 
          @click="prevStep"
        >
          <i class="fas fa-arrow-left"></i> Back
        </button>
        <button 
          v-if="currentStepIndex < steps.length - 1" 
          type="button" 
          class="btn btn-primary" 
          @click="nextStep"
        >
          Next <i class="fas fa-arrow-right"></i>
        </button>
        <button 
          v-if="currentStepIndex === steps.length - 1" 
          type="button" 
          class="btn btn-success" 
          @click="submitOnboarding"
          :disabled="isSubmitting"
        >
          <span v-if="isSubmitting">
            <i class="fas fa-spinner fa-spin"></i> Submitting...
          </span>
          <span v-else>
            <i class="fas fa-check"></i> Complete Onboarding
          </span>
        </button>
      </div>
      <button 
        type="button" 
        class="btn btn-link cancel-btn" 
        @click="showCancelConfirmation = true"
      >
        Cancel
      </button>
    </div>

    <!-- Success Modal -->
    <div v-if="showSuccessModal" class="modal-overlay">
      <div class="modal-content success-modal">
        <div class="success-icon">
          <i class="fas fa-check-circle"></i>
        </div>
        <h3>Customer Onboarding Successful</h3>
        <p>{{ customerData.companyName }} has been successfully onboarded to our platform.</p>
        <p class="customer-id">Customer ID: {{ customerId }}</p>
        <div class="next-steps">
          <h4>Next Steps</h4>
          <ul class="next-steps-list">
            <li>
              <i class="fas fa-envelope"></i>
              <span>Welcome email sent to {{ customerData.contactEmail }}</span>
            </li>
            <li>
              <i class="fas fa-user-plus"></i>
              <span>User accounts are being created</span>
            </li>
            <li>
              <i class="fas fa-calendar-check"></i>
              <span>Schedule a kickoff call with the customer</span>
            </li>
          </ul>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-primary" @click="viewCustomerDashboard">View Customer Dashboard</button>
          <button type="button" class="btn btn-secondary" @click="closeSuccessModal">Return to Support Dashboard</button>
        </div>
      </div>
    </div>

    <!-- Cancel Confirmation Modal -->
    <div v-if="showCancelConfirmation" class="modal-overlay">
      <div class="modal-content cancel-modal">
        <h3>Cancel Onboarding?</h3>
        <p>Are you sure you want to cancel this customer onboarding? All entered information will be lost.</p>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" @click="showCancelConfirmation = false">Continue Onboarding</button>
          <button type="button" class="btn btn-danger" @click="cancelOnboarding">Cancel Onboarding</button>
        </div>
      </div>
    </div>

    <!-- DPA Modal -->
    <div v-if="showDpaModal" class="modal-overlay">
      <div class="modal-content dpa-modal">
        <div class="modal-header">
          <h3>Data Processing Agreement</h3>
          <button type="button" class="btn-icon close-btn" @click="showDpaModal = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <!-- Placeholder for DPA content -->
          <div class="dpa-content">
            <h4>Data Processing Agreement</h4>
            <p>This Data Processing Agreement ("DPA") forms part of the agreement between the Customer ("Data Controller") and AdSellers ("Data Processor") regarding the provision of services ("Services").</p>
            
            <h5>1. Definitions</h5>
            <p>"Personal Data" means any information relating to an identified or identifiable natural person.</p>
            <p>"Processing" means any operation performed on Personal Data, such as collection, recording, organization, structuring, storage, adaptation or alteration, retrieval, consultation, use, disclosure by transmission, dissemination or otherwise making available, alignment or combination, restriction, erasure or destruction.</p>
            
            <h5>2. Scope and Purpose</h5>
            <p>This DPA applies to the Processing of Personal Data by the Data Processor on behalf of the Data Controller in connection with the provision of Services.</p>
            <p>The Data Processor shall Process Personal Data only for the purpose of providing the Services and in accordance with the Data Controller's documented instructions.</p>
            
            <h5>3. Data Security</h5>
            <p>The Data Processor shall implement appropriate technical and organizational measures to ensure a level of security appropriate to the risk, including:</p>
            <ul>
              <li>Encryption of Personal Data</li>
              <li>Ability to ensure ongoing confidentiality, integrity, availability, and resilience of processing systems and services</li>
              <li>Ability to restore availability and access to Personal Data in a timely manner in the event of a physical or technical incident</li>
              <li>Process for regularly testing, assessing, and evaluating the effectiveness of technical and organizational measures</li>
            </ul>
            
            <!-- More sections would be included in a real DPA -->
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-primary" @click="showDpaModal = false">Close</button>
        </div>
      </div>
    </div>

    <!-- Terms of Service Modal -->
    <div v-if="showTosModal" class="modal-overlay">
      <div class="modal-content tos-modal">
        <div class="modal-header">
          <h3>Terms of Service</h3>
          <button type="button" class="btn-icon close-btn" @click="showTosModal = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <!-- Placeholder for Terms of Service content -->
          <div class="tos-content">
            <h4>Terms of Service</h4>
            <p>These Terms of Service ("Terms") govern your access to and use of AdSellers services ("Services"). By accessing or using the Services, you agree to be bound by these Terms.</p>
            
            <h5>1. Use of Services</h5>
            <p>You may use the Services only in compliance with these Terms and all applicable laws and regulations.</p>
            
            <h5>2. Account Registration</h5>
            <p>To access certain features of the Services, you may be required to register for an account. You must provide accurate, current, and complete information during the registration process and keep your account information up-to-date.</p>
            
            <h5>3. Fees and Payment</h5>
            <p>Certain Services may be provided on a fee basis. You agree to pay all fees associated with the Services you select. All fees are exclusive of taxes, which you are responsible for paying.</p>
            
            <h5>4. Intellectual Property Rights</h5>
            <p>The Services and their contents, features, and functionality are owned by AdSellers and are protected by copyright, trademark, and other intellectual property laws.</p>
            
            <!-- More sections would be included in real Terms of Service -->
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-primary" @click="showTosModal = false">Close</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { useNotificationStore } from '@/stores/notifications';
import { debounce } from 'lodash-es';

const props = defineProps({
  customerId: {
    type: String,
    default: ''
  },
  isEditing: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['close', 'onboarding-completed', 'view-customer']);

// Store
const notificationStore = useNotificationStore();

// State
const currentStepIndex = ref(0);
const validationErrors = ref({});
const isSubmitting = ref(false);
const showSuccessModal = ref(false);
const showCancelConfirmation = ref(false);
const showDpaModal = ref(false);
const showTosModal = ref(false);
const customerId = ref(props.customerId || '');
const isCheckingUsername = ref(false);
const usernameAvailable = ref(null);
const userValidationErrors = ref([]);

// Customer data
const customerData = ref({
  // Step 1: Customer Information
  companyName: '',
  industry: '',
  companySize: '',
  website: '',
  contactFirstName: '',
  contactLastName: '',
  contactEmail: '',
  contactPhone: '',
  contactRole: '',
  
  // Step 2: Subscription & Services
  subscriptionPlan: '',
  billingCycle: 'monthly',
  additionalServices: [],
  
  // Step 3: Account Setup
  accountName: '',
  username: '',
  domain: '',
  initialUsers: [
    { name: '', email: '', role: '', department: '' }
  ],
  
  // Step 4: Preferences & Settings
  preferences: {
    emailUpdates: true,
    serviceAlerts: true,
    marketingEmails: false,
    usageTips: true,
    language: 'en',
    timezone: ''
  },
  integrations: [],
  agreements: {
    dpa: false,
    tos: false
  }
});

// Wizard steps
const steps = [
  {
    label: 'Customer Information',
    description: 'Enter basic company and contact information'
  },
  {
    label: 'Subscription & Services',
    description: 'Select subscription plan and additional services'
  },
  {
    label: 'Account Setup',
    description: 'Set up account details and initial users'
  },
  {
    label: 'Preferences & Settings',
    description: 'Configure preferences and integration settings'
  },
  {
    label: 'Review & Submit',
    description: 'Review and confirm all information'
  }
];

// Reference data
const industries = [
  { id: 'retail', name: 'Retail & E-commerce' },
  { id: 'finance', name: 'Finance & Banking' },
  { id: 'healthcare', name: 'Healthcare & Medical' },
  { id: 'technology', name: 'Technology & Software' },
  { id: 'education', name: 'Education & Training' },
  { id: 'manufacturing', name: 'Manufacturing' },
  { id: 'hospitality', name: 'Hospitality & Tourism' },
  { id: 'media', name: 'Media & Entertainment' },
  { id: 'nonprofit', name: 'Nonprofit & NGO' },
  { id: 'realestate', name: 'Real Estate & Construction' },
  { id: 'other', name: 'Other' }
];

const companySizes = [
  { id: 'micro', name: '1-10 employees' },
  { id: 'small', name: '11-50 employees' },
  { id: 'medium', name: '51-200 employees' },
  { id: 'large', name: '201-1000 employees' },
  { id: 'enterprise', name: '1000+ employees' }
];

const subscriptionPlans = [
  { 
    id: 'starter', 
    name: 'Starter', 
    price: 199, 
    features: [
      'Up to 5 users',
      'Basic campaign management',
      'Standard reporting',
      'Email support'
    ]
  },
  { 
    id: 'professional', 
    name: 'Professional', 
    price: 499, 
    features: [
      'Up to 15 users',
      'Advanced campaign management',
      'Custom reporting',
      'Priority email & chat support',
      'API access'
    ]
  },
  { 
    id: 'enterprise', 
    name: 'Enterprise', 
    price: 999, 
    features: [
      'Unlimited users',
      'Enterprise campaign management',
      'Advanced analytics & reporting',
      'Dedicated account manager',
      'Phone, email & chat support',
      'Custom integrations',
      'SLA guarantees'
    ]
  }
];

const additionalServices = [
  { 
    id: 'training', 
    name: 'Training & Onboarding', 
    description: 'Personalized training sessions for your team', 
    price: '$299 one-time',
    icon: 'fas fa-graduation-cap'
  },
  { 
    id: 'strategy', 
    name: 'Campaign Strategy Consulting', 
    description: 'Expert advice on optimizing your campaigns', 
    price: '$499/month',
    icon: 'fas fa-chart-line'
  },
  { 
    id: 'creative', 
    name: 'Creative Services', 
    description: 'Professional ad design and copywriting', 
    price: '$399/month',
    icon: 'fas fa-paint-brush'
  },
  { 
    id: 'dedicated', 
    name: 'Dedicated Server', 
    description: 'Exclusive server resources for your account', 
    price: '$299/month',
    icon: 'fas fa-server'
  }
];

const userRoles = [
  { id: 'admin', name: 'Administrator' },
  { id: 'manager', name: 'Manager' },
  { id: 'analyst', name: 'Analyst' },
  { id: 'creator', name: 'Content Creator' },
  { id: 'viewer', name: 'Viewer' }
];

const availableIntegrations = [
  { 
    id: 'google', 
    name: 'Google Ads', 
    description: 'Connect your Google Ads account for seamless campaign management',
    icon: 'fab fa-google'
  },
  { 
    id: 'facebook', 
    name: 'Facebook & Instagram', 
    description: 'Integrate with Meta platforms for social media advertising',
    icon: 'fab fa-facebook'
  },
  { 
    id: 'tiktok', 
    name: 'TikTok Ads', 
    description: 'Connect to TikTok for Business for short-form video advertising',
    icon: 'fab fa-tiktok'
  },
  { 
    id: 'linkedin', 
    name: 'LinkedIn Ads', 
    description: 'Integrate with LinkedIn Marketing Solutions for B2B advertising',
    icon: 'fab fa-linkedin'
  },
  { 
    id: 'analytics', 
    name: 'Google Analytics', 
    description: 'Connect your analytics for comprehensive performance tracking',
    icon: 'fas fa-chart-bar'
  },
  { 
    id: 'crm', 
    name: 'CRM Integration', 
    description: 'Connect with popular CRM platforms (Salesforce, HubSpot, etc.)',
    icon: 'fas fa-users'
  }
];

const timezones = [
  { value: 'UTC-12:00', label: '(UTC-12:00) International Date Line West' },
  { value: 'UTC-11:00', label: '(UTC-11:00) Coordinated Universal Time-11' },
  { value: 'UTC-10:00', label: '(UTC-10:00) Hawaii' },
  { value: 'UTC-09:00', label: '(UTC-09:00) Alaska' },
  { value: 'UTC-08:00', label: '(UTC-08:00) Pacific Time (US & Canada)' },
  { value: 'UTC-07:00', label: '(UTC-07:00) Mountain Time (US & Canada)' },
  { value: 'UTC-06:00', label: '(UTC-06:00) Central Time (US & Canada)' },
  { value: 'UTC-05:00', label: '(UTC-05:00) Eastern Time (US & Canada)' },
  { value: 'UTC-04:00', label: '(UTC-04:00) Atlantic Time (Canada)' },
  { value: 'UTC-03:00', label: '(UTC-03:00) Brasilia' },
  { value: 'UTC-02:00', label: '(UTC-02:00) Coordinated Universal Time-02' },
  { value: 'UTC-01:00', label: '(UTC-01:00) Azores' },
  { value: 'UTC+00:00', label: '(UTC+00:00) London, Dublin, Lisbon' },
  { value: 'UTC+01:00', label: '(UTC+01:00) Berlin, Paris, Rome, Madrid' },
  { value: 'UTC+02:00', label: '(UTC+02:00) Athens, Istanbul, Cairo' },
  { value: 'UTC+03:00', label: '(UTC+03:00) Moscow, Riyadh, Nairobi' },
  { value: 'UTC+04:00', label: '(UTC+04:00) Dubai, Baku' },
  { value: 'UTC+05:00', label: '(UTC+05:00) Islamabad, Karachi' },
  { value: 'UTC+05:30', label: '(UTC+05:30) New Delhi, Mumbai' },
  { value: 'UTC+06:00', label: '(UTC+06:00) Dhaka, Almaty' },
  { value: 'UTC+07:00', label: '(UTC+07:00) Bangkok, Jakarta' },
  { value: 'UTC+08:00', label: '(UTC+08:00) Beijing, Singapore, Hong Kong' },
  { value: 'UTC+09:00', label: '(UTC+09:00) Tokyo, Seoul' },
  { value: 'UTC+10:00', label: '(UTC+10:00) Sydney, Melbourne' },
  { value: 'UTC+11:00', label: '(UTC+11:00) Noumea, Solomon Islands' },
  { value: 'UTC+12:00', label: '(UTC+12:00) Auckland, Fiji' }
];

// Computed
const currentStep = computed(() => steps[currentStepIndex.value]);

// Methods
const nextStep = () => {
  if (validateCurrentStep()) {
    currentStepIndex.value++;
    window.scrollTo(0, 0);
  }
};

const prevStep = () => {
  currentStepIndex.value--;
  window.scrollTo(0, 0);
};

const validateCurrentStep = () => {
  validationErrors.value = {};
  userValidationErrors.value = [];
  
  if (currentStepIndex.value === 0) {
    // Validate Customer Information
    if (!customerData.value.companyName) {
      validationErrors.value.companyName = 'Company name is required';
    }
    if (!customerData.value.industry) {
      validationErrors.value.industry = 'Please select an industry';
    }
    if (!customerData.value.companySize) {
      validationErrors.value.companySize = 'Please select company size';
    }
    if (customerData.value.website && !isValidUrl(customerData.value.website)) {
      validationErrors.value.website = 'Please enter a valid URL';
    }
    if (!customerData.value.contactFirstName) {
      validationErrors.value.contactFirstName = 'First name is required';
    }
    if (!customerData.value.contactLastName) {
      validationErrors.value.contactLastName = 'Last name is required';
    }
    if (!customerData.value.contactEmail) {
      validationErrors.value.contactEmail = 'Email is required';
    } else if (!isValidEmail(customerData.value.contactEmail)) {
      validationErrors.value.contactEmail = 'Please enter a valid email address';
    }
    if (!customerData.value.contactPhone) {
      validationErrors.value.contactPhone = 'Phone number is required';
    }
    if (!customerData.value.contactRole) {
      validationErrors.value.contactRole = 'Role is required';
    }
  } else if (currentStepIndex.value === 1) {
    // Validate Subscription & Services
    if (!customerData.value.subscriptionPlan) {
      validationErrors.value.subscriptionPlan = 'Please select a subscription plan';
    }
    if (!customerData.value.billingCycle) {
      validationErrors.value.billingCycle = 'Please select a billing cycle';
    }
  } else if (currentStepIndex.value === 2) {
    // Validate Account Setup
    if (!customerData.value.accountName) {
      validationErrors.value.accountName = 'Account name is required';
    }
    if (!customerData.value.username) {
      validationErrors.value.username = 'Username is required';
    } else if (usernameAvailable === false) {
      validationErrors.value.username = 'This username is already taken';
    }
    
    // Validate initial users
    customerData.value.initialUsers.forEach((user, index) => {
      const errors = {};
      
      if (!user.name) {
        errors.name = 'Name is required';
      }
      if (!user.email) {
        errors.email = 'Email is required';
      } else if (!isValidEmail(user.email)) {
        errors.email = 'Please enter a valid email address';
      }
      if (!user.role) {
        errors.role = 'Please select a role';
      }
      
      if (Object.keys(errors).length > 0) {
        userValidationErrors.value[index] = errors;
      }
    });
  } else if (currentStepIndex.value === 3) {
    // Validate Preferences & Settings
    if (!customerData.value.preferences.timezone) {
      validationErrors.value['preferences.timezone'] = 'Please select a timezone';
    }
    if (!customerData.value.agreements.dpa) {
      validationErrors.value['agreements.dpa'] = 'You must agree to the Data Processing Agreement';
    }
    if (!customerData.value.agreements.tos) {
      validationErrors.value['agreements.tos'] = 'You must agree to the Terms of Service';
    }
  }
  
  return Object.keys(validationErrors.value).length === 0 && userValidationErrors.value.every(errors => !errors || Object.keys(errors).length === 0);
};

const isValidEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

const isValidUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch (e) {
    return false;
  }
};

const selectPlan = (planId) => {
  customerData.value.subscriptionPlan = planId;
};

const toggleService = (serviceId) => {
  const index = customerData.value.additionalServices.indexOf(serviceId);
  if (index === -1) {
    customerData.value.additionalServices.push(serviceId);
  } else {
    customerData.value.additionalServices.splice(index, 1);
  }
};

const toggleIntegration = (integrationId) => {
  const index = customerData.value.integrations.indexOf(integrationId);
  if (index === -1) {
    customerData.value.integrations.push(integrationId);
  } else {
    customerData.value.integrations.splice(index, 1);
  }
};

const getSelectedPlanName = () => {
  const plan = subscriptionPlans.find(p => p.id === customerData.value.subscriptionPlan);
  return plan ? plan.name : 'No plan selected';
};

const getSelectedPlanPrice = () => {
  const plan = subscriptionPlans.find(p => p.id === customerData.value.subscriptionPlan);
  return plan ? `$${plan.price}` : '$0';
};

const getBillingCycleName = () => {
  const cycles = {
    monthly: 'Monthly',
    quarterly: 'Quarterly (5% discount)',
    annual: 'Annual (15% discount)'
  };
  return cycles[customerData.value.billingCycle] || 'Monthly';
};

const getBillingCycleDiscount = () => {
  const discounts = {
    quarterly: '5%',
    annual: '15%'
  };
  return discounts[customerData.value.billingCycle] || '0%';
};

const getDiscountAmount = () => {
  if (!customerData.value.subscriptionPlan) return 0;
  
  const plan = subscriptionPlans.find(p => p.id === customerData.value.subscriptionPlan);
  if (!plan) return 0;
  
  const discountRates = {
    quarterly: 0.05,
    annual: 0.15
  };
  
  const discountRate = discountRates[customerData.value.billingCycle] || 0;
  return Math.round(plan.price * discountRate);
};

const getServiceName = (serviceId) => {
  const service = additionalServices.find(s => s.id === serviceId);
  return service ? service.name : 'Unknown service';
};

const getServicePrice = (serviceId) => {
  const service = additionalServices.find(s => s.id === serviceId);
  return service ? service.price : '$0';
};

const calculateTotal = () => {
  if (!customerData.value.subscriptionPlan) return 0;
  
  const plan = subscriptionPlans.find(p => p.id === customerData.value.subscriptionPlan);
  if (!plan) return 0;
  
  let total = plan.price;
  
  // Apply discount
  total -= getDiscountAmount();
  
  // Add additional services (simplified calculation)
  customerData.value.additionalServices.forEach(serviceId => {
    const service = additionalServices.find(s => s.id === serviceId);
    if (service && service.id === 'training') {
      // One-time fee, not included in recurring total
    } else if (service) {
      // Extract numeric value from price string (e.g. "$499/month" -> 499)
      const priceMatch = service.price.match(/\$([0-9]+)/);
      if (priceMatch && priceMatch[1]) {
        total += parseInt(priceMatch[1]);
      }
    }
  });
  
  return total;
};

const getIndustryName = (industryId) => {
  const industry = industries.find(i => i.id === industryId);
  return industry ? industry.name : 'Unknown';
};

const getCompanySizeName = (sizeId) => {
  const size = companySizes.find(s => s.id === sizeId);
  return size ? size.name : 'Unknown';
};

const getUserRoleName = (roleId) => {
  const role = userRoles.find(r => r.id === roleId);
  return role ? role.name : 'Unknown';
};

const getLanguageName = (langCode) => {
  const languages = {
    en: 'English',
    es: 'Spanish',
    fr: 'French',
    de: 'German',
    pt: 'Portuguese',
    ar: 'Arabic'
  };
  return languages[langCode] || 'Unknown';
};

const getTimezoneName = (timezoneValue) => {
  const timezone = timezones.find(t => t.value === timezoneValue);
  return timezone ? timezone.label : 'Unknown';
};

const getIntegrationName = (integrationId) => {
  const integration = availableIntegrations.find(i => i.id === integrationId);
  return integration ? integration.name : 'Unknown';
};

const addUser = () => {
  if (customerData.value.initialUsers.length < 5) {
    customerData.value.initialUsers.push({ name: '', email: '', role: '', department: '' });
  }
};

const removeUser = (index) => {
  customerData.value.initialUsers.splice(index, 1);
};

const getUserValidationError = (index, field) => {
  return userValidationErrors.value[index] && userValidationErrors.value[index][field];
};

const checkUsernameAvailability = debounce(async () => {
  if (!customerData.value.username) {
    usernameAvailable.value = null;
    return;
  }
  
  isCheckingUsername.value = true;
  
  // Simulate API call to check username availability
  setTimeout(() => {
    // For demo purposes, usernames containing 'admin' or 'test' are considered taken
    usernameAvailable.value = !(/admin|test/i.test(customerData.value.username));
    isCheckingUsername.value = false;
  }, 800);
}, 500);

const viewFullDPA = () => {
  showDpaModal.value = true;
};

const viewTermsOfService = () => {
  showTosModal.value = true;
};

const submitOnboarding = async () => {
  if (!validateCurrentStep()) {
    return;
  }
  
  isSubmitting.value = true;
  
  // Simulate API call to submit onboarding data
  setTimeout(() => {
    isSubmitting.value = false;
    
    // Generate a mock customer ID if not provided
    if (!customerId.value) {
      customerId.value = 'CUST-' + Math.floor(100000 + Math.random() * 900000);
    }
    
    showSuccessModal.value = true;
    
    // Show success notification
    notificationStore.add({
      type: 'success',
      title: 'Customer Onboarded',
      message: `${customerData.value.companyName} has been successfully onboarded.`,
      timeout: 5000
    });
  }, 2000);
};

const viewCustomerDashboard = () => {
  emit('view-customer', customerId.value);
  closeSuccessModal();
};

const closeSuccessModal = () => {
  showSuccessModal.value = false;
  emit('onboarding-completed', customerId.value);
  emit('close');
};

const cancelOnboarding = () => {
  showCancelConfirmation.value = false;
  emit('close');
};

// Watch for company name changes to suggest account name
watch(() => customerData.value.companyName, (newName) => {
  if (newName && !customerData.value.accountName) {
    // Convert company name to a suitable account name (lowercase, no spaces)
    customerData.value.accountName = newName.toLowerCase().replace(/[^a-z0-9]/gi, '');
  }
});

// Watch for contact email changes to suggest username
watch(() => customerData.value.contactEmail, (newEmail) => {
  if (newEmail && !customerData.value.username) {
    // Use the part before @ as username suggestion
    const emailParts = newEmail.split('@');
    if (emailParts.length > 0) {
      customerData.value.username = emailParts[0].toLowerCase();
      checkUsernameAvailability();
    }
  }
});
</script>

<style scoped>
.onboarding-wizard {
  display: flex;
  flex-direction: column;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  max-width: 1200px;
  margin: 0 auto;
  overflow: hidden;
}

/* Wizard Header */
.wizard-header {
  padding: 24px 32px;
  background-color: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
}

.wizard-header h2 {
  margin: 0 0 8px;
  font-size: 24px;
  color: #2c3e50;
}

.wizard-description {
  margin: 0 0 24px;
  color: #6c757d;
  font-size: 16px;
}

.wizard-progress {
  display: flex;
  position: relative;
  margin-top: 20px;
  padding: 0 40px;
}

.progress-line {
  position: absolute;
  top: 16px;
  left: 0;
  right: 0;
  height: 2px;
  background-color: #e9ecef;
  z-index: 1;
}

.progress-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  position: relative;
  z-index: 2;
}

.step-indicator {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: #fff;
  border: 2px solid #ced4da;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  color: #6c757d;
  margin-bottom: 8px;
  transition: all 0.3s ease;
}

.step-label {
  font-size: 14px;
  color: #6c757d;
  text-align: center;
  max-width: 120px;
  transition: all 0.3s ease;
}

.progress-step.active .step-indicator {
  border-color: #4361ee;
  background-color: #4361ee;
  color: #fff;
}

.progress-step.active .step-label {
  color: #4361ee;
  font-weight: 600;
}

.progress-step.completed .step-indicator {
  border-color: #4361ee;
  background-color: #4361ee;
  color: #fff;
}

.step-check {
  font-size: 14px;
}

/* Wizard Content */
.wizard-content {
  padding: 32px;
  flex: 1;
  overflow-y: auto;
}

.wizard-step {
  animation: fadeIn 0.3s ease-in-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.form-section {
  margin-bottom: 32px;
  padding: 24px;
  background-color: #f8f9fa;
  border-radius: 8px;
}

.form-section h3 {
  margin-top: 0;
  margin-bottom: 20px;
  font-size: 18px;
  color: #2c3e50;
  border-bottom: 1px solid #e9ecef;
  padding-bottom: 12px;
}

.form-group {
  margin-bottom: 20px;
}

.form-row {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
}

.form-row .form-group {
  flex: 1;
  margin-bottom: 0;
}

label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #495057;
}

.required {
  color: #dc3545;
}

.form-control {
  width: 100%;
  padding: 10px 12px;
  font-size: 16px;
  border: 1px solid #ced4da;
  border-radius: 4px;
  transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
}

.form-control:focus {
  border-color: #4361ee;
  outline: 0;
  box-shadow: 0 0 0 0.2rem rgba(67, 97, 238, 0.25);
}

.form-control.error {
  border-color: #dc3545;
}

.error-message {
  display: block;
  color: #dc3545;
  font-size: 14px;
  margin-top: 5px;
}

.form-hint {
  display: block;
  color: #6c757d;
  font-size: 14px;
  margin-top: 5px;
}

/* Plan Selection */
.plan-selection {
  display: flex;
  gap: 16px;
  margin-top: 16px;
}

.plan-option {
  flex: 1;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.plan-option:hover {
  border-color: #4361ee;
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.plan-option.selected {
  border-color: #4361ee;
  background-color: rgba(67, 97, 238, 0.05);
}

.plan-header {
  margin-bottom: 16px;
}

.plan-name {
  font-size: 18px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 8px;
}

.plan-price {
  font-size: 24px;
  font-weight: 700;
  color: #4361ee;
}

.currency {
  font-size: 16px;
  vertical-align: top;
}

.period {
  font-size: 14px;
  color: #6c757d;
  font-weight: normal;
}

.plan-features {
  margin-bottom: 16px;
}

.plan-feature {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
  color: #495057;
}

.plan-feature i {
  color: #4361ee;
  margin-right: 8px;
  font-size: 14px;
}

.plan-footer {
  text-align: center;
}

.plan-select-btn {
  display: inline-block;
  padding: 8px 16px;
  background-color: #4361ee;
  color: #fff;
  border-radius: 4px;
  font-weight: 500;
  transition: background-color 0.3s ease;
}

.plan-option:not(.selected) .plan-select-btn {
  background-color: #e9ecef;
  color: #495057;
}

/* Radio and Checkbox Groups */
.radio-group, .checkbox-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 8px;
}

.radio-label, .checkbox-label {
  display: flex;
  align-items: center;
  cursor: pointer;
  font-weight: normal;
}

.radio-label input, .checkbox-label input {
  margin-right: 10px;
}

/* Services Selection */
.services-selection {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 16px;
}

.service-option {
  display: flex;
  align-items: center;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.service-option:hover {
  border-color: #4361ee;
  background-color: rgba(67, 97, 238, 0.02);
}

.service-option.selected {
  border-color: #4361ee;
  background-color: rgba(67, 97, 238, 0.05);
}

.service-icon {
  width: 48px;
  height: 48px;
  background-color: #e9ecef;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  color: #4361ee;
  font-size: 20px;
}

.service-details {
  flex: 1;
}

.service-name {
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 4px;
}

.service-description {
  color: #6c757d;
  font-size: 14px;
  margin-bottom: 4px;
}

.service-price {
  color: #4361ee;
  font-weight: 500;
}

.service-checkbox {
  margin-left: 16px;
  font-size: 20px;
  color: #4361ee;
}

.service-checkbox .fa-circle {
  color: #ced4da;
}

/* Billing Summary */
.billing-summary {
  background-color: #fff;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 20px;
  margin-top: 16px;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e9ecef;
}

.summary-item:last-child {
  border-bottom: none;
}

.summary-label {
  font-weight: 500;
  color: #495057;
}

.summary-value {
  flex: 1;
  padding: 0 16px;
  color: #6c757d;
}

.summary-price {
  font-weight: 500;
  color: #2c3e50;
  text-align: right;
}

.summary-item.discount .summary-price {
  color: #28a745;
}

.summary-total {
  display: flex;
  justify-content: space-between;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 2px solid #e9ecef;
  font-weight: 700;
}

.summary-total .summary-label,
.summary-total .summary-price {
  color: #4361ee;
  font-size: 18px;
}

/* User Accounts */
.user-accounts {
  margin-top: 16px;
}

.user-account-item {
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 16px;
}

.user-account-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.user-account-header h4 {
  margin: 0;
  font-size: 16px;
  color: #2c3e50;
}

/* Input with Status */
.input-with-status {
  position: relative;
  display: flex;
  align-items: center;
}

.input-with-status .form-control {
  padding-right: 40px;
}

.input-status {
  position: absolute;
  right: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
}

.input-status.checking .spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(67, 97, 238, 0.2);
  border-top-color: #4361ee;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.input-status.available {
  color: #28a745;
}

.input-status.unavailable {
  color: #dc3545;
}

/* Integration Options */
.integration-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 16px;
}

.integration-option {
  display: flex;
  align-items: center;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.integration-option:hover {
  border-color: #4361ee;
  background-color: rgba(67, 97, 238, 0.02);
}

.integration-option.selected {
  border-color: #4361ee;
  background-color: rgba(67, 97, 238, 0.05);
}

.integration-icon {
  width: 40px;
  height: 40px;
  background-color: #e9ecef;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  color: #4361ee;
  font-size: 18px;
}

.integration-details {
  flex: 1;
}

.integration-name {
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 4px;
}

.integration-description {
  color: #6c757d;
  font-size: 14px;
}

.integration-toggle {
  margin-left: 16px;
}

.toggle-switch {
  width: 40px;
  height: 20px;
  background-color: #ced4da;
  border-radius: 10px;
  position: relative;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.toggle-slider {
  width: 16px;
  height: 16px;
  background-color: #fff;
  border-radius: 50%;
  position: absolute;
  top: 2px;
  left: 2px;
  transition: transform 0.3s ease;
}

.toggle-slider.active {
  transform: translateX(20px);
}

.toggle-switch .toggle-slider.active {
  background-color: #fff;
}

.integration-option.selected .toggle-switch {
  background-color: #4361ee;
}

/* Agreement Box */
.agreement-box {
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
  max-height: 200px;
  overflow-y: auto;
  background-color: #fff;
}

.agreement-content {
  color: #495057;
  font-size: 14px;
  line-height: 1.5;
}

.agreement-content h5 {
  margin-top: 16px;
  margin-bottom: 8px;
  font-size: 16px;
}

.agreement-content p {
  margin-bottom: 12px;
}

.agreement-content ul {
  margin-bottom: 12px;
  padding-left: 20px;
}

.agreement-content a {
  color: #4361ee;
  text-decoration: none;
}

.agreement-content a:hover {
  text-decoration: underline;
}

.agreement-confirmation {
  margin-top: 12px;
}

/* Review Section */
.review-section {
  padding: 24px;
  background-color: #f8f9fa;
  border-radius: 8px;
}

.review-intro {
  margin-bottom: 24px;
  color: #6c757d;
}

.review-group {
  margin-bottom: 32px;
  background-color: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.review-group h4 {
  margin-top: 0;
  margin-bottom: 16px;
  font-size: 16px;
  color: #2c3e50;
  border-bottom: 1px solid #e9ecef;
  padding-bottom: 8px;
}

.review-item {
  display: flex;
  margin-bottom: 12px;
}

.review-label {
  width: 150px;
  font-weight: 500;
  color: #6c757d;
}

.review-value {
  flex: 1;
  color: #2c3e50;
}

.review-tag {
  display: inline-block;
  background-color: #e9ecef;
  color: #495057;
  padding: 4px 8px;
  border-radius: 4px;
  margin-right: 8px;
  margin-bottom: 8px;
  font-size: 14px;
}

.review-user {
  margin-bottom: 8px;
}

/* Wizard Footer */
.wizard-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px 32px;
  background-color: #f8f9fa;
  border-top: 1px solid #e9ecef;
}

.wizard-actions {
  display: flex;
  gap: 12px;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 10px 20px;
  font-size: 16px;
  font-weight: 500;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: none;
}

.btn i {
  margin-right: 8px;
}

.btn i:last-child {
  margin-right: 0;
  margin-left: 8px;
}

.btn-primary {
  background-color: #4361ee;
  color: #fff;
}

.btn-primary:hover {
  background-color: #3a56d4;
}

.btn-secondary {
  background-color: #6c757d;
  color: #fff;
}

.btn-secondary:hover {
  background-color: #5a6268;
}

.btn-success {
  background-color: #28a745;
  color: #fff;
}

.btn-success:hover {
  background-color: #218838;
}

.btn-danger {
  background-color: #dc3545;
  color: #fff;
}

.btn-danger:hover {
  background-color: #c82333;
}

.btn-outline {
  background-color: transparent;
  border: 1px solid #ced4da;
  color: #495057;
}

.btn-outline:hover {
  background-color: #f8f9fa;
}

.btn-link {
  background-color: transparent;
  color: #6c757d;
  text-decoration: none;
  padding: 10px;
}

.btn-link:hover {
  color: #4361ee;
  text-decoration: underline;
}

.btn-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 4px;
  background-color: transparent;
  border: none;
  color: #6c757d;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-icon:hover {
  background-color: #f8f9fa;
  color: #4361ee;
}

.btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.cancel-btn {
  color: #6c757d;
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.3s ease-in-out;
}

.modal-content {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  animation: slideIn 0.3s ease-in-out;
}

@keyframes slideIn {
  from { transform: translateY(20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #e9ecef;
}

.modal-header h3 {
  margin: 0;
  font-size: 20px;
  color: #2c3e50;
}

.modal-body {
  padding: 20px;
  max-height: 60vh;
  overflow-y: auto;
}

.modal-footer {
  padding: 20px;
  border-top: 1px solid #e9ecef;
  display: flex;
  justify-content: flex-end;
}

.close-btn {
  font-size: 18px;
}

/* Success Modal */
.success-modal {
  text-align: center;
  padding: 32px;
}

.success-icon {
  font-size: 64px;
  color: #28a745;
  margin-bottom: 24px;
}

.success-modal h3 {
  margin-top: 0;
  margin-bottom: 16px;
  color: #2c3e50;
}

.success-modal p {
  margin-bottom: 24px;
  color: #6c757d;
}

.customer-id {
  display: inline-block;
  background-color: #f8f9fa;
  padding: 8px 16px;
  border-radius: 4px;
  font-family: monospace;
  margin-bottom: 24px;
}

.next-steps {
  text-align: left;
  margin-bottom: 24px;
}

.next-steps h4 {
  margin-top: 0;
  margin-bottom: 16px;
  color: #2c3e50;
}

.next-steps-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.next-steps-list li {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
  color: #495057;
}

.next-steps-list li i {
  color: #4361ee;
  margin-right: 12px;
  font-size: 16px;
}

.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}

/* Cancel Modal */
.cancel-modal {
  text-align: center;
  padding: 32px;
}

.cancel-modal h3 {
  margin-top: 0;
  margin-bottom: 16px;
  color: #2c3e50;
}

.cancel-modal p {
  margin-bottom: 24px;
  color: #6c757d;
}

/* DPA and TOS Modals */
.dpa-modal, .tos-modal {
  max-width: 700px;
}

.dpa-content, .tos-content {
  color: #495057;
  line-height: 1.6;
}

.dpa-content h4, .tos-content h4 {
  margin-top: 0;
  margin-bottom: 16px;
  color: #2c3e50;
}

.dpa-content h5, .tos-content h5 {
  margin-top: 24px;
  margin-bottom: 12px;
  color: #2c3e50;
}

.dpa-content p, .tos-content p {
  margin-bottom: 16px;
}

.dpa-content ul, .tos-content ul {
  margin-bottom: 16px;
  padding-left: 20px;
}

/* Responsive Adjustments */
@media (max-width: 992px) {
  .plan-selection {
    flex-direction: column;
  }
  
  .form-row {
    flex-direction: column;
    gap: 20px;
  }
  
  .review-item {
    flex-direction: column;
  }
  
  .review-label {
    width: 100%;
    margin-bottom: 4px;
  }
}

@media (max-width: 768px) {
  .wizard-progress {
    padding: 0;
  }
  
  .step-label {
    font-size: 12px;
  }
  
  .wizard-content {
    padding: 20px;
  }
  
  .form-section {
    padding: 16px;
  }
  
  .wizard-footer {
    flex-direction: column-reverse;
    gap: 16px;
  }
  
  .wizard-actions {
    width: 100%;
  }
  
  .btn {
    flex: 1;
  }
  
  .modal-content {
    width: 90%;
  }
}

@media (max-width: 576px) {
  .wizard-header {
    padding: 16px;
  }
  
  .wizard-header h2 {
    font-size: 20px;
  }
  
  .step-indicator {
    width: 28px;
    height: 28px;
    font-size: 14px;
  }
  
  .step-label {
    font-size: 10px;
    max-width: 80px;
  }
  
  .form-section h3 {
    font-size: 16px;
  }
  
  .modal-actions {
    flex-direction: column;
  }
}
</style>


