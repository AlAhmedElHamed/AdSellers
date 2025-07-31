<template>
  <div class="client-onboarding-wizard">
    <!-- Wizard Header -->
    <div class="wizard-header bg-white border-b border-gray-200 px-6 py-4">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-xl font-semibold text-gray-900">Client Onboarding</h2>
          <p class="text-sm text-gray-600 mt-1">Set up a new client account and configure services</p>
        </div>
        <button @click="$emit('close')" class="text-gray-400 hover:text-gray-600">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
      </div>
      
      <!-- Progress Steps -->
      <div class="mt-6">
        <div class="flex items-center">
          <div v-for="(step, index) in steps" :key="index" class="flex items-center">
            <div class="flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium"
                 :class="getStepClass(index)">
              <span v-if="index < currentStep">✓</span>
              <span v-else>{{ index + 1 }}</span>
            </div>
            <div v-if="index < steps.length - 1" class="flex-1 h-0.5 mx-4"
                 :class="index < currentStep ? 'bg-blue-500' : 'bg-gray-200'"></div>
          </div>
        </div>
        <div class="flex justify-between mt-2">
          <span v-for="(step, index) in steps" :key="index" 
                class="text-xs font-medium"
                :class="index <= currentStep ? 'text-blue-600' : 'text-gray-500'">
            {{ step.title }}
          </span>
        </div>
      </div>
    </div>

    <!-- Wizard Content -->
    <div class="wizard-content p-6">
      <!-- Step 1: Client Information -->
      <div v-if="currentStep === 0" class="step-content">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Client Information</h3>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Company Details -->
          <div class="space-y-4">
            <h4 class="font-medium text-gray-900">Company Details</h4>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Company Name *</label>
              <input v-model="clientData.companyName" type="text" required
                     class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                     placeholder="Enter company name">
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Industry</label>
              <select v-model="clientData.industry" 
                      class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">Select industry</option>
                <option v-for="industry in industries" :key="industry" :value="industry">
                  {{ industry }}
                </option>
              </select>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Company Size</label>
              <select v-model="clientData.companySize" 
                      class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">Select company size</option>
                <option value="startup">Startup (1-10 employees)</option>
                <option value="small">Small (11-50 employees)</option>
                <option value="medium">Medium (51-200 employees)</option>
                <option value="large">Large (201-1000 employees)</option>
                <option value="enterprise">Enterprise (1000+ employees)</option>
              </select>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Website</label>
              <input v-model="clientData.website" type="url"
                     class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                     placeholder="https://example.com">
            </div>
          </div>
          
          <!-- Primary Contact -->
          <div class="space-y-4">
            <h4 class="font-medium text-gray-900">Primary Contact</h4>
            
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
                <input v-model="clientData.contact.firstName" type="text" required
                       class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                       placeholder="First name">
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
                <input v-model="clientData.contact.lastName" type="text" required
                       class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                       placeholder="Last name">
              </div>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Email *</label>
              <input v-model="clientData.contact.email" type="email" required
                     class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                     placeholder="contact@company.com">
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input v-model="clientData.contact.phone" type="tel"
                     class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                     placeholder="+1 (555) 123-4567">
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Job Title</label>
              <input v-model="clientData.contact.jobTitle" type="text"
                     class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                     placeholder="Marketing Director">
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Time Zone</label>
              <select v-model="clientData.contact.timezone" 
                      class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">Select timezone</option>
                <option v-for="tz in timezones" :key="tz.value" :value="tz.value">
                  {{ tz.label }}
                </option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 2: Service Configuration -->
      <div v-if="currentStep === 1" class="step-content">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Service Configuration</h3>
        
        <!-- Service Package Selection -->
        <div class="mb-6">
          <h4 class="font-medium text-gray-900 mb-3">Select Service Package</h4>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div v-for="package_ in servicePackages" :key="package_.id" 
                 class="border border-gray-200 rounded-lg p-4 cursor-pointer transition-all"
                 :class="selectedPackage === package_.id ? 'border-blue-500 bg-blue-50' : 'hover:border-gray-300'"
                 @click="selectPackage(package_.id)">
              <div class="flex items-center justify-between mb-2">
                <h5 class="font-medium text-gray-900">{{ package_.name }}</h5>
                <input :value="package_.id" v-model="selectedPackage" type="radio" 
                       class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300">
              </div>
              <p class="text-sm text-gray-600 mb-3">{{ package_.description }}</p>
              <div class="text-lg font-semibold text-blue-600 mb-2">${{ package_.price }}/month</div>
              <ul class="text-xs text-gray-500 space-y-1">
                <li v-for="feature in package_.features" :key="feature" class="flex items-center">
                  <svg class="w-3 h-3 text-green-500 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                  </svg>
                  {{ feature }}
                </li>
              </ul>
            </div>
          </div>
        </div>
        
        <!-- Additional Services -->
        <div class="mb-6">
          <h4 class="font-medium text-gray-900 mb-3">Additional Services</h4>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div v-for="service in additionalServices" :key="service.id" 
                 class="border border-gray-200 rounded-lg p-4">
              <div class="flex items-center justify-between">
                <div class="flex items-center">
                  <input :id="service.id" v-model="selectedAdditionalServices" 
                         :value="service.id" type="checkbox" 
                         class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded">
                  <div class="ml-3">
                    <label :for="service.id" class="font-medium text-gray-900 cursor-pointer">
                      {{ service.name }}
                    </label>
                    <p class="text-sm text-gray-600">{{ service.description }}</p>
                  </div>
                </div>
                <div class="text-sm font-medium text-gray-900">
                  +${{ service.price }}/month
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Platform Integrations -->
        <div>
          <h4 class="font-medium text-gray-900 mb-3">Platform Integrations</h4>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div v-for="platform in platforms" :key="platform.id" 
                 class="border border-gray-200 rounded-lg p-3 text-center cursor-pointer transition-all"
                 :class="selectedPlatforms.includes(platform.id) ? 'border-blue-500 bg-blue-50' : 'hover:border-gray-300'"
                 @click="togglePlatform(platform.id)">
              <div class="w-8 h-8 mx-auto mb-2 bg-gray-100 rounded flex items-center justify-center">
                <span class="text-xs font-medium">{{ platform.name.charAt(0) }}</span>
              </div>
              <div class="text-sm font-medium text-gray-900">{{ platform.name }}</div>
              <div class="text-xs text-gray-500">{{ platform.type }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 3: Account Setup -->
      <div v-if="currentStep === 2" class="step-content">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Account Setup</h3>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Account Configuration -->
          <div class="space-y-4">
            <h4 class="font-medium text-gray-900">Account Configuration</h4>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Account Manager</label>
              <select v-model="accountSetup.accountManager" 
                      class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">Select account manager</option>
                <option v-for="manager in accountManagers" :key="manager.id" :value="manager.id">
                  {{ manager.name }}
                </option>
              </select>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Project Start Date</label>
              <input v-model="accountSetup.startDate" type="date"
                     class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Billing Cycle</label>
              <select v-model="accountSetup.billingCycle" 
                      class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="annually">Annually</option>
              </select>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Contract Duration</label>
              <select v-model="accountSetup.contractDuration" 
                      class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="3">3 months</option>
                <option value="6">6 months</option>
                <option value="12">12 months</option>
                <option value="24">24 months</option>
              </select>
            </div>
          </div>
          
          <!-- Communication Preferences -->
          <div class="space-y-4">
            <h4 class="font-medium text-gray-900">Communication Preferences</h4>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Reporting Frequency</label>
              <div class="space-y-2">
                <label class="flex items-center">
                  <input v-model="accountSetup.reportingFrequency" value="weekly" type="radio" 
                         class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300">
                  <span class="ml-2 text-sm text-gray-700">Weekly reports</span>
                </label>
                <label class="flex items-center">
                  <input v-model="accountSetup.reportingFrequency" value="biweekly" type="radio" 
                         class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300">
                  <span class="ml-2 text-sm text-gray-700">Bi-weekly reports</span>
                </label>
                <label class="flex items-center">
                  <input v-model="accountSetup.reportingFrequency" value="monthly" type="radio" 
                         class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300">
                  <span class="ml-2 text-sm text-gray-700">Monthly reports</span>
                </label>
              </div>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Preferred Communication Method</label>
              <div class="space-y-2">
                <label class="flex items-center">
                  <input v-model="accountSetup.communicationMethods" value="email" type="checkbox" 
                         class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded">
                  <span class="ml-2 text-sm text-gray-700">Email updates</span>
                </label>
                <label class="flex items-center">
                  <input v-model="accountSetup.communicationMethods" value="slack" type="checkbox" 
                         class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded">
                  <span class="ml-2 text-sm text-gray-700">Slack integration</span>
                </label>
                <label class="flex items-center">
                  <input v-model="accountSetup.communicationMethods" value="phone" type="checkbox" 
                         class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded">
                  <span class="ml-2 text-sm text-gray-700">Phone calls</span>
                </label>
                <label class="flex items-center">
                  <input v-model="accountSetup.communicationMethods" value="dashboard" type="checkbox" 
                         class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded">
                  <span class="ml-2 text-sm text-gray-700">Dashboard notifications</span>
                </label>
              </div>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Meeting Frequency</label>
              <select v-model="accountSetup.meetingFrequency" 
                      class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="weekly">Weekly check-ins</option>
                <option value="biweekly">Bi-weekly meetings</option>
                <option value="monthly">Monthly reviews</option>
                <option value="quarterly">Quarterly business reviews</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 4: Review & Launch -->
      <div v-if="currentStep === 3" class="step-content">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Review & Launch</h3>
        
        <!-- Client Information Summary -->
        <div class="mb-6 border border-gray-200 rounded-lg p-4">
          <h4 class="font-medium text-gray-900 mb-3">Client Information</h4>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span class="text-gray-600">Company:</span>
              <span class="ml-2 font-medium">{{ clientData.companyName }}</span>
            </div>
            <div>
              <span class="text-gray-600">Industry:</span>
              <span class="ml-2 font-medium">{{ clientData.industry || 'Not specified' }}</span>
            </div>
            <div>
              <span class="text-gray-600">Contact:</span>
              <span class="ml-2 font-medium">{{ clientData.contact.firstName }} {{ clientData.contact.lastName }}</span>
            </div>
            <div>
              <span class="text-gray-600">Email:</span>
              <span class="ml-2 font-medium">{{ clientData.contact.email }}</span>
            </div>
          </div>
        </div>
        
        <!-- Service Summary -->
        <div class="mb-6 border border-gray-200 rounded-lg p-4">
          <h4 class="font-medium text-gray-900 mb-3">Service Configuration</h4>
          <div class="space-y-3">
            <div>
              <span class="text-gray-600">Package:</span>
              <span class="ml-2 font-medium">{{ getPackageName(selectedPackage) }}</span>
              <span class="ml-2 text-blue-600 font-medium">${{ getPackagePrice(selectedPackage) }}/month</span>
            </div>
            <div v-if="selectedAdditionalServices.length > 0">
              <span class="text-gray-600">Additional Services:</span>
              <div class="ml-2 mt-1">
                <span v-for="serviceId in selectedAdditionalServices" :key="serviceId" 
                      class="inline-block bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded mr-2 mb-1">
                  {{ getServiceName(serviceId) }} (+${{ getServicePrice(serviceId) }}/month)
                </span>
              </div>
            </div>
            <div v-if="selectedPlatforms.length > 0">
              <span class="text-gray-600">Platforms:</span>
              <div class="ml-2 mt-1">
                <span v-for="platformId in selectedPlatforms" :key="platformId" 
                      class="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded mr-2 mb-1">
                  {{ getPlatformName(platformId) }}
                </span>
              </div>
            </div>
            <div class="pt-2 border-t border-gray-200">
              <span class="text-gray-600">Total Monthly Cost:</span>
              <span class="ml-2 text-lg font-semibold text-green-600">${{ totalMonthlyCost }}</span>
            </div>
          </div>
        </div>
        
        <!-- Account Setup Summary -->
        <div class="mb-6 border border-gray-200 rounded-lg p-4">
          <h4 class="font-medium text-gray-900 mb-3">Account Setup</h4>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span class="text-gray-600">Account Manager:</span>
              <span class="ml-2 font-medium">{{ getAccountManagerName(accountSetup.accountManager) }}</span>
            </div>
            <div>
              <span class="text-gray-600">Start Date:</span>
              <span class="ml-2 font-medium">{{ formatDate(accountSetup.startDate) }}</span>
            </div>
            <div>
              <span class="text-gray-600">Billing Cycle:</span>
              <span class="ml-2 font-medium">{{ accountSetup.billingCycle }}</span>
            </div>
            <div>
              <span class="text-gray-600">Contract Duration:</span>
              <span class="ml-2 font-medium">{{ accountSetup.contractDuration }} months</span>
            </div>
          </div>
        </div>
        
        <!-- Launch Checklist -->
        <div class="border border-gray-200 rounded-lg p-4">
          <h4 class="font-medium text-gray-900 mb-3">Launch Checklist</h4>
          <div class="space-y-2">
            <label class="flex items-center">
              <input v-model="launchChecklist.contractSigned" type="checkbox" 
                     class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded">
              <span class="ml-2 text-sm text-gray-700">Contract signed and executed</span>
            </label>
            <label class="flex items-center">
              <input v-model="launchChecklist.paymentSetup" type="checkbox" 
                     class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded">
              <span class="ml-2 text-sm text-gray-700">Payment method configured</span>
            </label>
            <label class="flex items-center">
              <input v-model="launchChecklist.accessProvided" type="checkbox" 
                     class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded">
              <span class="ml-2 text-sm text-gray-700">Platform access credentials provided</span>
            </label>
            <label class="flex items-center">
              <input v-model="launchChecklist.kickoffScheduled" type="checkbox" 
                     class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded">
              <span class="ml-2 text-sm text-gray-700">Kickoff meeting scheduled</span>
            </label>
            <label class="flex items-center">
              <input v-model="launchChecklist.teamNotified" type="checkbox" 
                     class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded">
              <span class="ml-2 text-sm text-gray-700">Internal team notified</span>
            </label>
          </div>
        </div>
      </div>
    </div>

    <!-- Wizard Footer -->
    <div class="wizard-footer bg-gray-50 px-6 py-4 flex items-center justify-between border-t border-gray-200">
      <button @click="previousStep" :disabled="currentStep === 0" 
              class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
        Previous
      </button>
      
      <div class="flex space-x-3">
        <button @click="$emit('close')" 
                class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50">
          Cancel
        </button>
        <button v-if="currentStep < steps.length - 1" @click="nextStep" :disabled="!canProceed" 
                class="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed">
          Next
        </button>
        <button v-else @click="launchClient" :disabled="!canLaunch" 
                class="px-4 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed">
          Launch Client
        </button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ClientOnboardingWizard',
  emits: ['close', 'launch'],
  
  data() {
    return {
      currentStep: 0,
      
      steps: [
        { title: 'Client Info', description: 'Basic client information' },
        { title: 'Services', description: 'Configure services' },
        { title: 'Account Setup', description: 'Account configuration' },
        { title: 'Review', description: 'Review and launch' }
      ],
      
      // Client data
      clientData: {
        companyName: '',
        industry: '',
        companySize: '',
        website: '',
        contact: {
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          jobTitle: '',
          timezone: ''
        }
      },
      
      // Service configuration
      selectedPackage: '',
      selectedAdditionalServices: [],
      selectedPlatforms: [],
      
      // Account setup
      accountSetup: {
        accountManager: '',
        startDate: '',
        billingCycle: 'monthly',
        contractDuration: '12',
        reportingFrequency: 'monthly',
        communicationMethods: ['email', 'dashboard'],
        meetingFrequency: 'monthly'
      },
      
      // Launch checklist
      launchChecklist: {
        contractSigned: false,
        paymentSetup: false,
        accessProvided: false,
        kickoffScheduled: false,
        teamNotified: false
      },
      
      // Mock data
      industries: [
        'Technology', 'Healthcare', 'Finance', 'Retail', 'Manufacturing',
        'Education', 'Real Estate', 'Automotive', 'Food & Beverage', 'Travel & Tourism'
      ],
      
      timezones: [
        { value: 'UTC-8', label: 'Pacific Time (UTC-8)' },
        { value: 'UTC-7', label: 'Mountain Time (UTC-7)' },
        { value: 'UTC-6', label: 'Central Time (UTC-6)' },
        { value: 'UTC-5', label: 'Eastern Time (UTC-5)' },
        { value: 'UTC+0', label: 'Greenwich Mean Time (UTC+0)' },
        { value: 'UTC+1', label: 'Central European Time (UTC+1)' }
      ],
      
      servicePackages: [
        {
          id: 'starter',
          name: 'Starter',
          description: 'Perfect for small businesses getting started with digital advertising',
          price: 2500,
          features: [
            'Up to 3 platforms',
            'Monthly reporting',
            'Basic optimization',
            'Email support'
          ]
        },
        {
          id: 'professional',
          name: 'Professional',
          description: 'Comprehensive solution for growing businesses',
          price: 5000,
          features: [
            'Up to 6 platforms',
            'Bi-weekly reporting',
            'Advanced optimization',
            'Phone & email support',
            'Custom audiences',
            'A/B testing'
          ]
        },
        {
          id: 'enterprise',
          name: 'Enterprise',
          description: 'Full-service solution for large organizations',
          price: 10000,
          features: [
            'Unlimited platforms',
            'Weekly reporting',
            'AI-powered optimization',
            'Dedicated account manager',
            'Custom integrations',
            'Priority support'
          ]
        }
      ],
      
      additionalServices: [
        {
          id: 'creative-design',
          name: 'Creative Design',
          description: 'Custom ad creative design and production',
          price: 1500
        },
        {
          id: 'landing-pages',
          name: 'Landing Page Optimization',
          description: 'Landing page design and conversion optimization',
          price: 2000
        },
        {
          id: 'video-production',
          name: 'Video Production',
          description: 'Professional video ad creation',
          price: 3000
        },
        {
          id: 'advanced-analytics',
          name: 'Advanced Analytics',
          description: 'Custom analytics and attribution modeling',
          price: 1000
        }
      ],
      
      platforms: [
        { id: 'google-ads', name: 'Google Ads', type: 'Search & Display' },
        { id: 'facebook', name: 'Facebook', type: 'Social Media' },
        { id: 'instagram', name: 'Instagram', type: 'Social Media' },
        { id: 'linkedin', name: 'LinkedIn', type: 'Professional' },
        { id: 'twitter', name: 'Twitter', type: 'Social Media' },
        { id: 'tiktok', name: 'TikTok', type: 'Video' },
        { id: 'youtube', name: 'YouTube', type: 'Video' },
        { id: 'pinterest', name: 'Pinterest', type: 'Visual' }
      ],
      
      accountManagers: [
        { id: 'am-1', name: 'Sarah Johnson' },
        { id: 'am-2', name: 'Mike Chen' },
        { id: 'am-3', name: 'Emily Rodriguez' },
        { id: 'am-4', name: 'David Kim' }
      ]
    };
  },
  
  computed: {
    canProceed() {
      switch (this.currentStep) {
        case 0:
          return this.clientData.companyName && 
                 this.clientData.contact.firstName && 
                 this.clientData.contact.lastName && 
                 this.clientData.contact.email;
        case 1:
          return this.selectedPackage !== '';
        case 2:
          return this.accountSetup.accountManager && this.accountSetup.startDate;
        default:
          return true;
      }
    },
    
    canLaunch() {
      return Object.values(this.launchChecklist).every(checked => checked);
    },
    
    totalMonthlyCost() {
      let total = this.getPackagePrice(this.selectedPackage) || 0;
      this.selectedAdditionalServices.forEach(serviceId => {
        total += this.getServicePrice(serviceId) || 0;
      });
      return total;
    }
  },
  
  methods: {
    getStepClass(index) {
      if (index < this.currentStep) {
        return 'bg-blue-500 text-white';
      } else if (index === this.currentStep) {
        return 'bg-blue-100 text-blue-600 border-2 border-blue-500';
      } else {
        return 'bg-gray-200 text-gray-600';
      }
    },
    
    nextStep() {
      if (this.canProceed && this.currentStep < this.steps.length - 1) {
        this.currentStep++;
      }
    },
    
    previousStep() {
      if (this.currentStep > 0) {
        this.currentStep--;
      }
    },
    
    selectPackage(packageId) {
      this.selectedPackage = packageId;
    },
    
    togglePlatform(platformId) {
      const index = this.selectedPlatforms.indexOf(platformId);
      if (index > -1) {
        this.selectedPlatforms.splice(index, 1);
      } else {
        this.selectedPlatforms.push(platformId);
      }
    },
    
    getPackageName(packageId) {
      const package_ = this.servicePackages.find(p => p.id === packageId);
      return package_ ? package_.name : '';
    },
    
    getPackagePrice(packageId) {
      const package_ = this.servicePackages.find(p => p.id === packageId);
      return package_ ? package_.price : 0;
    },
    
    getServiceName(serviceId) {
      const service = this.additionalServices.find(s => s.id === serviceId);
      return service ? service.name : '';
    },
    
    getServicePrice(serviceId) {
      const service = this.additionalServices.find(s => s.id === serviceId);
      return service ? service.price : 0;
    },
    
    getPlatformName(platformId) {
      const platform = this.platforms.find(p => p.id === platformId);
      return platform ? platform.name : '';
    },
    
    getAccountManagerName(managerId) {
      const manager = this.accountManagers.find(m => m.id === managerId);
      return manager ? manager.name : '';
    },
    
    formatDate(dateString) {
      if (!dateString) return '';
      return new Date(dateString).toLocaleDateString();
    },
    
    launchClient() {
      if (this.canLaunch) {
        const clientData = {
          client: this.clientData,
          services: {
            package: this.selectedPackage,
            additionalServices: this.selectedAdditionalServices,
            platforms: this.selectedPlatforms
          },
          account: this.accountSetup,
          totalMonthlyCost: this.totalMonthlyCost
        };
        this.$emit('launch', clientData);
      }
    }
  }
};
</script>

<style scoped>
.client-onboarding-wizard {
  max-width: 1000px;
  margin: 0 auto;
  background: white;
  border-radius: 8px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
}

.step-content {
  min-height: 600px;
}

.wizard-header {
  border-top-left-radius: 8px;
  border-top-right-radius: 8px;
}

.wizard-footer {
  border-bottom-left-radius: 8px;
  border-bottom-right-radius: 8px;
}
</style>


