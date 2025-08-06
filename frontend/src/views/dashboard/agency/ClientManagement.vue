<template>
  <div class="client-management">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">
          <i class="fas fa-users"></i>
          Client Management
        </h1>
        <p class="page-description">
          Client profiles, communication history, and relationship management
        </p>
      </div>
      <div class="header-actions">
        <button @click="addClient" class="btn btn-primary">
          <i class="fas fa-plus me-2"></i>
          Add Client
        </button>
      </div>
    </div>

    <!-- Client Overview Cards -->
    <div class="client-overview">
      <div class="client-card">
        <div class="card-icon">
          <i class="fas fa-building"></i>
        </div>
        <div class="card-content">
          <div class="card-value">{{ clientData.totalClients }}</div>
          <div class="card-label">Total Clients</div>
          <div class="card-change positive">
            <i class="fas fa-arrow-up"></i>
            +{{ clientData.newClients }} this month
          </div>
        </div>
      </div>

      <div class="client-card">
        <div class="card-icon">
          <i class="fas fa-chart-line"></i>
        </div>
        <div class="card-content">
          <div class="card-value">${{ formatCurrency(clientData.avgRevenue) }}</div>
          <div class="card-label">Avg Revenue per Client</div>
          <div class="card-change positive">
            <i class="fas fa-arrow-up"></i>
            +{{ clientData.revenueGrowth }}% growth
          </div>
        </div>
      </div>

      <div class="client-card">
        <div class="card-icon">
          <i class="fas fa-handshake"></i>
        </div>
        <div class="card-content">
          <div class="card-value">{{ clientData.retentionRate }}%</div>
          <div class="card-label">Client Retention Rate</div>
          <div class="card-change positive">
            <i class="fas fa-arrow-up"></i>
            +{{ clientData.retentionImprovement }}% improvement
          </div>
        </div>
      </div>
    </div>

    <!-- Client List -->
    <div class="clients-section">
      <div class="section-header">
        <h3>Client Portfolio</h3>
        <div class="section-actions">
          <div class="search-box">
            <i class="fas fa-search"></i>
            <input 
              v-model="searchQuery" 
              type="text" 
              placeholder="Search clients..."
              class="form-control"
            >
          </div>
          <select v-model="statusFilter" class="form-select form-select-sm">
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="pending">Pending</option>
          </select>
        </div>
      </div>

      <div class="clients-grid">
        <div 
          v-for="client in filteredClients" 
          :key="client.id"
          class="client-item"
          :class="client.status"
        >
          <div class="client-header">
            <div class="client-avatar">
              <img v-if="client.avatar" :src="client.avatar" :alt="client.name">
              <div v-else class="avatar-placeholder">
                {{ client.name.charAt(0) }}
              </div>
            </div>
            <div class="client-info">
              <h4>{{ client.name }}</h4>
              <p>{{ client.industry }}</p>
            </div>
            <div class="client-status">
              <span class="status-badge" :class="client.status">
                {{ client.status }}
              </span>
            </div>
          </div>

          <div class="client-metrics">
            <div class="metric">
              <span class="metric-label">Monthly Spend</span>
              <span class="metric-value">${{ formatCurrency(client.monthlySpend) }}</span>
            </div>
            <div class="metric">
              <span class="metric-label">ROAS</span>
              <span class="metric-value">{{ client.roas }}x</span>
            </div>
            <div class="metric">
              <span class="metric-label">Campaigns</span>
              <span class="metric-value">{{ client.activeCampaigns }}</span>
            </div>
          </div>

          <div class="client-contact">
            <div class="contact-info">
              <i class="fas fa-envelope"></i>
              <span>{{ client.email }}</span>
            </div>
            <div class="contact-info">
              <i class="fas fa-phone"></i>
              <span>{{ client.phone }}</span>
            </div>
          </div>

          <div class="client-actions">
            <button @click="viewClient(client)" class="btn btn-sm btn-outline-primary">
              View Profile
            </button>
            <button @click="contactClient(client)" class="btn btn-sm btn-primary">
              Contact
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

// TypeScript Interfaces
interface ClientData {
  totalClients: number
  newClients: number
  avgRevenue: number
  revenueGrowth: number
  retentionRate: number
  retentionImprovement: number
}

interface Client {
  id: string
  name: string
  industry: string
  email: string
  phone: string
  avatar?: string
  status: 'active' | 'inactive' | 'pending'
  monthlySpend: number
  roas: number
  activeCampaigns: number
}

const notificationStore = useNotificationStore()

// State
const searchQuery = ref('')
const statusFilter = ref('all')

// Client Data
const clientData = ref<ClientData>({
  totalClients: 24,
  newClients: 3,
  avgRevenue: 45000,
  revenueGrowth: 18,
  retentionRate: 92,
  retentionImprovement: 5
})

// Clients
const clients = ref<Client[]>([
  {
    id: '1',
    name: 'TechCorp Inc.',
    industry: 'Technology',
    email: 'contact@techcorp.com',
    phone: '+1 (555) 123-4567',
    status: 'active',
    monthlySpend: 75000,
    roas: 4.8,
    activeCampaigns: 8
  },
  {
    id: '2',
    name: 'RetailBrand',
    industry: 'E-commerce',
    email: 'marketing@retailbrand.com',
    phone: '+1 (555) 234-5678',
    status: 'active',
    monthlySpend: 45000,
    roas: 3.2,
    activeCampaigns: 5
  },
  {
    id: '3',
    name: 'StartupXYZ',
    industry: 'SaaS',
    email: 'growth@startupxyz.com',
    phone: '+1 (555) 345-6789',
    status: 'pending',
    monthlySpend: 25000,
    roas: 2.1,
    activeCampaigns: 3
  },
  {
    id: '4',
    name: 'HealthCare Plus',
    industry: 'Healthcare',
    email: 'admin@healthcareplus.com',
    phone: '+1 (555) 456-7890',
    status: 'active',
    monthlySpend: 60000,
    roas: 5.2,
    activeCampaigns: 6
  }
])

// Computed Properties
const filteredClients = computed(() => {
  let filtered = clients.value

  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(client => 
      client.name.toLowerCase().includes(query) ||
      client.industry.toLowerCase().includes(query) ||
      client.email.toLowerCase().includes(query)
    )
  }

  // Filter by status
  if (statusFilter.value !== 'all') {
    filtered = filtered.filter(client => client.status === statusFilter.value)
  }

  return filtered
})

// Methods
const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value)
}

const addClient = (): void => {
  notificationStore.addNotification({
    type: 'info',
    message: 'Opening client creation form...'
  })
}

const viewClient = (client: Client): void => {
  notificationStore.addNotification({
    type: 'info',
    message: `Viewing profile for ${client.name}`
  })
}

const contactClient = (client: Client): void => {
  notificationStore.addNotification({
    type: 'info',
    message: `Opening communication with ${client.name}`
  })
}
</script>

<style scoped>
.client-management {
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #e9ecef;
}

.header-content h1 {
  margin: 0;
  color: #2c3e50;
  font-size: 2rem;
  font-weight: 600;
}

.header-content h1 i {
  margin-right: 0.75rem;
  color: #17a2b8;
}

.page-description {
  margin: 0.5rem 0 0 0;
  color: #6c757d;
  font-size: 1.1rem;
}

.client-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.client-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 1rem;
}

.card-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  background: linear-gradient(135deg, #17a2b8, #20c997);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.5rem;
}

.card-content {
  flex: 1;
}

.card-value {
  font-size: 2rem;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 0.25rem;
}

.card-label {
  color: #6c757d;
  font-weight: 500;
  margin-bottom: 0.5rem;
}

.card-change {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.875rem;
  font-weight: 600;
}

.card-change.positive {
  color: #28a745;
}

.clients-section {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem 1.5rem 0 1.5rem;
  margin-bottom: 1rem;
}

.section-header h3 {
  margin: 0;
  color: #2c3e50;
  font-weight: 600;
}

.section-actions {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.search-box {
  position: relative;
  display: flex;
  align-items: center;
}

.search-box i {
  position: absolute;
  left: 0.75rem;
  color: #6c757d;
  z-index: 1;
}

.search-box input {
  padding-left: 2.5rem;
  width: 250px;
}

.clients-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 1.5rem;
  padding: 0 1.5rem 1.5rem 1.5rem;
}

.client-item {
  border: 1px solid #e9ecef;
  border-radius: 12px;
  padding: 1.5rem;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.client-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.client-item.active {
  border-left: 4px solid #28a745;
}

.client-item.pending {
  border-left: 4px solid #ffc107;
}

.client-item.inactive {
  border-left: 4px solid #6c757d;
}

.client-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.client-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
}

.client-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #17a2b8, #20c997);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 1.25rem;
}

.client-info {
  flex: 1;
}

.client-info h4 {
  margin: 0 0 0.25rem 0;
  color: #2c3e50;
  font-weight: 600;
}

.client-info p {
  margin: 0;
  color: #6c757d;
  font-size: 0.875rem;
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 500;
  text-transform: capitalize;
}

.status-badge.active {
  background: #d1edff;
  color: #0c63e4;
}

.status-badge.pending {
  background: #fff3cd;
  color: #856404;
}

.status-badge.inactive {
  background: #f8d7da;
  color: #721c24;
}

.client-metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
  margin-bottom: 1rem;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 8px;
}

.metric {
  text-align: center;
}

.metric-label {
  display: block;
  font-size: 0.875rem;
  color: #6c757d;
  margin-bottom: 0.25rem;
}

.metric-value {
  display: block;
  font-weight: 600;
  color: #2c3e50;
  font-size: 1.1rem;
}

.client-contact {
  margin-bottom: 1rem;
}

.contact-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
  color: #495057;
}

.contact-info i {
  width: 16px;
  color: #6c757d;
}

.client-actions {
  display: flex;
  gap: 0.75rem;
}

@media (max-width: 768px) {
  .client-management {
    padding: 1rem;
  }
  
  .page-header {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }
  
  .client-overview {
    grid-template-columns: 1fr;
  }
  
  .section-actions {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-box input {
    width: 100%;
  }
  
  .clients-grid {
    grid-template-columns: 1fr;
  }
  
  .client-metrics {
    grid-template-columns: 1fr;
  }
}
</style>
