<template>
  <div class="roles-container">
    <div class="page-header">
      <div class="flex justify-between items-center">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Roles & Permissions</h1>
          <p class="text-gray-600 mt-2">Manage user roles and their permissions</p>
        </div>
        <button
          @click="showCreateModal = true"
          class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          Create Role
        </button>
      </div>
    </div>

    <!-- Roles Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
      <div
        v-for="role in roles"
        :key="role.id"
        class="bg-white rounded-lg shadow-sm border p-6 hover:shadow-md transition-shadow"
      >
        <div class="flex justify-between items-start mb-4">
          <div>
            <h3 class="text-lg font-semibold text-gray-900">{{ role.name }}</h3>
            <p class="text-sm text-gray-600 mt-1">{{ role.description }}</p>
          </div>
          <div class="flex space-x-2">
            <button
              @click="editRole(role)"
              class="text-blue-600 hover:text-blue-800"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button
              @click="deleteRole(role.id)"
              class="text-red-600 hover:text-red-800"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>

        <div class="space-y-2">
          <div class="flex justify-between text-sm">
            <span class="text-gray-600">Users:</span>
            <span class="font-medium">{{ role.userCount }}</span>
          </div>
          <div class="flex justify-between text-sm">
            <span class="text-gray-600">Permissions:</span>
            <span class="font-medium">{{ role.permissions.length }}</span>
          </div>
        </div>

        <div class="mt-4">
          <h4 class="text-sm font-medium text-gray-700 mb-2">Key Permissions:</h4>
          <div class="flex flex-wrap gap-1">
            <span
              v-for="permission in role.permissions.slice(0, 3)"
              :key="permission"
              class="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded"
            >
              {{ permission }}
            </span>
            <span
              v-if="role.permissions.length > 3"
              class="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded"
            >
              +{{ role.permissions.length - 3 }} more
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Create/Edit Role Modal -->
    <div
      v-if="showCreateModal || editingRole"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    >
      <div class="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 class="text-lg font-semibold mb-4">
          {{ editingRole ? 'Edit Role' : 'Create New Role' }}
        </h3>
        
        <form @submit.prevent="saveRole" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Role Name</label>
            <input
              v-model="roleForm.name"
              type="text"
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter role name"
            />
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              v-model="roleForm.description"
              rows="3"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter role description"
            ></textarea>
          </div>

          <div class="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              @click="closeModal"
              class="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              {{ editingRole ? 'Update' : 'Create' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'

interface Role {
  id: string
  name: string
  description: string
  userCount: number
  permissions: string[]
}

const showCreateModal = ref(false)
const editingRole = ref<Role | null>(null)
const roles = ref<Role[]>([])

const roleForm = reactive({
  name: '',
  description: ''
})

const loadRoles = async () => {
  // TODO: Implement API call to load roles
  roles.value = [
    {
      id: '1',
      name: 'Super Admin',
      description: 'Full system access and control',
      userCount: 2,
      permissions: ['admin.all', 'users.manage', 'system.configure', 'finance.manage']
    },
    {
      id: '2',
      name: 'Admin',
      description: 'Platform administration and user management',
      userCount: 5,
      permissions: ['users.manage', 'agencies.manage', 'campaigns.moderate']
    },
    {
      id: '3',
      name: 'Agency',
      description: 'Agency management and team oversight',
      userCount: 15,
      permissions: ['campaigns.create', 'team.manage', 'clients.manage']
    },
    {
      id: '4',
      name: 'Media Buyer',
      description: 'Campaign execution and optimization',
      userCount: 25,
      permissions: ['campaigns.execute', 'ads.optimize', 'reports.view']
    }
  ]
}

const editRole = (role: Role) => {
  editingRole.value = role
  roleForm.name = role.name
  roleForm.description = role.description
}

const deleteRole = async (roleId: string) => {
  if (confirm('Are you sure you want to delete this role?')) {
    // TODO: Implement API call to delete role
    roles.value = roles.value.filter(role => role.id !== roleId)
  }
}

const saveRole = async () => {
  // TODO: Implement API call to save role
  console.log('Saving role:', roleForm)
  closeModal()
  await loadRoles()
}

const closeModal = () => {
  showCreateModal.value = false
  editingRole.value = null
  roleForm.name = ''
  roleForm.description = ''
}

onMounted(() => {
  loadRoles()
})
</script>

<style scoped>
.roles-container {
  padding: 20px;
}
</style>


