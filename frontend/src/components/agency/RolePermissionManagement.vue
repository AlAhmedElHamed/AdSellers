<template>
  <div class="role-permission-management bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
    <!-- Header -->
    <div class="header p-4 border-b border-gray-200 bg-gray-50">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 class="text-lg font-semibold text-gray-800">Role & Permission Management</h3>
          <p class="text-sm text-gray-600 mt-1">Configure access levels and permissions for your team</p>
        </div>
        <div class="flex items-center space-x-3">
          <button 
            class="px-3 py-1.5 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            @click="showCreateRoleModal = true"
          >
            <i class="ti ti-plus mr-1"></i>
            Create Role
          </button>
        </div>
      </div>
    </div>
    
    <!-- Tabs -->
    <div class="tabs border-b border-gray-200">
      <div class="flex overflow-x-auto">
        <button 
          v-for="tab in tabs" 
          :key="tab.id"
          class="px-4 py-3 text-sm font-medium whitespace-nowrap focus:outline-none"
          :class="activeTab === tab.id ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'"
          @click="activeTab = tab.id"
        >
          <i :class="[tab.icon, 'mr-1']"></i>
          {{ tab.label }}
        </button>
      </div>
    </div>
    
    <!-- Roles Tab Content -->
    <div v-if="activeTab === 'roles'" class="p-4">
      <div class="mb-4">
        <div class="relative">
          <input 
            type="text" 
            v-model="rolesSearchQuery" 
            placeholder="Search roles..." 
            class="text-sm border border-gray-300 rounded-md px-3 py-1.5 pl-8 bg-white w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <div class="absolute inset-y-0 left-0 flex items-center pl-2 pointer-events-none">
            <i class="ti ti-search text-gray-400 text-sm"></i>
          </div>
        </div>
      </div>
      
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role Name</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Members</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Updated</th>
              <th scope="col" class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-if="filteredRoles.length === 0">
              <td colspan="5" class="px-6 py-4 text-center text-sm text-gray-500">
                No roles found. Try adjusting your search or create a new role.
              </td>
            </tr>
            <tr v-for="role in filteredRoles" :key="role.id" class="hover:bg-gray-50">
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                  <div class="flex-shrink-0 h-8 w-8 rounded-md bg-blue-100 flex items-center justify-center">
                    <i :class="[role.icon, 'text-blue-600']"></i>
                  </div>
                  <div class="ml-3">
                    <div class="text-sm font-medium text-gray-900">{{ role.name }}</div>
                    <div class="text-xs text-gray-500">{{ role.isDefault ? 'Default Role' : '' }}</div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4">
                <div class="text-sm text-gray-900">{{ role.description }}</div>
              </td>
              <td class="px-6 py-4">
                <div class="flex -space-x-2 overflow-hidden">
                  <template v-if="role.members.length > 0">
                    <img 
                      v-for="(member, index) in role.members.slice(0, 3)" 
                      :key="index"
                      class="inline-block h-6 w-6 rounded-full ring-2 ring-white" 
                      :src="member.avatar" 
                      :alt="member.name"
                    />
                    <span 
                      v-if="role.members.length > 3" 
                      class="flex items-center justify-center h-6 w-6 rounded-full bg-gray-200 text-xs font-medium text-gray-500 ring-2 ring-white"
                    >
                      +{{ role.members.length - 3 }}
                    </span>
                  </template>
                  <span v-else class="text-sm text-gray-500">No members</span>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ role.lastUpdated }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <button 
                  class="text-blue-600 hover:text-blue-900 mr-3"
                  @click="editRole(role)"
                >
                  Edit
                </button>
                <button 
                  v-if="!role.isDefault"
                  class="text-red-600 hover:text-red-900"
                  @click="confirmDeleteRole(role)"
                >
                  Delete
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    
    <!-- Permissions Tab Content -->
    <div v-if="activeTab === 'permissions'" class="p-4">
      <div class="mb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="relative">
          <input 
            type="text" 
            v-model="permissionsSearchQuery" 
            placeholder="Search permissions..." 
            class="text-sm border border-gray-300 rounded-md px-3 py-1.5 pl-8 bg-white w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <div class="absolute inset-y-0 left-0 flex items-center pl-2 pointer-events-none">
            <i class="ti ti-search text-gray-400 text-sm"></i>
          </div>
        </div>
        
        <div class="flex items-center space-x-3">
          <div class="relative">
            <select 
              v-model="selectedCategory" 
              class="text-sm border border-gray-300 rounded-md px-3 py-1.5 pr-8 bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Categories</option>
              <option v-for="category in permissionCategories" :key="category" :value="category">{{ category }}</option>
            </select>
            <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
              <i class="ti ti-chevron-down text-xs"></i>
            </div>
          </div>
          
          <div class="relative">
            <select 
              v-model="selectedRole" 
              class="text-sm border border-gray-300 rounded-md px-3 py-1.5 pr-8 bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Roles</option>
              <option v-for="role in roles" :key="role.id" :value="role.id">{{ role.name }}</option>
            </select>
            <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
              <i class="ti ti-chevron-down text-xs"></i>
            </div>
          </div>
        </div>
      </div>
      
      <div v-if="filteredPermissions.length === 0" class="text-center py-8">
        <div class="text-gray-400 mb-2">
          <i class="ti ti-lock-off text-4xl"></i>
        </div>
        <h4 class="text-lg font-medium text-gray-700">No permissions found</h4>
        <p class="text-sm text-gray-500 mt-1">Try adjusting your search or filters</p>
      </div>
      
      <div v-else>
        <div v-for="(permissionGroup, category) in groupedPermissions" :key="category" class="mb-6">
          <h4 class="text-md font-medium text-gray-700 mb-3 flex items-center">
            <i :class="getCategoryIcon(category)" class="mr-2"></i>
            {{ category }}
          </h4>
          
          <div class="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div class="overflow-x-auto">
              <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                  <tr>
                    <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Permission</th>
                    <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                    <th v-for="role in roles" :key="role.id" scope="col" class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {{ role.name }}
                    </th>
                  </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                  <tr v-for="permission in permissionGroup" :key="permission.id" class="hover:bg-gray-50">
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="text-sm font-medium text-gray-900">{{ permission.name }}</div>
                      <div class="text-xs text-gray-500">{{ permission.code }}</div>
                    </td>
                    <td class="px-6 py-4">
                      <div class="text-sm text-gray-900">{{ permission.description }}</div>
                    </td>
                    <td v-for="role in roles" :key="role.id" class="px-6 py-4 whitespace-nowrap text-center">
                      <div class="flex justify-center">
                        <input 
                          type="checkbox" 
                          :checked="hasPermission(role.id, permission.id)" 
                          @change="togglePermission(role.id, permission.id, $event)"
                          class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          :disabled="role.isDefault && permission.isRequired"
                        />
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      
      <div class="mt-6 flex justify-end">
        <button 
          class="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          @click="savePermissionChanges"
          :disabled="!hasPermissionChanges"
        >
          <i class="ti ti-device-floppy mr-1"></i>
          Save Changes
        </button>
      </div>
    </div>
    
    <!-- Members Tab Content -->
    <div v-if="activeTab === 'members'" class="p-4">
      <div class="mb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="relative">
          <input 
            type="text" 
            v-model="membersSearchQuery" 
            placeholder="Search team members..." 
            class="text-sm border border-gray-300 rounded-md px-3 py-1.5 pl-8 bg-white w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <div class="absolute inset-y-0 left-0 flex items-center pl-2 pointer-events-none">
            <i class="ti ti-search text-gray-400 text-sm"></i>
          </div>
        </div>
        
        <div class="flex items-center space-x-3">
          <div class="relative">
            <select 
              v-model="selectedMemberRole" 
              class="text-sm border border-gray-300 rounded-md px-3 py-1.5 pr-8 bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Roles</option>
              <option v-for="role in roles" :key="role.id" :value="role.id">{{ role.name }}</option>
            </select>
            <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
              <i class="ti ti-chevron-down text-xs"></i>
            </div>
          </div>
        </div>
      </div>
      
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Member</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
              <th scope="col" class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-if="filteredMembers.length === 0">
              <td colspan="5" class="px-6 py-4 text-center text-sm text-gray-500">
                No members found. Try adjusting your search or filters.
              </td>
            </tr>
            <tr v-for="member in filteredMembers" :key="member.id" class="hover:bg-gray-50">
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                  <div class="flex-shrink-0 h-8 w-8">
                    <img class="h-8 w-8 rounded-full" :src="member.avatar" :alt="member.name" />
                  </div>
                  <div class="ml-3">
                    <div class="text-sm font-medium text-gray-900">{{ member.name }}</div>
                    <div class="text-xs text-gray-500">{{ member.title }}</div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">{{ member.email }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span 
                  class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" 
                  :class="getDepartmentClass(member.department)"
                >
                  {{ member.department }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="relative">
                  <select 
                    v-model="member.roleId" 
                    class="text-sm border border-gray-300 rounded-md px-3 py-1 pr-8 bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    @change="updateMemberRole(member.id, $event)"
                  >
                    <option v-for="role in roles" :key="role.id" :value="role.id">{{ role.name }}</option>
                  </select>
                  <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                    <i class="ti ti-chevron-down text-xs"></i>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <button 
                  class="text-blue-600 hover:text-blue-900"
                  @click="viewMemberPermissions(member)"
                >
                  View Permissions
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    
    <!-- Create/Edit Role Modal -->
    <div v-if="showCreateRoleModal || showEditRoleModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
        <div class="modal-header p-4 border-b border-gray-200">
          <h3 class="text-lg font-semibold text-gray-800">
            {{ showEditRoleModal ? 'Edit Role' : 'Create New Role' }}
          </h3>
        </div>
        
        <div class="modal-body p-4">
          <form @submit.prevent="showEditRoleModal ? updateRole() : createRole()">
            <div class="form-group mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-1">Role Name</label>
              <input 
                type="text" 
                v-model="roleForm.name" 
                class="w-full text-sm border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
            
            <div class="form-group mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea 
                v-model="roleForm.description" 
                rows="3"
                class="w-full text-sm border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              ></textarea>
            </div>
            
            <div class="form-group mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-1">Icon</label>
              <div class="grid grid-cols-6 gap-2">
                <button 
                  v-for="icon in availableIcons" 
                  :key="icon"
                  type="button"
                  class="p-2 rounded-md focus:outline-none"
                  :class="roleForm.icon === icon ? 'bg-blue-100 text-blue-600 border border-blue-300' : 'hover:bg-gray-100 text-gray-600'"
                  @click="roleForm.icon = icon"
                >
                  <i :class="icon"></i>
                </button>
              </div>
            </div>
            
            <div class="form-group mb-4" v-if="!showEditRoleModal || !editingRole?.isDefault">
              <label class="flex items-center">
                <input type="checkbox" v-model="roleForm.isDefault" class="form-checkbox h-4 w-4 text-blue-600">
                <span class="ml-2 text-sm text-gray-700">Set as default role for new members</span>
              </label>
            </div>
            
            <div class="modal-footer flex justify-end space-x-2 pt-4 border-t border-gray-200">
              <button 
                type="button"
                class="px-3 py-1.5 border border-gray-300 text-gray-700 text-sm rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                @click="cancelRoleModal"
              >
                Cancel
              </button>
              <button 
                type="submit"
                class="px-3 py-1.5 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                {{ showEditRoleModal ? 'Update Role' : 'Create Role' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
    
    <!-- Delete Role Confirmation Modal -->
    <div v-if="showDeleteRoleModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
        <div class="modal-header p-4 border-b border-gray-200">
          <h3 class="text-lg font-semibold text-gray-800">Confirm Delete</h3>
        </div>
        
        <div class="modal-body p-4">
          <div class="text-center mb-4">
            <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
              <i class="ti ti-alert-triangle text-red-600 text-xl"></i>
            </div>
            <h3 class="text-lg font-medium text-gray-900">Delete Role</h3>
            <div class="mt-2">
              <p class="text-sm text-gray-500">
                Are you sure you want to delete the role "{{ roleToDelete?.name }}"? This action cannot be undone.
              </p>
            </div>
          </div>
          
          <div v-if="roleToDelete && roleToDelete.members.length > 0" class="bg-yellow-50 border border-yellow-200 rounded-md p-3 mb-4">
            <div class="flex">
              <div class="flex-shrink-0">
                <i class="ti ti-alert-circle text-yellow-600"></i>
              </div>
              <div class="ml-3">
                <h3 class="text-sm font-medium text-yellow-800">Warning</h3>
                <div class="text-sm text-yellow-700">
                  <p>This role is currently assigned to {{ roleToDelete.members.length }} member(s). Please reassign these members to another role before deleting.</p>
                </div>
              </div>
            </div>
          </div>
          
          <div class="form-group mb-4" v-if="roleToDelete && roleToDelete.members.length > 0">
            <label class="block text-sm font-medium text-gray-700 mb-1">Reassign Members To</label>
            <div class="relative">
              <select 
                v-model="reassignRoleId" 
                class="w-full text-sm border border-gray-300 rounded-md px-3 py-2 pr-8 bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option v-for="role in roles.filter(r => r.id !== roleToDelete.id)" :key="role.id" :value="role.id">{{ role.name }}</option>
              </select>
              <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                <i class="ti ti-chevron-down text-xs"></i>
              </div>
            </div>
          </div>
          
          <div class="modal-footer flex justify-end space-x-2 pt-4 border-t border-gray-200">
            <button 
              type="button"
              class="px-3 py-1.5 border border-gray-300 text-gray-700 text-sm rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              @click="showDeleteRoleModal = false"
            >
              Cancel
            </button>
            <button 
              type="button"
              class="px-3 py-1.5 bg-red-600 text-white text-sm rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
              @click="deleteRole"
              :disabled="roleToDelete && roleToDelete.members.length > 0 && !reassignRoleId"
            >
              Delete Role
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Member Permissions Modal -->
    <div v-if="showMemberPermissionsModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4">
        <div class="modal-header p-4 border-b border-gray-200 flex items-center justify-between">
          <h3 class="text-lg font-semibold text-gray-800">
            Permissions for {{ selectedMember?.name }}
          </h3>
          <button 
            class="text-gray-400 hover:text-gray-500 focus:outline-none"
            @click="showMemberPermissionsModal = false"
          >
            <i class="ti ti-x"></i>
          </button>
        </div>
        
        <div class="modal-body p-4">
          <div class="mb-4 flex items-center">
            <div class="flex-shrink-0 h-10 w-10">
              <img class="h-10 w-10 rounded-full" :src="selectedMember?.avatar" :alt="selectedMember?.name" />
            </div>
            <div class="ml-3">
              <div class="text-sm font-medium text-gray-900">{{ selectedMember?.name }}</div>
              <div class="text-xs text-gray-500">{{ selectedMember?.email }}</div>
            </div>
            <div class="ml-auto">
              <span 
                class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium" 
                :class="getRoleClass(selectedMember?.roleId)"
              >
                {{ getRoleName(selectedMember?.roleId) }}
              </span>
            </div>
          </div>
          
          <div class="bg-gray-50 rounded-md p-3 mb-4">
            <div class="text-sm text-gray-700">
              <p>This member inherits all permissions from their assigned role. You can override specific permissions below.</p>
            </div>
          </div>
          
          <div class="overflow-y-auto max-h-96">
            <div v-for="(permissionGroup, category) in groupedPermissions" :key="category" class="mb-6">
              <h4 class="text-md font-medium text-gray-700 mb-3 flex items-center">
                <i :class="getCategoryIcon(category)" class="mr-2"></i>
                {{ category }}
              </h4>
              
              <div class="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <table class="min-w-full divide-y divide-gray-200">
                  <thead class="bg-gray-50">
                    <tr>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Permission</th>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                      <th scope="col" class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Role Default</th>
                      <th scope="col" class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Override</th>
                    </tr>
                  </thead>
                  <tbody class="bg-white divide-y divide-gray-200">
                    <tr v-for="permission in permissionGroup" :key="permission.id" class="hover:bg-gray-50">
                      <td class="px-6 py-4 whitespace-nowrap">
                        <div class="text-sm font-medium text-gray-900">{{ permission.name }}</div>
                        <div class="text-xs text-gray-500">{{ permission.code }}</div>
                      </td>
                      <td class="px-6 py-4">
                        <div class="text-sm text-gray-900">{{ permission.description }}</div>
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-center">
                        <span 
                          class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium" 
                          :class="hasPermission(selectedMember?.roleId, permission.id) ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'"
                        >
                          {{ hasPermission(selectedMember?.roleId, permission.id) ? 'Allowed' : 'Denied' }}
                        </span>
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-center">
                        <div class="flex justify-center">
                          <select 
                            v-model="memberPermissionOverrides[permission.id]" 
                            class="text-xs border border-gray-300 rounded-md px-2 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          >
                            <option value="default">Default</option>
                            <option value="allow">Allow</option>
                            <option value="deny">Deny</option>
                          </select>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          
          <div class="modal-footer flex justify-end space-x-2 pt-4 border-t border-gray-200">
            <button 
              type="button"
              class="px-3 py-1.5 border border-gray-300 text-gray-700 text-sm rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              @click="showMemberPermissionsModal = false"
            >
              Cancel
            </button>
            <button 
              type="button"
              class="px-3 py-1.5 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              @click="saveMemberPermissionOverrides"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

// Props
interface Props {
  agencyId?: string
}

const props = withDefaults(defineProps<Props>(), {
  agencyId: 'current'
})

// State
const activeTab = ref('roles')
const rolesSearchQuery = ref('')
const permissionsSearchQuery = ref('')
const membersSearchQuery = ref('')
const selectedCategory = ref('all')
const selectedRole = ref('all')
const selectedMemberRole = ref('all')
const showCreateRoleModal = ref(false)
const showEditRoleModal = ref(false)
const showDeleteRoleModal = ref(false)
const showMemberPermissionsModal = ref(false)
const editingRole = ref<any>(null)
const roleToDelete = ref<any>(null)
const selectedMember = ref<any>(null)
const reassignRoleId = ref<number | null>(null)
const hasPermissionChanges = ref(false)

// Form state
const roleForm = ref({
  name: '',
  description: '',
  icon: 'ti ti-users',
  isDefault: false
})

// Tabs
const tabs = [
  { id: 'roles', label: 'Roles', icon: 'ti ti-users' },
  { id: 'permissions', label: 'Permissions', icon: 'ti ti-lock' },
  { id: 'members', label: 'Team Members', icon: 'ti ti-user' }
]

// Available icons for roles
const availableIcons = [
  'ti ti-users',
  'ti ti-user-circle',
  'ti ti-user-plus',
  'ti ti-user-check',
  'ti ti-user-star',
  'ti ti-user-shield',
  'ti ti-user-cog',
  'ti ti-user-code',
  'ti ti-user-bolt',
  'ti ti-user-exclamation',
  'ti ti-briefcase',
  'ti ti-building',
  'ti ti-chart-bar',
  'ti ti-palette',
  'ti ti-code',
  'ti ti-settings',
  'ti ti-shield',
  'ti ti-crown',
  'ti ti-star'
]

// Roles data
const roles = ref([
  {
    id: 1,
    name: 'Administrator',
    description: 'Full access to all agency features and settings',
    icon: 'ti ti-shield',
    isDefault: false,
    lastUpdated: 'Oct 15, 2023',
    members: [
      { id: 1, name: 'Alex Johnson', avatar: 'https://randomuser.me/api/portraits/men/32.jpg' }
    ]
  },
  {
    id: 2,
    name: 'Account Manager',
    description: 'Manage client accounts, campaigns, and reporting',
    icon: 'ti ti-users',
    isDefault: true,
    lastUpdated: 'Oct 10, 2023',
    members: [
      { id: 4, name: 'Emily Rodriguez', avatar: 'https://randomuser.me/api/portraits/women/33.jpg' }
    ]
  },
  {
    id: 3,
    name: 'Creative',
    description: 'Access to creative tools and asset management',
    icon: 'ti ti-palette',
    isDefault: false,
    lastUpdated: 'Sep 28, 2023',
    members: [
      { id: 2, name: 'Sarah Williams', avatar: 'https://randomuser.me/api/portraits/women/44.jpg' },
      { id: 8, name: 'Lisa Martinez', avatar: 'https://randomuser.me/api/portraits/women/63.jpg' },
      { id: 6, name: 'Jessica Taylor', avatar: 'https://randomuser.me/api/portraits/women/85.jpg' }
    ]
  },
  {
    id: 4,
    name: 'Analyst',
    description: 'Access to analytics and reporting features',
    icon: 'ti ti-chart-bar',
    isDefault: false,
    lastUpdated: 'Sep 20, 2023',
    members: [
      { id: 3, name: 'Michael Chen', avatar: 'https://randomuser.me/api/portraits/men/67.jpg' }
    ]
  },
  {
    id: 5,
    name: 'Developer',
    description: 'Technical access for development and integration',
    icon: 'ti ti-code',
    isDefault: false,
    lastUpdated: 'Sep 15, 2023',
    members: [
      { id: 5, name: 'David Kim', avatar: 'https://randomuser.me/api/portraits/men/11.jpg' },
      { id: 7, name: 'Robert Wilson', avatar: 'https://randomuser.me/api/portraits/men/45.jpg' }
    ]
  }
])

// Permission categories
const permissionCategories = [
  'Dashboard',
  'Campaigns',
  'Clients',
  'Creative Assets',
  'Analytics',
  'Budget',
  'Team',
  'Settings',
  'Billing'
]

// Permissions data
const permissions = ref([
  // Dashboard permissions
  {
    id: 1,
    name: 'View Dashboard',
    code: 'dashboard.view',
    description: 'Access to view the main dashboard',
    category: 'Dashboard',
    isRequired: true
  },
  {
    id: 2,
    name: 'Customize Dashboard',
    code: 'dashboard.customize',
    description: 'Ability to customize dashboard widgets and layout',
    category: 'Dashboard',
    isRequired: false
  },
  
  // Campaign permissions
  {
    id: 3,
    name: 'View Campaigns',
    code: 'campaigns.view',
    description: 'Access to view all campaigns',
    category: 'Campaigns',
    isRequired: true
  },
  {
    id: 4,
    name: 'Create Campaigns',
    code: 'campaigns.create',
    description: 'Ability to create new campaigns',
    category: 'Campaigns',
    isRequired: false
  },
  {
    id: 5,
    name: 'Edit Campaigns',
    code: 'campaigns.edit',
    description: 'Ability to edit existing campaigns',
    category: 'Campaigns',
    isRequired: false
  },
  {
    id: 6,
    name: 'Delete Campaigns',
    code: 'campaigns.delete',
    description: 'Ability to delete campaigns',
    category: 'Campaigns',
    isRequired: false
  },
  {
    id: 7,
    name: 'Approve Campaigns',
    code: 'campaigns.approve',
    description: 'Ability to approve campaigns for launch',
    category: 'Campaigns',
    isRequired: false
  },
  
  // Client permissions
  {
    id: 8,
    name: 'View Clients',
    code: 'clients.view',
    description: 'Access to view all clients',
    category: 'Clients',
    isRequired: true
  },
  {
    id: 9,
    name: 'Add Clients',
    code: 'clients.add',
    description: 'Ability to add new clients',
    category: 'Clients',
    isRequired: false
  },
  {
    id: 10,
    name: 'Edit Clients',
    code: 'clients.edit',
    description: 'Ability to edit client information',
    category: 'Clients',
    isRequired: false
  },
  {
    id: 11,
    name: 'Delete Clients',
    code: 'clients.delete',
    description: 'Ability to delete clients',
    category: 'Clients',
    isRequired: false
  },
  {
    id: 12,
    name: 'Manage Client Contracts',
    code: 'clients.contracts',
    description: 'Ability to manage client contracts and agreements',
    category: 'Clients',
    isRequired: false
  },
  
  // Creative Assets permissions
  {
    id: 13,
    name: 'View Assets',
    code: 'assets.view',
    description: 'Access to view creative assets',
    category: 'Creative Assets',
    isRequired: true
  },
  {
    id: 14,
    name: 'Upload Assets',
    code: 'assets.upload',
    description: 'Ability to upload new creative assets',
    category: 'Creative Assets',
    isRequired: false
  },
  {
    id: 15,
    name: 'Edit Assets',
    code: 'assets.edit',
    description: 'Ability to edit creative assets',
    category: 'Creative Assets',
    isRequired: false
  },
  {
    id: 16,
    name: 'Delete Assets',
    code: 'assets.delete',
    description: 'Ability to delete creative assets',
    category: 'Creative Assets',
    isRequired: false
  },
  {
    id: 17,
    name: 'Use AI Generation',
    code: 'assets.ai',
    description: 'Access to AI-powered asset generation tools',
    category: 'Creative Assets',
    isRequired: false
  },
  
  // Analytics permissions
  {
    id: 18,
    name: 'View Analytics',
    code: 'analytics.view',
    description: 'Access to view analytics and reports',
    category: 'Analytics',
    isRequired: true
  },
  {
    id: 19,
    name: 'Export Reports',
    code: 'analytics.export',
    description: 'Ability to export analytics reports',
    category: 'Analytics',
    isRequired: false
  },
  {
    id: 20,
    name: 'Create Custom Reports',
    code: 'analytics.custom',
    description: 'Ability to create custom analytics reports',
    category: 'Analytics',
    isRequired: false
  },
  
  // Budget permissions
  {
    id: 21,
    name: 'View Budget',
    code: 'budget.view',
    description: 'Access to view budget information',
    category: 'Budget',
    isRequired: true
  },
  {
    id: 22,
    name: 'Manage Budget',
    code: 'budget.manage',
    description: 'Ability to manage and allocate budget',
    category: 'Budget',
    isRequired: false
  },
  {
    id: 23,
    name: 'Approve Expenses',
    code: 'budget.approve',
    description: 'Ability to approve budget expenses',
    category: 'Budget',
    isRequired: false
  },
  
  // Team permissions
  {
    id: 24,
    name: 'View Team',
    code: 'team.view',
    description: 'Access to view team members',
    category: 'Team',
    isRequired: true
  },
  {
    id: 25,
    name: 'Invite Members',
    code: 'team.invite',
    description: 'Ability to invite new team members',
    category: 'Team',
    isRequired: false
  },
  {
    id: 26,
    name: 'Manage Roles',
    code: 'team.roles',
    description: 'Ability to manage team roles and permissions',
    category: 'Team',
    isRequired: false
  },
  {
    id: 27,
    name: 'Remove Members',
    code: 'team.remove',
    description: 'Ability to remove team members',
    category: 'Team',
    isRequired: false
  },
  
  // Settings permissions
  {
    id: 28,
    name: 'View Settings',
    code: 'settings.view',
    description: 'Access to view agency settings',
    category: 'Settings',
    isRequired: true
  },
  {
    id: 29,
    name: 'Edit Settings',
    code: 'settings.edit',
    description: 'Ability to edit agency settings',
    category: 'Settings',
    isRequired: false
  },
  {
    id: 30,
    name: 'Manage Integrations',
    code: 'settings.integrations',
    description: 'Ability to manage third-party integrations',
    category: 'Settings',
    isRequired: false
  },
  
  // Billing permissions
  {
    id: 31,
    name: 'View Billing',
    code: 'billing.view',
    description: 'Access to view billing information',
    category: 'Billing',
    isRequired: true
  },
  {
    id: 32,
    name: 'Manage Subscription',
    code: 'billing.subscription',
    description: 'Ability to manage agency subscription',
    category: 'Billing',
    isRequired: false
  },
  {
    id: 33,
    name: 'View Invoices',
    code: 'billing.invoices',
    description: 'Access to view and download invoices',
    category: 'Billing',
    isRequired: false
  },
  {
    id: 34,
    name: 'Update Payment Methods',
    code: 'billing.payment',
    description: 'Ability to update payment methods',
    category: 'Billing',
    isRequired: false
  }
])

// Role-Permission mappings
const rolePermissions = ref({
  // Administrator role has all permissions
  1: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34],
  
  // Account Manager role
  2: [1, 2, 3, 4, 5, 8, 9, 10, 13, 14, 18, 19, 21, 24, 28, 31, 33],
  
  // Creative role
  3: [1, 3, 13, 14, 15, 16, 17, 18, 24, 28],
  
  // Analyst role
  4: [1, 3, 8, 13, 18, 19, 20, 21, 24, 28],
  
  // Developer role
  5: [1, 3, 13, 18, 24, 28, 30]
})

// Member permission overrides
const memberPermissionOverrides = ref<Record<number, string>>({})

// Team members data (reusing from TeamMemberDirectory)
const teamMembers = ref([
  {
    id: 1,
    name: 'Alex Johnson',
    title: 'Senior Account Manager',
    email: 'alex.j@adsellers.com',
    phone: '(555) 123-4567',
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    department: 'Management',
    roleId: 1 // Administrator
  },
  {
    id: 2,
    name: 'Sarah Williams',
    title: 'Creative Director',
    email: 's.williams@adsellers.com',
    phone: '(555) 234-5678',
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
    department: 'Creative',
    roleId: 3 // Creative
  },
  {
    id: 3,
    name: 'Michael Chen',
    title: 'Data Analytics Manager',
    email: 'm.chen@adsellers.com',
    phone: '(555) 345-6789',
    avatar: 'https://randomuser.me/api/portraits/men/67.jpg',
    department: 'Analytics',
    roleId: 4 // Analyst
  },
  {
    id: 4,
    name: 'Emily Rodriguez',
    title: 'Campaign Manager',
    email: 'e.rodriguez@adsellers.com',
    phone: '(555) 456-7890',
    avatar: 'https://randomuser.me/api/portraits/women/33.jpg',
    department: 'Account Management',
    roleId: 2 // Account Manager
  },
  {
    id: 5,
    name: 'David Kim',
    title: 'SEO Specialist',
    email: 'd.kim@adsellers.com',
    phone: '(555) 567-8901',
    avatar: 'https://randomuser.me/api/portraits/men/11.jpg',
    department: 'Development',
    roleId: 5 // Developer
  },
  {
    id: 6,
    name: 'Jessica Taylor',
    title: 'Social Media Manager',
    email: 'j.taylor@adsellers.com',
    phone: '(555) 678-9012',
    avatar: 'https://randomuser.me/api/portraits/women/85.jpg',
    department: 'Creative',
    roleId: 3 // Creative
  },
  {
    id: 7,
    name: 'Robert Wilson',
    title: 'Web Developer',
    email: 'r.wilson@adsellers.com',
    phone: '(555) 789-0123',
    avatar: 'https://randomuser.me/api/portraits/men/45.jpg',
    department: 'Development',
    roleId: 5 // Developer
  },
  {
    id: 8,
    name: 'Lisa Martinez',
    title: 'Graphic Designer',
    email: 'l.martinez@adsellers.com',
    phone: '(555) 890-1234',
    avatar: 'https://randomuser.me/api/portraits/women/63.jpg',
    department: 'Creative',
    roleId: 3 // Creative
  }
])

// Computed properties
const filteredRoles = computed(() => {
  if (!rolesSearchQuery.value) return roles.value
  
  const query = rolesSearchQuery.value.toLowerCase()
  return roles.value.filter(role => 
    role.name.toLowerCase().includes(query) || 
    role.description.toLowerCase().includes(query)
  )
})

const filteredPermissions = computed(() => {
  let filtered = [...permissions.value]
  
  // Filter by search query
  if (permissionsSearchQuery.value) {
    const query = permissionsSearchQuery.value.toLowerCase()
    filtered = filtered.filter(permission => 
      permission.name.toLowerCase().includes(query) || 
      permission.description.toLowerCase().includes(query) ||
      permission.code.toLowerCase().includes(query)
    )
  }
  
  // Filter by category
  if (selectedCategory.value !== 'all') {
    filtered = filtered.filter(permission => 
      permission.category === selectedCategory.value
    )
  }
  
  // Filter by role
  if (selectedRole.value !== 'all') {
    const roleId = parseInt(selectedRole.value)
    const rolePerms = rolePermissions.value[roleId] || []
    filtered = filtered.filter(permission => 
      rolePerms.includes(permission.id)
    )
  }
  
  return filtered
})

const groupedPermissions = computed(() => {
  const grouped: Record<string, any[]> = {}
  
  filteredPermissions.value.forEach(permission => {
    if (!grouped[permission.category]) {
      grouped[permission.category] = []
    }
    grouped[permission.category].push(permission)
  })
  
  return grouped
})

const filteredMembers = computed(() => {
  let filtered = [...teamMembers.value]
  
  // Filter by search query
  if (membersSearchQuery.value) {
    const query = membersSearchQuery.value.toLowerCase()
    filtered = filtered.filter(member => 
      member.name.toLowerCase().includes(query) || 
      member.title.toLowerCase().includes(query) ||
      member.email.toLowerCase().includes(query) ||
      member.department.toLowerCase().includes(query)
    )
  }
  
  // Filter by role
  if (selectedMemberRole.value !== 'all') {
    const roleId = parseInt(selectedMemberRole.value)
    filtered = filtered.filter(member => 
      member.roleId === roleId
    )
  }
  
  return filtered
})

// Methods
const getDepartmentClass = (department: string) => {
  switch (department) {
    case 'Management':
      return 'bg-purple-100 text-purple-800'
    case 'Creative':
      return 'bg-pink-100 text-pink-800'
    case 'Account Management':
      return 'bg-blue-100 text-blue-800'
    case 'Analytics':
      return 'bg-green-100 text-green-800'
    case 'Development':
      return 'bg-indigo-100 text-indigo-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

const getRoleClass = (roleId: number) => {
  switch (roleId) {
    case 1: // Administrator
      return 'bg-red-100 text-red-800'
    case 2: // Account Manager
      return 'bg-blue-100 text-blue-800'
    case 3: // Creative
      return 'bg-pink-100 text-pink-800'
    case 4: // Analyst
      return 'bg-green-100 text-green-800'
    case 5: // Developer
      return 'bg-indigo-100 text-indigo-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

const getRoleName = (roleId: number) => {
  const role = roles.value.find(r => r.id === roleId)
  return role ? role.name : 'Unknown Role'
}

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'Dashboard':
      return 'ti ti-dashboard'
    case 'Campaigns':
      return 'ti ti-rocket'
    case 'Clients':
      return 'ti ti-building-store'
    case 'Creative Assets':
      return 'ti ti-photo'
    case 'Analytics':
      return 'ti ti-chart-bar'
    case 'Budget':
      return 'ti ti-cash'
    case 'Team':
      return 'ti ti-users'
    case 'Settings':
      return 'ti ti-settings'
    case 'Billing':
      return 'ti ti-receipt'
    default:
      return 'ti ti-file'
  }
}

const hasPermission = (roleId: number, permissionId: number) => {
  if (!roleId) return false
  return rolePermissions.value[roleId]?.includes(permissionId) || false
}

const togglePermission = (roleId: number, permissionId: number, event: Event) => {
  const checked = (event.target as HTMLInputElement).checked
  
  if (!rolePermissions.value[roleId]) {
    rolePermissions.value[roleId] = []
  }
  
  if (checked && !rolePermissions.value[roleId].includes(permissionId)) {
    rolePermissions.value[roleId].push(permissionId)
  } else if (!checked && rolePermissions.value[roleId].includes(permissionId)) {
    rolePermissions.value[roleId] = rolePermissions.value[roleId].filter(id => id !== permissionId)
  }
  
  hasPermissionChanges.value = true
}

const editRole = (role: any) => {
  editingRole.value = role
  roleForm.value = {
    name: role.name,
    description: role.description,
    icon: role.icon,
    isDefault: role.isDefault
  }
  showEditRoleModal.value = true
}

const confirmDeleteRole = (role: any) => {
  roleToDelete.value = role
  reassignRoleId.value = roles.value.find(r => r.id !== role.id)?.id || null
  showDeleteRoleModal.value = true
}

const createRole = () => {
  // In a real application, this would be an API call
  const newId = Math.max(...roles.value.map(r => r.id)) + 1
  
  const newRole = {
    id: newId,
    name: roleForm.value.name,
    description: roleForm.value.description,
    icon: roleForm.value.icon,
    isDefault: roleForm.value.isDefault,
    lastUpdated: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    members: []
  }
  
  roles.value.push(newRole)
  
  // Initialize permissions for this role
  rolePermissions.value[newId] = [
    // Add basic required permissions
    1, 3, 8, 13, 18, 21, 24, 28, 31
  ]
  
  // If this is set as default, update other roles
  if (newRole.isDefault) {
    roles.value.forEach(role => {
      if (role.id !== newId) {
        role.isDefault = false
      }
    })
  }
  
  cancelRoleModal()
}

const updateRole = () => {
  if (!editingRole.value) return
  
  // In a real application, this would be an API call
  const index = roles.value.findIndex(r => r.id === editingRole.value.id)
  if (index === -1) return
  
  // If this is being set as default, update other roles
  if (roleForm.value.isDefault && !roles.value[index].isDefault) {
    roles.value.forEach(role => {
      if (role.id !== editingRole.value.id) {
        role.isDefault = false
      }
    })
  }
  
  roles.value[index] = {
    ...roles.value[index],
    name: roleForm.value.name,
    description: roleForm.value.description,
    icon: roleForm.value.icon,
    isDefault: roleForm.value.isDefault,
    lastUpdated: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }
  
  cancelRoleModal()
}

const deleteRole = () => {
  if (!roleToDelete.value) return
  
  // In a real application, this would be an API call
  
  // Reassign members if needed
  if (roleToDelete.value.members.length > 0 && reassignRoleId.value) {
    teamMembers.value.forEach(member => {
      if (member.roleId === roleToDelete.value.id) {
        member.roleId = reassignRoleId.value
      }
    })
  }
  
  // Remove role
  roles.value = roles.value.filter(r => r.id !== roleToDelete.value.id)
  
  // Remove role permissions
  delete rolePermissions.value[roleToDelete.value.id]
  
  showDeleteRoleModal.value = false
  roleToDelete.value = null
  reassignRoleId.value = null
}

const cancelRoleModal = () => {
  showCreateRoleModal.value = false
  showEditRoleModal.value = false
  editingRole.value = null
  roleForm.value = {
    name: '',
    description: '',
    icon: 'ti ti-users',
    isDefault: false
  }
}

const savePermissionChanges = () => {
  // In a real application, this would be an API call to save the permission changes
  hasPermissionChanges.value = false
  // Show success message
  alert('Permission changes saved successfully')
}

const updateMemberRole = (memberId: number, event: Event) => {
  const roleId = parseInt((event.target as HTMLSelectElement).value)
  
  // In a real application, this would be an API call
  const memberIndex = teamMembers.value.findIndex(m => m.id === memberId)
  if (memberIndex !== -1) {
    teamMembers.value[memberIndex].roleId = roleId
    
    // Update role members lists
    roles.value.forEach(role => {
      if (role.id === roleId) {
        // Add to new role if not already there
        if (!role.members.some(m => m.id === memberId)) {
          role.members.push({
            id: memberId,
            name: teamMembers.value[memberIndex].name,
            avatar: teamMembers.value[memberIndex].avatar
          })
        }
      } else {
        // Remove from other roles
        role.members = role.members.filter(m => m.id !== memberId)
      }
    })
  }
}

const viewMemberPermissions = (member: any) => {
  selectedMember.value = member
  
  // Reset permission overrides
  memberPermissionOverrides.value = {}
  
  // In a real application, we would fetch the member's permission overrides from the API
  // For now, we'll just use default values
  
  showMemberPermissionsModal.value = true
}

const saveMemberPermissionOverrides = () => {
  // In a real application, this would be an API call to save the member's permission overrides
  
  // Show success message
  alert('Member permission overrides saved successfully')
  
  showMemberPermissionsModal.value = false
}

// Lifecycle hooks
onMounted(() => {
  // In a real application, this would fetch roles, permissions, and team members from an API
  // fetchRolesAndPermissions(props.agencyId)
})
</script>

<style scoped>
.role-permission-management {
  transition: all 0.3s ease;
}

.tabs {
  scrollbar-width: none;
}

.tabs::-webkit-scrollbar {
  display: none;
}

@media (max-width: 768px) {
  .header {
    flex-direction: column;
  }
}
</style>


