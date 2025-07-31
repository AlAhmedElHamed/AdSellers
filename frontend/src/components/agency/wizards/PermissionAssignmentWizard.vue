<template>
  <div class="permission-assignment-wizard">
    <!-- Wizard Header -->
    <div class="wizard-header bg-white border-b border-gray-200 px-6 py-4">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-xl font-semibold text-gray-900">Permission Assignment</h2>
          <p class="text-sm text-gray-600 mt-1">Manage user permissions and access rights</p>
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
      <!-- Step 1: Select Users -->
      <div v-if="currentStep === 0" class="step-content">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Select Users</h3>
        
        <!-- Search and Filter -->
        <div class="mb-6">
          <div class="flex flex-col sm:flex-row gap-4">
            <div class="flex-1">
              <input v-model="userSearch" type="text" 
                     class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                     placeholder="Search users by name or email...">
            </div>
            <div class="flex gap-2">
              <select v-model="departmentFilter" 
                      class="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">All Departments</option>
                <option v-for="dept in departments" :key="dept.id" :value="dept.id">
                  {{ dept.name }}
                </option>
              </select>
              <select v-model="roleFilter" 
                      class="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">All Roles</option>
                <option v-for="role in roles" :key="role.id" :value="role.id">
                  {{ role.name }}
                </option>
              </select>
            </div>
          </div>
        </div>
        
        <!-- User Selection -->
        <div class="border border-gray-200 rounded-lg">
          <div class="bg-gray-50 px-4 py-3 border-b border-gray-200">
            <div class="flex items-center justify-between">
              <h4 class="font-medium text-gray-900">Team Members</h4>
              <div class="flex items-center space-x-4">
                <span class="text-sm text-gray-600">{{ selectedUsers.length }} selected</span>
                <button @click="toggleAllUsers" 
                        class="text-sm text-blue-600 hover:text-blue-800">
                  {{ allUsersSelected ? 'Deselect All' : 'Select All' }}
                </button>
              </div>
            </div>
          </div>
          
          <div class="max-h-96 overflow-y-auto">
            <div v-for="user in filteredUsers" :key="user.id" 
                 class="flex items-center justify-between p-4 border-b border-gray-100 last:border-b-0 hover:bg-gray-50">
              <div class="flex items-center">
                <input :id="user.id" v-model="selectedUsers" :value="user.id" type="checkbox" 
                       class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded">
                <div class="ml-3">
                  <div class="flex items-center">
                    <div class="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium mr-3">
                      {{ user.name.charAt(0) }}
                    </div>
                    <div>
                      <label :for="user.id" class="font-medium text-gray-900 cursor-pointer">
                        {{ user.name }}
                      </label>
                      <p class="text-sm text-gray-600">{{ user.email }}</p>
                    </div>
                  </div>
                </div>
              </div>
              <div class="text-right">
                <div class="text-sm font-medium text-gray-900">{{ user.role }}</div>
                <div class="text-sm text-gray-600">{{ user.department }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 2: Permission Templates -->
      <div v-if="currentStep === 1" class="step-content">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Permission Templates</h3>
        <p class="text-sm text-gray-600 mb-6">Choose a permission template or create custom permissions</p>
        
        <!-- Template Selection -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <div v-for="template in permissionTemplates" :key="template.id" 
               class="border border-gray-200 rounded-lg p-4 cursor-pointer transition-all"
               :class="selectedTemplate === template.id ? 'border-blue-500 bg-blue-50' : 'hover:border-gray-300'"
               @click="selectTemplate(template.id)">
            <div class="flex items-center justify-between mb-2">
              <h4 class="font-medium text-gray-900">{{ template.name }}</h4>
              <input :value="template.id" v-model="selectedTemplate" type="radio" 
                     class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300">
            </div>
            <p class="text-sm text-gray-600 mb-3">{{ template.description }}</p>
            <div class="text-xs text-gray-500">
              {{ template.permissions.length }} permissions included
            </div>
          </div>
        </div>
        
        <!-- Custom Template Option -->
        <div class="border border-gray-200 rounded-lg p-4 cursor-pointer transition-all"
             :class="selectedTemplate === 'custom' ? 'border-blue-500 bg-blue-50' : 'hover:border-gray-300'"
             @click="selectTemplate('custom')">
          <div class="flex items-center justify-between">
            <div>
              <h4 class="font-medium text-gray-900">Custom Permissions</h4>
              <p class="text-sm text-gray-600">Create a custom permission set</p>
            </div>
            <input value="custom" v-model="selectedTemplate" type="radio" 
                   class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300">
          </div>
        </div>
      </div>

      <!-- Step 3: Configure Permissions -->
      <div v-if="currentStep === 2" class="step-content">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Configure Permissions</h3>
        
        <!-- Template Preview (if not custom) -->
        <div v-if="selectedTemplate !== 'custom'" class="mb-6 p-4 bg-blue-50 rounded-lg">
          <h4 class="font-medium text-blue-900 mb-2">{{ getTemplateName(selectedTemplate) }} Template</h4>
          <p class="text-sm text-blue-800 mb-3">{{ getTemplateDescription(selectedTemplate) }}</p>
          <div class="flex items-center justify-between">
            <span class="text-sm text-blue-800">{{ getTemplatePermissions(selectedTemplate).length }} permissions will be applied</span>
            <button @click="customizeTemplate" class="text-sm text-blue-600 hover:text-blue-800 underline">
              Customize Template
            </button>
          </div>
        </div>
        
        <!-- Permission Categories -->
        <div v-if="selectedTemplate === 'custom' || showCustomization" class="space-y-6">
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
                   class="flex items-start">
                <input :id="permission.id" v-model="selectedPermissions" 
                       :value="permission.id" type="checkbox" 
                       class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mt-0.5">
                <div class="ml-2">
                  <label :for="permission.id" class="text-sm font-medium text-gray-700 cursor-pointer">
                    {{ permission.name }}
                  </label>
                  <p class="text-xs text-gray-500">{{ permission.description }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 4: Review & Apply -->
      <div v-if="currentStep === 3" class="step-content">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Review & Apply</h3>
        
        <!-- Selected Users Summary -->
        <div class="mb-6 border border-gray-200 rounded-lg p-4">
          <h4 class="font-medium text-gray-900 mb-3">Selected Users ({{ selectedUsers.length }})</h4>
          <div class="flex flex-wrap gap-2">
            <span v-for="userId in selectedUsers" :key="userId" 
                  class="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800">
              {{ getUserName(userId) }}
            </span>
          </div>
        </div>
        
        <!-- Permission Summary -->
        <div class="mb-6 border border-gray-200 rounded-lg p-4">
          <h4 class="font-medium text-gray-900 mb-3">Permissions to Apply</h4>
          <div class="mb-3">
            <span class="text-sm text-gray-600">Template: </span>
            <span class="text-sm font-medium text-gray-900">
              {{ selectedTemplate === 'custom' ? 'Custom Permissions' : getTemplateName(selectedTemplate) }}
            </span>
          </div>
          <div class="text-sm text-gray-600 mb-3">{{ finalPermissions.length }} permissions selected</div>
          
          <!-- Permission Categories -->
          <div class="space-y-3">
            <div v-for="category in permissionCategoriesWithSelected" :key="category.name">
              <div v-if="category.selectedPermissions.length > 0">
                <h5 class="font-medium text-gray-800 mb-2">{{ category.name }}</h5>
                <div class="flex flex-wrap gap-1">
                  <span v-for="permission in category.selectedPermissions" :key="permission.id" 
                        class="inline-flex items-center px-2 py-1 rounded text-xs bg-gray-100 text-gray-700">
                    {{ permission.name }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Application Options -->
        <div class="border border-gray-200 rounded-lg p-4">
          <h4 class="font-medium text-gray-900 mb-3">Application Options</h4>
          <div class="space-y-3">
            <label class="flex items-center">
              <input v-model="applicationOptions.replaceExisting" type="checkbox" 
                     class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded">
              <span class="ml-2 text-sm text-gray-700">Replace existing permissions (instead of adding to them)</span>
            </label>
            <label class="flex items-center">
              <input v-model="applicationOptions.notifyUsers" type="checkbox" 
                     class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded">
              <span class="ml-2 text-sm text-gray-700">Notify users about permission changes</span>
            </label>
            <label class="flex items-center">
              <input v-model="applicationOptions.effectiveImmediately" type="checkbox" 
                     class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded">
              <span class="ml-2 text-sm text-gray-700">Apply changes immediately</span>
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
        <button v-else @click="applyPermissions" :disabled="!canApply" 
                class="px-4 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed">
          Apply Permissions
        </button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'PermissionAssignmentWizard',
  emits: ['close', 'apply'],
  
  data() {
    return {
      currentStep: 0,
      
      steps: [
        { title: 'Select Users', description: 'Choose users to modify' },
        { title: 'Templates', description: 'Select permission template' },
        { title: 'Configure', description: 'Configure permissions' },
        { title: 'Review', description: 'Review and apply changes' }
      ],
      
      // User selection
      selectedUsers: [],
      userSearch: '',
      departmentFilter: '',
      roleFilter: '',
      
      // Permission configuration
      selectedTemplate: '',
      selectedPermissions: [],
      showCustomization: false,
      
      // Application options
      applicationOptions: {
        replaceExisting: false,
        notifyUsers: true,
        effectiveImmediately: true
      },
      
      // Mock data
      users: [
        {
          id: 'user-1',
          name: 'John Doe',
          email: 'john.doe@agency.com',
          role: 'Media Buyer',
          department: 'Marketing',
          departmentId: 'marketing',
          roleId: 'media-buyer'
        },
        {
          id: 'user-2',
          name: 'Jane Smith',
          email: 'jane.smith@agency.com',
          role: 'Account Manager',
          department: 'Sales',
          departmentId: 'sales',
          roleId: 'account-manager'
        },
        {
          id: 'user-3',
          name: 'Mike Johnson',
          email: 'mike.johnson@agency.com',
          role: 'Creative Specialist',
          department: 'Marketing',
          departmentId: 'marketing',
          roleId: 'creative-specialist'
        },
        {
          id: 'user-4',
          name: 'Sarah Wilson',
          email: 'sarah.wilson@agency.com',
          role: 'Data Analyst',
          department: 'Operations',
          departmentId: 'operations',
          roleId: 'analyst'
        },
        {
          id: 'user-5',
          name: 'Tom Brown',
          email: 'tom.brown@agency.com',
          role: 'Project Manager',
          department: 'Operations',
          departmentId: 'operations',
          roleId: 'project-manager'
        }
      ],
      
      departments: [
        { id: 'marketing', name: 'Marketing' },
        { id: 'sales', name: 'Sales' },
        { id: 'operations', name: 'Operations' },
        { id: 'finance', name: 'Finance' }
      ],
      
      roles: [
        { id: 'media-buyer', name: 'Media Buyer' },
        { id: 'account-manager', name: 'Account Manager' },
        { id: 'creative-specialist', name: 'Creative Specialist' },
        { id: 'analyst', name: 'Data Analyst' },
        { id: 'project-manager', name: 'Project Manager' }
      ],
      
      permissionTemplates: [
        {
          id: 'media-buyer-standard',
          name: 'Media Buyer - Standard',
          description: 'Standard permissions for media buyers including campaign management and reporting',
          permissions: ['create-campaigns', 'edit-campaigns', 'view-reports', 'export-data', 'view-budgets']
        },
        {
          id: 'account-manager-full',
          name: 'Account Manager - Full',
          description: 'Full permissions for account managers including client management and billing',
          permissions: ['view-clients', 'edit-clients', 'client-communication', 'billing-access', 'view-reports', 'create-reports']
        },
        {
          id: 'analyst-advanced',
          name: 'Analyst - Advanced',
          description: 'Advanced analytics permissions with data export and custom reporting',
          permissions: ['view-reports', 'create-reports', 'export-data', 'advanced-analytics', 'view-budgets']
        },
        {
          id: 'manager-supervisor',
          name: 'Manager - Supervisor',
          description: 'Supervisory permissions including team management and approval rights',
          permissions: ['approve-budgets', 'team-management', 'view-reports', 'create-reports', 'user-management']
        }
      ],
      
      permissionCategories: [
        {
          name: 'Campaign Management',
          permissions: [
            { id: 'create-campaigns', name: 'Create Campaigns', description: 'Create new advertising campaigns' },
            { id: 'edit-campaigns', name: 'Edit Campaigns', description: 'Modify existing campaigns' },
            { id: 'delete-campaigns', name: 'Delete Campaigns', description: 'Delete campaigns' },
            { id: 'pause-campaigns', name: 'Pause/Resume Campaigns', description: 'Control campaign status' }
          ]
        },
        {
          name: 'Budget Management',
          permissions: [
            { id: 'view-budgets', name: 'View Budgets', description: 'View budget information' },
            { id: 'edit-budgets', name: 'Edit Budgets', description: 'Modify budget allocations' },
            { id: 'approve-budgets', name: 'Approve Budget Changes', description: 'Approve budget modifications' },
            { id: 'budget-alerts', name: 'Budget Alerts', description: 'Receive budget notifications' }
          ]
        },
        {
          name: 'Reporting & Analytics',
          permissions: [
            { id: 'view-reports', name: 'View Reports', description: 'Access standard reports' },
            { id: 'create-reports', name: 'Create Custom Reports', description: 'Build custom reports' },
            { id: 'export-data', name: 'Export Data', description: 'Export data and reports' },
            { id: 'advanced-analytics', name: 'Advanced Analytics', description: 'Access advanced analytics tools' }
          ]
        },
        {
          name: 'Client Management',
          permissions: [
            { id: 'view-clients', name: 'View Client Information', description: 'Access client details' },
            { id: 'edit-clients', name: 'Edit Client Details', description: 'Modify client information' },
            { id: 'client-communication', name: 'Client Communication', description: 'Communicate with clients' },
            { id: 'billing-access', name: 'Billing Access', description: 'Access billing information' }
          ]
        },
        {
          name: 'Team Management',
          permissions: [
            { id: 'team-management', name: 'Team Management', description: 'Manage team members' },
            { id: 'user-management', name: 'User Management', description: 'Manage user accounts' },
            { id: 'role-assignment', name: 'Role Assignment', description: 'Assign roles to users' },
            { id: 'permission-management', name: 'Permission Management', description: 'Manage user permissions' }
          ]
        }
      ]
    };
  },
  
  computed: {
    filteredUsers() {
      return this.users.filter(user => {
        const matchesSearch = !this.userSearch || 
          user.name.toLowerCase().includes(this.userSearch.toLowerCase()) ||
          user.email.toLowerCase().includes(this.userSearch.toLowerCase());
        
        const matchesDepartment = !this.departmentFilter || user.departmentId === this.departmentFilter;
        const matchesRole = !this.roleFilter || user.roleId === this.roleFilter;
        
        return matchesSearch && matchesDepartment && matchesRole;
      });
    },
    
    allUsersSelected() {
      return this.filteredUsers.length > 0 && 
             this.filteredUsers.every(user => this.selectedUsers.includes(user.id));
    },
    
    finalPermissions() {
      if (this.selectedTemplate === 'custom' || this.showCustomization) {
        return this.selectedPermissions;
      } else {
        return this.getTemplatePermissions(this.selectedTemplate);
      }
    },
    
    permissionCategoriesWithSelected() {
      return this.permissionCategories.map(category => ({
        ...category,
        selectedPermissions: category.permissions.filter(p => 
          this.finalPermissions.includes(p.id)
        )
      }));
    },
    
    canProceed() {
      switch (this.currentStep) {
        case 0:
          return this.selectedUsers.length > 0;
        case 1:
          return this.selectedTemplate !== '';
        case 2:
          return this.finalPermissions.length > 0;
        default:
          return true;
      }
    },
    
    canApply() {
      return this.selectedUsers.length > 0 && this.finalPermissions.length > 0;
    }
  },
  
  watch: {
    selectedTemplate(newTemplate) {
      if (newTemplate && newTemplate !== 'custom') {
        this.selectedPermissions = [...this.getTemplatePermissions(newTemplate)];
        this.showCustomization = false;
      } else if (newTemplate === 'custom') {
        this.selectedPermissions = [];
        this.showCustomization = true;
      }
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
    
    toggleAllUsers() {
      if (this.allUsersSelected) {
        this.selectedUsers = [];
      } else {
        this.selectedUsers = this.filteredUsers.map(user => user.id);
      }
    },
    
    selectTemplate(templateId) {
      this.selectedTemplate = templateId;
    },
    
    customizeTemplate() {
      this.showCustomization = true;
    },
    
    toggleCategoryPermissions(categoryName) {
      const category = this.permissionCategories.find(cat => cat.name === categoryName);
      const categoryPermissionIds = category.permissions.map(p => p.id);
      
      if (this.allCategoryPermissionsSelected(categoryName)) {
        this.selectedPermissions = this.selectedPermissions.filter(
          id => !categoryPermissionIds.includes(id)
        );
      } else {
        categoryPermissionIds.forEach(id => {
          if (!this.selectedPermissions.includes(id)) {
            this.selectedPermissions.push(id);
          }
        });
      }
    },
    
    allCategoryPermissionsSelected(categoryName) {
      const category = this.permissionCategories.find(cat => cat.name === categoryName);
      const categoryPermissionIds = category.permissions.map(p => p.id);
      return categoryPermissionIds.every(id => this.selectedPermissions.includes(id));
    },
    
    getTemplateName(templateId) {
      const template = this.permissionTemplates.find(t => t.id === templateId);
      return template ? template.name : '';
    },
    
    getTemplateDescription(templateId) {
      const template = this.permissionTemplates.find(t => t.id === templateId);
      return template ? template.description : '';
    },
    
    getTemplatePermissions(templateId) {
      const template = this.permissionTemplates.find(t => t.id === templateId);
      return template ? template.permissions : [];
    },
    
    getUserName(userId) {
      const user = this.users.find(u => u.id === userId);
      return user ? user.name : '';
    },
    
    applyPermissions() {
      if (this.canApply) {
        const assignmentData = {
          users: this.selectedUsers,
          permissions: this.finalPermissions,
          template: this.selectedTemplate,
          options: this.applicationOptions
        };
        this.$emit('apply', assignmentData);
      }
    }
  }
};
</script>

<style scoped>
.permission-assignment-wizard {
  max-width: 900px;
  margin: 0 auto;
  background: white;
  border-radius: 8px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
}

.step-content {
  min-height: 500px;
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


