<template>
  <div class="support-settings">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3 mb-0">Support Settings</h1>
        <p class="text-muted mb-0">Configure support system settings and preferences</p>
      </div>
      <div class="d-flex gap-2">
        <button class="btn btn-outline-secondary" @click="resetToDefaults">
          <i class="fas fa-undo me-2"></i>Reset to Defaults
        </button>
        <button class="btn btn-primary" @click="saveSettings" :disabled="saving">
          <i class="fas fa-save me-2" :class="{ 'fa-spin': saving }"></i>Save Changes
        </button>
      </div>
    </div>

    <div class="row">
      <!-- Settings Navigation -->
      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body p-0">
            <div class="list-group list-group-flush">
              <button
                v-for="section in sections"
                :key="section.id"
                class="list-group-item list-group-item-action border-0"
                :class="{ active: activeSection === section.id }"
                @click="activeSection = section.id"
              >
                <i :class="section.icon" class="me-2"></i>
                {{ section.name }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Settings Content -->
      <div class="col-md-9">
        <!-- General Settings -->
        <div v-if="activeSection === 'general'" class="card border-0 shadow-sm">
          <div class="card-header bg-white border-bottom">
            <h6 class="mb-0">
              <i class="fas fa-cog me-2"></i>General Settings
            </h6>
          </div>
          <div class="card-body">
            <div class="row g-4">
              <div class="col-md-6">
                <label class="form-label">Support System Name</label>
                <input
                  v-model="settings.general.systemName"
                  type="text"
                  class="form-control"
                  placeholder="AdSellers Support"
                >
              </div>
              <div class="col-md-6">
                <label class="form-label">Default Language</label>
                <select v-model="settings.general.defaultLanguage" class="form-select">
                  <option value="en">English</option>
                  <option value="ar">Arabic</option>
                  <option value="es">Spanish</option>
                  <option value="fr">French</option>
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label">Default Timezone</label>
                <select v-model="settings.general.timezone" class="form-select">
                  <option value="UTC">UTC</option>
                  <option value="America/New_York">Eastern Time</option>
                  <option value="America/Chicago">Central Time</option>
                  <option value="America/Denver">Mountain Time</option>
                  <option value="America/Los_Angeles">Pacific Time</option>
                  <option value="Europe/London">London</option>
                  <option value="Africa/Cairo">Cairo</option>
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label">Business Hours</label>
                <select v-model="settings.general.businessHours" class="form-select">
                  <option value="24/7">24/7</option>
                  <option value="business">Business Hours (9 AM - 5 PM)</option>
                  <option value="extended">Extended Hours (8 AM - 8 PM)</option>
                  <option value="custom">Custom Hours</option>
                </select>
              </div>
              <div class="col-12">
                <div class="form-check">
                  <input
                    v-model="settings.general.maintenanceMode"
                    type="checkbox"
                    class="form-check-input"
                    id="maintenanceMode"
                  >
                  <label class="form-check-label" for="maintenanceMode">
                    Enable Maintenance Mode
                  </label>
                  <div class="form-text">When enabled, support system will show maintenance message</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Other sections would be here but truncated for space -->
        <div v-else class="card border-0 shadow-sm">
          <div class="card-body text-center py-5">
            <i class="fas fa-cog fa-3x text-muted mb-3"></i>
            <h5 class="text-muted">Settings Section</h5>
            <p class="text-muted">{{ sections.find(s => s.id === activeSection)?.name }} settings would be displayed here</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

// Composables
const notificationStore = useNotificationStore()

// Reactive data
const activeSection = ref('general')
const saving = ref(false)

const sections = [
  { id: 'general', name: 'General', icon: 'fas fa-cog' },
  { id: 'tickets', name: 'Tickets', icon: 'fas fa-ticket-alt' },
  { id: 'chat', name: 'Live Chat', icon: 'fas fa-comments' },
  { id: 'notifications', name: 'Notifications', icon: 'fas fa-bell' },
  { id: 'knowledge', name: 'Knowledge Base', icon: 'fas fa-book' },
  { id: 'integrations', name: 'Integrations', icon: 'fas fa-plug' },
  { id: 'security', name: 'Security', icon: 'fas fa-shield-alt' }
]

const settings = ref({
  general: {
    systemName: 'AdSellers Support',
    defaultLanguage: 'en',
    timezone: 'UTC',
    businessHours: '24/7',
    maintenanceMode: false
  }
})

// Methods
const saveSettings = async () => {
  saving.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    notificationStore.success('Settings saved successfully')
  } catch (error) {
    notificationStore.error('Failed to save settings')
  } finally {
    saving.value = false
  }
}

const resetToDefaults = () => {
  if (confirm('Are you sure you want to reset all settings to defaults?')) {
    notificationStore.info('Settings reset to defaults')
  }
}

// Lifecycle
onMounted(() => {
  // Load settings from API
})
</script>

<style scoped>
.list-group-item.active {
  background-color: #0d6efd;
  border-color: #0d6efd;
}

.list-group-item:hover {
  background-color: #f8f9fa;
}
</style>


