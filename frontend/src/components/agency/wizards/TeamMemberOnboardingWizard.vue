<template>
  <div class="team-member-onboarding-wizard">
    <!-- Wizard Header -->
    <div class="wizard-header bg-white border-b border-gray-200 px-6 py-4">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-xl font-semibold text-gray-900">Team Member Onboarding</h2>
          <p class="text-sm text-gray-600 mt-1">Add new team members and configure their access</p>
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
      <!-- Step 1: Basic Information -->
      <div v-if="currentStep === 0" class="step-content">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">First Name *</label>
            <input v-model="formData.firstName" type="text" 
                   class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                   placeholder="Enter first name">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Last Name *</label>
            <input v-model="formData.lastName" type="text" 
                   class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                   placeholder="Enter last name">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Email Address *</label>
            <input v-model="formData.email" type="email" 
                   class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                   placeholder="Enter email address">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
            <input v-model="formData.phone" type="tel" 
                   class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                   placeholder="Enter phone number">
          </div>
          <div class="md:col-span-2">
            <label class="block text-sm font-medium text-gray-700 mb-2">Job Title *</label>
            <input v-model="formData.jobTitle" type="text" 
                   class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                   placeholder="Enter job title">
          </div>
        </div>
      </div>

      <!-- Step 2: Role & Department -->
      <div v-if="currentStep === 1" class="step-content">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Role & Department</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Department *</label>
            <select v-model="formData.department" 
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Select Department</option>
              <option v-for="dept in departments" :key="dept.id" :value="dept.id">
                {{ dept.name }}
              </option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Role *</label>
            <select v-model="formData.role" 
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Select Role</option>
              <option v-for="role in availableRoles" :key="role.id" :value="role.id">
                {{ role.name }}
              </option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Reporting Manager</label>
            <select v-model="formData.manager" 
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Select Manager</option>
              <option v-for="manager in managers" :key="manager.id" :value="manager.id">
                {{ manager.name }}
              </option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Start Date *</label>
            <input v-model="formData.startDate" type="date" 
                   class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
          </div>
        </div>
        
        <!-- Role Description -->
        <div v-if="selectedRoleDetails" class="mt-6 p-4 bg-blue-50 rounded-lg">
          <h4 class="font-medium text-blue-900 mb-2">Role Description</h4>
          <p class="text-sm text-blue-800">{{ selectedRoleDetails.description }}</p>
          <div class="mt-3">
            <h5 class="font-medium text-blue-900 mb-1">Key Responsibilities:</h5>
            <ul class="text-sm text-blue-800 list-disc list-inside">
              <li v-for="responsibility in selectedRoleDetails.responsibilities" :key="responsibility">
                {{ responsibility }}
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Step 3: Permissions & Access -->
      <div v-if="currentStep === 2" class="step-content">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Permissions & Access</h3>
        
        <!-- Permission Categories -->
        <div class="space-y-6">
          <div v-for="category in permissionCategories" :key="category.name" 
               class="border border-gray-200 rounded-lg p-4">
            <div class="flex items-center justify-between mb-3">
              <h4 class="font-medium text-gray-900">{{ category.name }}</h4>
              <button @click="toggleCategoryPermissions(category.name)"
                      class="text-sm text-blue-600 hover:text-blue-800">
                {{ allCategoryPermissionsSelected(category.name) ? 'Deselect All' : 'Select All' }}
              </button>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              <div v-for="permission in category.permissions" :key="permission.id" 
                   class="flex items-center">
                <input :id="permission.id" v-model="formData.permissions" 
                       :value="permission.id" type="checkbox" 
                       class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded">
                <label :for="permission.id" class="ml-2 text-sm text-gray-700">
                  {{ permission.name }}
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 4: Review & Confirm -->
      <div v-if="currentStep === 3" class="step-content">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Review & Confirm</h3>
        
        <!-- Summary Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Basic Information -->
          <div class="border border-gray-200 rounded-lg p-4">
            <h4 class="font-medium text-gray-900 mb-3">Basic Information</h4>
            <div class="space-y-2 text-sm">
              <div><span class="font-medium">Name:</span> {{ formData.firstName }} {{ formData.lastName }}</div>
              <div><span class="font-medium">Email:</span> {{ formData.email }}</div>
              <div><span class="font-medium">Phone:</span> {{ formData.phone || 'Not provided' }}</div>
              <div><span class="font-medium">Job Title:</span> {{ formData.jobTitle }}</div>
            </div>
          </div>
          
          <!-- Role & Department -->
          <div class="border border-gray-200 rounded-lg p-4">
            <h4 class="font-medium text-gray-900 mb-3">Role & Department</h4>
            <div class="space-y-2 text-sm">
              <div><span class="font-medium">Department:</span> {{ getDepartmentName(formData.department) }}</div>
              <div><span class="font-medium">Role:</span> {{ getRoleName(formData.role) }}</div>
              <div><span class="font-medium">Manager:</span> {{ getManagerName(formData.manager) || 'Not assigned' }}</div>
              <div><span class="font-medium">Start Date:</span> {{ formatDate(formData.startDate) }}</div>
            </div>
          </div>
        </div>
        
        <!-- Permissions Summary -->
        <div class="mt-6 border border-gray-200 rounded-lg p-4">
          <h4 class="font-medium text-gray-900 mb-3">Permissions Summary</h4>
          <div class="text-sm text-gray-600 mb-3">{{ formData.permissions.length }} permissions selected</div>
          <div class="flex flex-wrap gap-2">
            <span v-for="permissionId in formData.permissions" :key="permissionId" 
                  class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
              {{ getPermissionName(permissionId) }}
            </span>
          </div>
        </div>
        
        <!-- Onboarding Options -->
        <div class="mt-6 border border-gray-200 rounded-lg p-4">
          <h4 class="font-medium text-gray-900 mb-3">Onboarding Options</h4>
          <div class="space-y-3">
            <label class="flex items-center">
              <input v-model="formData.sendWelcomeEmail" type="checkbox" 
                     class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded">
              <span class="ml-2 text-sm text-gray-700">Send welcome email with login instructions</span>
            </label>
            <label class="flex items-center">
              <input v-model="formData.scheduleOrientation" type="checkbox" 
                     class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded">
              <span class="ml-2 text-sm text-gray-700">Schedule orientation session</span>
            </label>
            <label class="flex items-center">
              <input v-model="formData.assignBuddy" type="checkbox" 
                     class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded">
              <span class="ml-2 text-sm text-gray-700">Assign onboarding buddy</span>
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
        <button v-else @click="completeOnboarding" :disabled="!canComplete" 
                class="px-4 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed">
          Complete Onboarding
        </button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'TeamMemberOnboardingWizard',
  emits: ['close', 'complete'],
  
  data() {
    return {
      currentStep: 0,
      
      steps: [
        { title: 'Basic Info', description: 'Personal and contact information' },
        { title: 'Role & Dept', description: 'Role assignment and department' },
        { title: 'Permissions', description: 'Access rights and permissions' },
        { title: 'Review', description: 'Review and confirm details' }
      ],
      
      formData: {
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        jobTitle: '',
        department: '',
        role: '',
        manager: '',
        startDate: '',
        permissions: [],
        sendWelcomeEmail: true,
        scheduleOrientation: true,
        assignBuddy: false
      },
      
      departments: [
        { id: 'marketing', name: 'Marketing' },
        { id: 'sales', name: 'Sales' },
        { id: 'operations', name: 'Operations' },
        { id: 'finance', name: 'Finance' },
        { id: 'hr', name: 'Human Resources' },
        { id: 'it', name: 'Information Technology' }
      ],
      
      roles: [
        {
          id: 'media-buyer',
          name: 'Media Buyer',
          description: 'Responsible for planning, executing, and optimizing advertising campaigns across various platforms.',
          responsibilities: [
            'Create and manage advertising campaigns',
            'Optimize campaign performance and ROI',
            'Analyze campaign metrics and reporting',
            'Manage advertising budgets'
          ]
        },
        {
          id: 'account-manager',
          name: 'Account Manager',
          description: 'Manages client relationships and ensures successful campaign delivery.',
          responsibilities: [
            'Maintain client relationships',
            'Coordinate campaign strategies',
            'Provide client reporting and insights',
            'Identify growth opportunities'
          ]
        },
        {
          id: 'creative-specialist',
          name: 'Creative Specialist',
          description: 'Develops creative assets and strategies for advertising campaigns.',
          responsibilities: [
            'Design creative assets',
            'Develop creative strategies',
            'A/B test creative variations',
            'Maintain brand consistency'
          ]
        },
        {
          id: 'analyst',
          name: 'Data Analyst',
          description: 'Analyzes campaign data and provides insights for optimization.',
          responsibilities: [
            'Analyze campaign performance data',
            'Create performance reports',
            'Identify optimization opportunities',
            'Develop data-driven recommendations'
          ]
        }
      ],
      
      managers: [
        { id: 'john-doe', name: 'John Doe - Marketing Director' },
        { id: 'jane-smith', name: 'Jane Smith - Operations Manager' },
        { id: 'mike-johnson', name: 'Mike Johnson - Senior Account Manager' },
        { id: 'sarah-wilson', name: 'Sarah Wilson - Creative Director' }
      ],
      
      permissionCategories: [
        {
          name: 'Campaign Management',
          permissions: [
            { id: 'create-campaigns', name: 'Create Campaigns' },
            { id: 'edit-campaigns', name: 'Edit Campaigns' },
            { id: 'delete-campaigns', name: 'Delete Campaigns' },
            { id: 'pause-campaigns', name: 'Pause/Resume Campaigns' }
          ]
        },
        {
          name: 'Budget Management',
          permissions: [
            { id: 'view-budgets', name: 'View Budgets' },
            { id: 'edit-budgets', name: 'Edit Budgets' },
            { id: 'approve-budgets', name: 'Approve Budget Changes' },
            { id: 'budget-alerts', name: 'Receive Budget Alerts' }
          ]
        },
        {
          name: 'Reporting & Analytics',
          permissions: [
            { id: 'view-reports', name: 'View Reports' },
            { id: 'create-reports', name: 'Create Custom Reports' },
            { id: 'export-data', name: 'Export Data' },
            { id: 'advanced-analytics', name: 'Access Advanced Analytics' }
          ]
        },
        {
          name: 'Client Management',
          permissions: [
            { id: 'view-clients', name: 'View Client Information' },
            { id: 'edit-clients', name: 'Edit Client Details' },
            { id: 'client-communication', name: 'Client Communication' },
            { id: 'billing-access', name: 'Access Billing Information' }
          ]
        },
        {
          name: 'Team Collaboration',
          permissions: [
            { id: 'team-chat', name: 'Team Chat Access' },
            { id: 'file-sharing', name: 'File Sharing' },
            { id: 'calendar-access', name: 'Team Calendar Access' },
            { id: 'task-management', name: 'Task Management' }
          ]
        }
      ]
    };
  },
  
  computed: {
    availableRoles() {
      return this.roles;
    },
    
    selectedRoleDetails() {
      return this.roles.find(role => role.id === this.formData.role);
    },
    
    canProceed() {
      switch (this.currentStep) {
        case 0:
          return this.formData.firstName && this.formData.lastName && 
                 this.formData.email && this.formData.jobTitle;
        case 1:
          return this.formData.department && this.formData.role && this.formData.startDate;
        case 2:
          return this.formData.permissions.length > 0;
        default:
          return true;
      }
    },
    
    canComplete() {
      return this.canProceed;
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
    
    toggleCategoryPermissions(categoryName) {
      const category = this.permissionCategories.find(cat => cat.name === categoryName);
      const categoryPermissionIds = category.permissions.map(p => p.id);
      
      if (this.allCategoryPermissionsSelected(categoryName)) {
        // Remove all category permissions
        this.formData.permissions = this.formData.permissions.filter(
          id => !categoryPermissionIds.includes(id)
        );
      } else {
        // Add all category permissions
        categoryPermissionIds.forEach(id => {
          if (!this.formData.permissions.includes(id)) {
            this.formData.permissions.push(id);
          }
        });
      }
    },
    
    allCategoryPermissionsSelected(categoryName) {
      const category = this.permissionCategories.find(cat => cat.name === categoryName);
      const categoryPermissionIds = category.permissions.map(p => p.id);
      return categoryPermissionIds.every(id => this.formData.permissions.includes(id));
    },
    
    getDepartmentName(id) {
      const dept = this.departments.find(d => d.id === id);
      return dept ? dept.name : '';
    },
    
    getRoleName(id) {
      const role = this.roles.find(r => r.id === id);
      return role ? role.name : '';
    },
    
    getManagerName(id) {
      const manager = this.managers.find(m => m.id === id);
      return manager ? manager.name : '';
    },
    
    getPermissionName(id) {
      for (const category of this.permissionCategories) {
        const permission = category.permissions.find(p => p.id === id);
        if (permission) {
          return permission.name;
        }
      }
      return '';
    },
    
    formatDate(dateString) {
      if (!dateString) return '';
      return new Date(dateString).toLocaleDateString();
    },
    
    completeOnboarding() {
      if (this.canComplete) {
        this.$emit('complete', this.formData);
      }
    }
  }
};
</script>

<style scoped>
.team-member-onboarding-wizard {
  max-width: 800px;
  margin: 0 auto;
  background: white;
  border-radius: 8px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
}

.step-content {
  min-height: 400px;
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


