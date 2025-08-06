<template>
  <div class="ticket-management">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <h1>Ticket Management</h1>
        <p class="subtitle">Manage and track support tickets efficiently</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-primary">
          <i class="fas fa-plus"></i> Create Ticket
        </button>
        <button class="btn btn-outline">
          <i class="fas fa-filter"></i> Filters
        </button>
        <button class="btn btn-outline">
          <i class="fas fa-download"></i> Export
        </button>
      </div>
    </div>

    <!-- Ticket Filters and Search -->
    <div class="filters-bar">
      <div class="search-container">
        <i class="fas fa-search search-icon"></i>
        <input 
          type="text" 
          class="search-input" 
          placeholder="Search tickets by ID, subject, or customer..."
          v-model="searchQuery"
          @input="handleSearch"
        />
        <button v-if="searchQuery" class="clear-search" @click="clearSearch">
          <i class="fas fa-times"></i>
        </button>
      </div>
      
      <div class="filters-container">
        <div class="filter-group">
          <label>Status</label>
          <select v-model="filters.status" @change="applyFilters">
            <option value="">All Statuses</option>
            <option v-for="status in statusOptions" :key="status.value" :value="status.value">
              {{ status.label }}
            </option>
          </select>
        </div>
        
        <div class="filter-group">
          <label>Priority</label>
          <select v-model="filters.priority" @change="applyFilters">
            <option value="">All Priorities</option>
            <option v-for="priority in priorityOptions" :key="priority.value" :value="priority.value">
              {{ priority.label }}
            </option>
          </select>
        </div>
        
        <div class="filter-group">
          <label>Assigned To</label>
          <select v-model="filters.assignedTo" @change="applyFilters">
            <option value="">All Agents</option>
            <option value="unassigned">Unassigned</option>
            <option v-for="agent in agentOptions" :key="agent.id" :value="agent.id">
              {{ agent.name }}
            </option>
          </select>
        </div>
        
        <div class="filter-group">
          <label>Date Range</label>
          <select v-model="filters.dateRange" @change="applyFilters">
            <option value="">All Time</option>
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="thisWeek">This Week</option>
            <option value="lastWeek">Last Week</option>
            <option value="thisMonth">This Month</option>
            <option value="lastMonth">Last Month</option>
            <option value="custom">Custom Range</option>
          </select>
        </div>
        
        <button class="btn btn-sm btn-outline" @click="resetFilters">
          <i class="fas fa-redo"></i> Reset
        </button>
      </div>
    </div>

    <!-- Active Filters -->
    <div v-if="hasActiveFilters" class="active-filters">
      <div class="active-filters-label">Active Filters:</div>
      <div class="filter-tags">
        <div v-for="(filter, index) in activeFilters" :key="index" class="filter-tag">
          {{ filter.label }}: {{ filter.value }}
          <button class="remove-filter" @click="removeFilter(filter.key)">
            <i class="fas fa-times"></i>
          </button>
        </div>
      </div>
      <button class="clear-all-filters" @click="resetFilters">
        Clear All
      </button>
    </div>

    <!-- Tickets Table -->
    <div class="tickets-table-container">
      <table class="tickets-table">
        <thead>
          <tr>
            <th class="checkbox-cell">
              <input 
                type="checkbox" 
                :checked="allSelected" 
                :indeterminate="someSelected" 
                @change="toggleSelectAll"
              />
            </th>
            <th @click="sortBy('id')" class="sortable">
              ID
              <i v-if="sortColumn === 'id'" :class="['fas', sortDirection === 'asc' ? 'fa-sort-up' : 'fa-sort-down']"></i>
              <i v-else class="fas fa-sort"></i>
            </th>
            <th @click="sortBy('subject')" class="sortable">
              Subject
              <i v-if="sortColumn === 'subject'" :class="['fas', sortDirection === 'asc' ? 'fa-sort-up' : 'fa-sort-down']"></i>
              <i v-else class="fas fa-sort"></i>
            </th>
            <th @click="sortBy('customer')" class="sortable">
              Customer
              <i v-if="sortColumn === 'customer'" :class="['fas', sortDirection === 'asc' ? 'fa-sort-up' : 'fa-sort-down']"></i>
              <i v-else class="fas fa-sort"></i>
            </th>
            <th @click="sortBy('status')" class="sortable">
              Status
              <i v-if="sortColumn === 'status'" :class="['fas', sortDirection === 'asc' ? 'fa-sort-up' : 'fa-sort-down']"></i>
              <i v-else class="fas fa-sort"></i>
            </th>
            <th @click="sortBy('priority')" class="sortable">
              Priority
              <i v-if="sortColumn === 'priority'" :class="['fas', sortDirection === 'asc' ? 'fa-sort-up' : 'fa-sort-down']"></i>
              <i v-else class="fas fa-sort"></i>
            </th>
            <th @click="sortBy('assignedTo')" class="sortable">
              Assigned To
              <i v-if="sortColumn === 'assignedTo'" :class="['fas', sortDirection === 'asc' ? 'fa-sort-up' : 'fa-sort-down']"></i>
              <i v-else class="fas fa-sort"></i>
            </th>
            <th @click="sortBy('createdAt')" class="sortable">
              Created
              <i v-if="sortColumn === 'createdAt'" :class="['fas', sortDirection === 'asc' ? 'fa-sort-up' : 'fa-sort-down']"></i>
              <i v-else class="fas fa-sort"></i>
            </th>
            <th @click="sortBy('updatedAt')" class="sortable">
              Updated
              <i v-if="sortColumn === 'updatedAt'" :class="['fas', sortDirection === 'asc' ? 'fa-sort-up' : 'fa-sort-down']"></i>
              <i v-else class="fas fa-sort"></i>
            </th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="ticket in paginatedTickets" :key="ticket.id" :class="{ 'selected-row': selectedTickets.includes(ticket.id) }">
            <td class="checkbox-cell">
              <input 
                type="checkbox" 
                :checked="selectedTickets.includes(ticket.id)" 
                @change="toggleTicketSelection(ticket.id)"
              />
            </td>
            <td class="id-cell">
              <span class="ticket-id">{{ ticket.id }}</span>
            </td>
            <td class="subject-cell">
              <div class="ticket-subject">
                <span class="subject-text">{{ ticket.subject }}</span>
                <div class="ticket-tags">
                  <span v-for="(tag, tagIndex) in ticket.tags" :key="tagIndex" class="ticket-tag">
                    {{ tag }}
                  </span>
                </div>
              </div>
            </td>
            <td>
              <div class="customer-info">
                <span class="customer-name">{{ ticket.customer }}</span>
                <span class="customer-company">{{ ticket.company }}</span>
              </div>
            </td>
            <td>
              <span class="status-badge" :class="ticket.status.toLowerCase()">{{ ticket.status }}</span>
            </td>
            <td>
              <span class="priority-badge" :class="ticket.priority.toLowerCase()">{{ ticket.priority }}</span>
            </td>
            <td>
              <div v-if="ticket.assignedTo" class="assigned-agent">
                <div class="agent-avatar">
                  <img :src="ticket.assignedToAvatar" :alt="ticket.assignedTo" />
                </div>
                <span class="agent-name">{{ ticket.assignedTo }}</span>
              </div>
              <span v-else class="unassigned">Unassigned</span>
            </td>
            <td>
              <span class="date-time">{{ formatDate(ticket.createdAt) }}</span>
            </td>
            <td>
              <span class="date-time">{{ formatDate(ticket.updatedAt) }}</span>
            </td>
            <td class="actions-cell">
              <div class="ticket-actions">
                <button class="btn-icon" title="View Ticket" @click="viewTicket(ticket.id)">
                  <i class="fas fa-eye"></i>
                </button>
                <button class="btn-icon" title="Edit Ticket" @click="editTicket(ticket.id)">
                  <i class="fas fa-edit"></i>
                </button>
                <button class="btn-icon" title="Assign Ticket" @click="assignTicket(ticket.id)">
                  <i class="fas fa-user-plus"></i>
                </button>
                <div class="dropdown">
                  <button class="btn-icon dropdown-toggle" @click="toggleDropdown(ticket.id)">
                    <i class="fas fa-ellipsis-v"></i>
                  </button>
                  <div v-if="activeDropdown === ticket.id" class="dropdown-menu">
                    <button class="dropdown-item" @click="changeStatus(ticket.id)">
                      <i class="fas fa-exchange-alt"></i> Change Status
                    </button>
                    <button class="dropdown-item" @click="changePriority(ticket.id)">
                      <i class="fas fa-flag"></i> Change Priority
                    </button>
                    <button class="dropdown-item" @click="mergeTicket(ticket.id)">
                      <i class="fas fa-object-group"></i> Merge Ticket
                    </button>
                    <button class="dropdown-item" @click="duplicateTicket(ticket.id)">
                      <i class="fas fa-copy"></i> Duplicate
                    </button>
                    <div class="dropdown-divider"></div>
                    <button class="dropdown-item text-danger" @click="deleteTicket(ticket.id)">
                      <i class="fas fa-trash-alt"></i> Delete
                    </button>
                  </div>
                </div>
              </div>
            </td>
          </tr>
          <tr v-if="paginatedTickets.length === 0">
            <td colspan="10" class="empty-state">
              <div class="empty-state-content">
                <i class="fas fa-ticket-alt empty-icon"></i>
                <h3>No tickets found</h3>
                <p>Try adjusting your search or filter criteria</p>
                <button class="btn btn-primary" @click="resetFilters">
                  Reset Filters
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Bulk Actions Bar (visible when tickets are selected) -->
    <div v-if="selectedTickets.length > 0" class="bulk-actions-bar">
      <div class="selected-count">
        {{ selectedTickets.length }} ticket{{ selectedTickets.length > 1 ? 's' : '' }} selected
      </div>
      <div class="bulk-actions">
        <button class="btn btn-sm btn-outline" @click="bulkAssign">
          <i class="fas fa-user-plus"></i> Assign
        </button>
        <button class="btn btn-sm btn-outline" @click="bulkChangeStatus">
          <i class="fas fa-exchange-alt"></i> Change Status
        </button>
        <button class="btn btn-sm btn-outline" @click="bulkChangePriority">
          <i class="fas fa-flag"></i> Change Priority
        </button>
        <button class="btn btn-sm btn-outline" @click="bulkMerge">
          <i class="fas fa-object-group"></i> Merge
        </button>
        <button class="btn btn-sm btn-danger" @click="bulkDelete">
          <i class="fas fa-trash-alt"></i> Delete
        </button>
      </div>
      <button class="btn btn-sm btn-link" @click="clearSelection">
        Cancel
      </button>
    </div>

    <!-- Pagination -->
    <div class="pagination-container">
      <div class="pagination-info">
        Showing {{ paginationStart }} to {{ paginationEnd }} of {{ filteredTickets.length }} tickets
      </div>
      <div class="pagination-controls">
        <button 
          class="btn btn-icon pagination-btn" 
          :disabled="currentPage === 1" 
          @click="goToPage(1)"
        >
          <i class="fas fa-angle-double-left"></i>
        </button>
        <button 
          class="btn btn-icon pagination-btn" 
          :disabled="currentPage === 1" 
          @click="goToPage(currentPage - 1)"
        >
          <i class="fas fa-angle-left"></i>
        </button>
        
        <div class="pagination-pages">
          <button 
            v-for="page in visiblePageNumbers" 
            :key="page" 
            class="pagination-page" 
            :class="{ active: currentPage === page }"
            @click="goToPage(page)"
          >
            {{ page }}
          </button>
        </div>
        
        <button 
          class="btn btn-icon pagination-btn" 
          :disabled="currentPage === totalPages" 
          @click="goToPage(currentPage + 1)"
        >
          <i class="fas fa-angle-right"></i>
        </button>
        <button 
          class="btn btn-icon pagination-btn" 
          :disabled="currentPage === totalPages" 
          @click="goToPage(totalPages)"
        >
          <i class="fas fa-angle-double-right"></i>
        </button>
      </div>
      <div class="pagination-size">
        <select v-model="pageSize" @change="handlePageSizeChange">
          <option :value="10">10 per page</option>
          <option :value="25">25 per page</option>
          <option :value="50">50 per page</option>
          <option :value="100">100 per page</option>
        </select>
      </div>
    </div>

    <!-- Modals -->
    <!-- Assign Ticket Modal -->
    <div v-if="showAssignModal" class="modal-overlay" @click="closeModal('assign')">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>Assign Ticket{{ selectedTickets.length > 1 ? 's' : '' }}</h3>
          <button class="btn-icon close-btn" @click="closeModal('assign')">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <p>Select an agent to assign the ticket{{ selectedTickets.length > 1 ? 's' : '' }} to:</p>
          <div class="agent-list">
            <div 
              v-for="agent in agentOptions" 
              :key="agent.id" 
              class="agent-item" 
              :class="{ 'selected': selectedAgent === agent.id }"
              @click="selectAgent(agent.id)"
            >
              <div class="agent-avatar">
                <img :src="agent.avatar" :alt="agent.name" />
              </div>
              <div class="agent-info">
                <div class="agent-name">{{ agent.name }}</div>
                <div class="agent-role">{{ agent.role }}</div>
              </div>
              <div class="agent-workload">
                <div class="workload-label">Current workload:</div>
                <div class="workload-bar">
                  <div 
                    class="workload-progress" 
                    :style="{ width: `${agent.workload}%`, backgroundColor: getWorkloadColor(agent.workload) }"
                  ></div>
                </div>
                <div class="workload-value">{{ agent.workload }}%</div>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline" @click="closeModal('assign')">
            Cancel
          </button>
          <button 
            class="btn btn-primary" 
            :disabled="!selectedAgent" 
            @click="confirmAssign"
          >
            Assign
          </button>
        </div>
      </div>
    </div>

    <!-- Change Status Modal -->
    <div v-if="showStatusModal" class="modal-overlay" @click="closeModal('status')">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>Change Ticket Status</h3>
          <button class="btn-icon close-btn" @click="closeModal('status')">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <p>Select a new status for the ticket{{ selectedTickets.length > 1 ? 's' : '' }}:</p>
          <div class="status-options">
            <div 
              v-for="status in statusOptions" 
              :key="status.value" 
              class="status-option" 
              :class="{ 'selected': selectedStatus === status.value }"
              @click="selectStatus(status.value)"
            >
              <div class="status-badge" :class="status.value.toLowerCase()">
                {{ status.label }}
              </div>
              <div class="status-description">{{ status.description }}</div>
            </div>
          </div>
          <div class="form-group">
            <label>Add a comment (optional):</label>
            <textarea 
              v-model="statusComment" 
              class="form-control" 
              rows="3" 
              placeholder="Add a note about this status change..."
            ></textarea>
          </div>
          <div class="form-group">
            <label class="checkbox-label">
              <input type="checkbox" v-model="notifyCustomer" />
              Notify customer about this status change
            </label>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline" @click="closeModal('status')">
            Cancel
          </button>
          <button 
            class="btn btn-primary" 
            :disabled="!selectedStatus" 
            @click="confirmStatusChange"
          >
            Update Status
          </button>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteModal" class="modal-overlay" @click="closeModal('delete')">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>Delete Ticket{{ selectedTickets.length > 1 ? 's' : '' }}</h3>
          <button class="btn-icon close-btn" @click="closeModal('delete')">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="warning-icon">
            <i class="fas fa-exclamation-triangle"></i>
          </div>
          <p class="delete-warning">
            Are you sure you want to delete {{ selectedTickets.length > 1 ? 'these tickets' : 'this ticket' }}?
            This action cannot be undone.
          </p>
          <div v-if="selectedTickets.length > 1" class="delete-ticket-list">
            <div v-for="id in selectedTickets.slice(0, 5)" :key="id" class="delete-ticket-item">
              {{ id }}
            </div>
            <div v-if="selectedTickets.length > 5" class="more-tickets">
              And {{ selectedTickets.length - 5 }} more...
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline" @click="closeModal('delete')">
            Cancel
          </button>
          <button class="btn btn-danger" @click="confirmDelete">
            Delete
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useNotificationStore } from '@/stores/notifications';

const notificationStore = useNotificationStore();

// Mock data for tickets
const tickets = ref([
  {
    id: 'T-3842',
    subject: 'Unable to access campaign analytics dashboard',
    customer: 'John Smith',
    company: 'Acme Corp',
    status: 'Open',
    priority: 'High',
    assignedTo: 'Alex Johnson',
    assignedToAvatar: '/avatars/alex.jpg',
    createdAt: new Date('2023-06-15T10:30:00'),
    updatedAt: new Date('2023-06-15T14:45:00'),
    tags: ['Dashboard', 'Analytics', 'Access']
  },
  {
    id: 'T-3841',
    subject: 'Integration with CRM system failing',
    customer: 'Sarah Williams',
    company: 'Global Media Inc',
    status: 'In Progress',
    priority: 'Critical',
    assignedTo: 'Michael Chen',
    assignedToAvatar: '/avatars/michael.jpg',
    createdAt: new Date('2023-06-14T09:15:00'),
    updatedAt: new Date('2023-06-15T11:20:00'),
    tags: ['Integration', 'CRM', 'API']
  },
  {
    id: 'T-3840',
    subject: 'Need help setting up conversion tracking',
    customer: 'David Johnson',
    company: 'Startup Solutions',
    status: 'Waiting on Customer',
    priority: 'Medium',
    assignedTo: 'Emily Rodriguez',
    assignedToAvatar: '/avatars/emily.jpg',
    createdAt: new Date('2023-06-13T16:45:00'),
    updatedAt: new Date('2023-06-14T10:30:00'),
    tags: ['Tracking', 'Conversion', 'Setup']
  },
  {
    id: 'T-3839',
    subject: 'Billing discrepancy on latest invoice',
    customer: 'Lisa Chen',
    company: 'Tech Innovations',
    status: 'On Hold',
    priority: 'Low',
    assignedTo: null,
    assignedToAvatar: null,
    createdAt: new Date('2023-06-12T14:20:00'),
    updatedAt: new Date('2023-06-13T09:10:00'),
    tags: ['Billing', 'Invoice', 'Finance']
  },
  {
    id: 'T-3838',
    subject: 'Campaign performance reporting inaccurate',
    customer: 'Robert Taylor',
    company: 'Marketing Masters',
    status: 'Open',
    priority: 'Medium',
    assignedTo: 'Alex Johnson',
    assignedToAvatar: '/avatars/alex.jpg',
    createdAt: new Date('2023-06-11T11:30:00'),
    updatedAt: new Date('2023-06-12T15:45:00'),
    tags: ['Reporting', 'Campaign', 'Performance']
  },
  {
    id: 'T-3837',
    subject: 'API rate limiting issues',
    customer: 'Jennifer Lee',
    company: 'Digital Solutions',
    status: 'In Progress',
    priority: 'High',
    assignedTo: 'Michael Chen',
    assignedToAvatar: '/avatars/michael.jpg',
    createdAt: new Date('2023-06-10T10:15:00'),
    updatedAt: new Date('2023-06-11T14:30:00'),
    tags: ['API', 'Rate Limiting', 'Performance']
  },
  {
    id: 'T-3836',
    subject: 'Need to upgrade subscription plan',
    customer: 'Thomas Wilson',
    company: 'Growth Enterprises',
    status: 'Resolved',
    priority: 'Medium',
    assignedTo: 'Emily Rodriguez',
    assignedToAvatar: '/avatars/emily.jpg',
    createdAt: new Date('2023-06-09T09:45:00'),
    updatedAt: new Date('2023-06-10T16:20:00'),
    tags: ['Subscription', 'Upgrade', 'Billing']
  },
  {
    id: 'T-3835',
    subject: 'Custom audience creation failing',
    customer: 'Michelle Garcia',
    company: 'Retail Giants',
    status: 'Open',
    priority: 'High',
    assignedTo: null,
    assignedToAvatar: null,
    createdAt: new Date('2023-06-08T15:30:00'),
    updatedAt: new Date('2023-06-09T11:15:00'),
    tags: ['Audience', 'Creation', 'Targeting']
  },
  {
    id: 'T-3834',
    subject: 'Dashboard loading very slowly',
    customer: 'Daniel Brown',
    company: 'Local Business Inc',
    status: 'In Progress',
    priority: 'Medium',
    assignedTo: 'Alex Johnson',
    assignedToAvatar: '/avatars/alex.jpg',
    createdAt: new Date('2023-06-07T14:20:00'),
    updatedAt: new Date('2023-06-08T10:45:00'),
    tags: ['Dashboard', 'Performance', 'Loading']
  },
  {
    id: 'T-3833',
    subject: 'Need assistance with campaign optimization',
    customer: 'Jessica Martinez',
    company: 'Fashion Forward',
    status: 'Waiting on Customer',
    priority: 'Low',
    assignedTo: 'Emily Rodriguez',
    assignedToAvatar: '/avatars/emily.jpg',
    createdAt: new Date('2023-06-06T11:10:00'),
    updatedAt: new Date('2023-06-07T15:30:00'),
    tags: ['Campaign', 'Optimization', 'Strategy']
  },
  {
    id: 'T-3832',
    subject: 'Error when uploading creative assets',
    customer: 'Kevin Wilson',
    company: 'Creative Studios',
    status: 'Open',
    priority: 'High',
    assignedTo: 'Michael Chen',
    assignedToAvatar: '/avatars/michael.jpg',
    createdAt: new Date('2023-06-05T10:45:00'),
    updatedAt: new Date('2023-06-06T14:20:00'),
    tags: ['Upload', 'Creative', 'Error']
  },
  {
    id: 'T-3831',
    subject: 'Account access issues after password reset',
    customer: 'Amanda Johnson',
    company: 'Education Experts',
    status: 'Resolved',
    priority: 'Critical',
    assignedTo: 'Alex Johnson',
    assignedToAvatar: '/avatars/alex.jpg',
    createdAt: new Date('2023-06-04T09:30:00'),
    updatedAt: new Date('2023-06-05T13:15:00'),
    tags: ['Account', 'Access', 'Password']
  }
]);

// Filter options
const statusOptions = [
  { value: 'Open', label: 'Open', description: 'Ticket has been created but not yet assigned or worked on' },
  { value: 'In Progress', label: 'In Progress', description: 'Work has begun on resolving the ticket' },
  { value: 'Waiting on Customer', label: 'Waiting on Customer', description: 'Awaiting information or action from the customer' },
  { value: 'On Hold', label: 'On Hold', description: 'Work has been paused for a specific reason' },
  { value: 'Resolved', label: 'Resolved', description: 'The issue has been fixed or the request fulfilled' },
  { value: 'Closed', label: 'Closed', description: 'The ticket has been completed and verified' }
];

const priorityOptions = [
  { value: 'Critical', label: 'Critical', description: 'Severe issue affecting all users or core functionality' },
  { value: 'High', label: 'High', description: 'Significant issue affecting many users or important functionality' },
  { value: 'Medium', label: 'Medium', description: 'Moderate issue affecting some users or non-critical functionality' },
  { value: 'Low', label: 'Low', description: 'Minor issue with minimal impact or simple question' }
];

const agentOptions = [
  { id: 1, name: 'Alex Johnson', role: 'Senior Support Engineer', avatar: '/avatars/alex.jpg', workload: 75 },
  { id: 2, name: 'Michael Chen', role: 'Technical Support Specialist', avatar: '/avatars/michael.jpg', workload: 60 },
  { id: 3, name: 'Emily Rodriguez', role: 'Customer Success Manager', avatar: '/avatars/emily.jpg', workload: 45 },
  { id: 4, name: 'Sarah Williams', role: 'Support Engineer', avatar: '/avatars/sarah.jpg', workload: 30 },
  { id: 5, name: 'David Kim', role: 'Technical Account Manager', avatar: '/avatars/david.jpg', workload: 85 }
];

// State variables
const searchQuery = ref('');
const filters = ref({
  status: '',
  priority: '',
  assignedTo: '',
  dateRange: ''
});
const sortColumn = ref('updatedAt');
const sortDirection = ref('desc');
const selectedTickets = ref([]);
const currentPage = ref(1);
const pageSize = ref(10);
const activeDropdown = ref(null);

// Modal state
const showAssignModal = ref(false);
const showStatusModal = ref(false);
const showDeleteModal = ref(false);
const selectedAgent = ref(null);
const selectedStatus = ref(null);
const statusComment = ref('');
const notifyCustomer = ref(true);

// Computed properties
const filteredTickets = computed(() => {
  let result = [...tickets.value];
  
  // Apply search filter
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    result = result.filter(ticket => 
      ticket.id.toLowerCase().includes(query) ||
      ticket.subject.toLowerCase().includes(query) ||
      ticket.customer.toLowerCase().includes(query) ||
      ticket.company.toLowerCase().includes(query) ||
      (ticket.tags && ticket.tags.some(tag => tag.toLowerCase().includes(query)))
    );
  }
  
  // Apply status filter
  if (filters.value.status) {
    result = result.filter(ticket => ticket.status === filters.value.status);
  }
  
  // Apply priority filter
  if (filters.value.priority) {
    result = result.filter(ticket => ticket.priority === filters.value.priority);
  }
  
  // Apply assigned to filter
  if (filters.value.assignedTo) {
    if (filters.value.assignedTo === 'unassigned') {
      result = result.filter(ticket => !ticket.assignedTo);
    } else {
      const agentId = parseInt(filters.value.assignedTo);
      const agent = agentOptions.find(a => a.id === agentId);
      if (agent) {
        result = result.filter(ticket => ticket.assignedTo === agent.name);
      }
    }
  }
  
  // Apply date range filter
  if (filters.value.dateRange) {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const thisWeekStart = new Date(today);
    thisWeekStart.setDate(today.getDate() - today.getDay());
    
    const lastWeekStart = new Date(thisWeekStart);
    lastWeekStart.setDate(lastWeekStart.getDate() - 7);
    const lastWeekEnd = new Date(thisWeekStart);
    lastWeekEnd.setDate(lastWeekEnd.getDate() - 1);
    
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
    
    switch (filters.value.dateRange) {
      case 'today':
        result = result.filter(ticket => ticket.createdAt >= today);
        break;
      case 'yesterday':
        result = result.filter(ticket => 
          ticket.createdAt >= yesterday && ticket.createdAt < today
        );
        break;
      case 'thisWeek':
        result = result.filter(ticket => ticket.createdAt >= thisWeekStart);
        break;
      case 'lastWeek':
        result = result.filter(ticket => 
          ticket.createdAt >= lastWeekStart && ticket.createdAt <= lastWeekEnd
        );
        break;
      case 'thisMonth':
        result = result.filter(ticket => ticket.createdAt >= thisMonthStart);
        break;
      case 'lastMonth':
        result = result.filter(ticket => 
          ticket.createdAt >= lastMonthStart && ticket.createdAt <= lastMonthEnd
        );
        break;
      // Custom date range would be handled here
    }
  }
  
  // Apply sorting
  result.sort((a, b) => {
    let valueA = a[sortColumn.value];
    let valueB = b[sortColumn.value];
    
    // Special handling for dates
    if (valueA instanceof Date && valueB instanceof Date) {
      valueA = valueA.getTime();
      valueB = valueB.getTime();
    }
    
    // Special handling for strings
    if (typeof valueA === 'string' && typeof valueB === 'string') {
      valueA = valueA.toLowerCase();
      valueB = valueB.toLowerCase();
    }
    
    // Handle null values
    if (valueA === null && valueB !== null) return 1;
    if (valueA !== null && valueB === null) return -1;
    if (valueA === null && valueB === null) return 0;
    
    if (sortDirection.value === 'asc') {
      return valueA > valueB ? 1 : valueA < valueB ? -1 : 0;
    } else {
      return valueA < valueB ? 1 : valueA > valueB ? -1 : 0;
    }
  });
  
  return result;
});

const totalPages = computed(() => {
  return Math.ceil(filteredTickets.value.length / pageSize.value);
});

const paginatedTickets = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return filteredTickets.value.slice(start, end);
});

const paginationStart = computed(() => {
  if (filteredTickets.value.length === 0) return 0;
  return (currentPage.value - 1) * pageSize.value + 1;
});

const paginationEnd = computed(() => {
  if (filteredTickets.value.length === 0) return 0;
  return Math.min(currentPage.value * pageSize.value, filteredTickets.value.length);
});

const visiblePageNumbers = computed(() => {
  const totalVisible = 5;
  const pages = [];
  
  if (totalPages.value <= totalVisible) {
    // Show all pages if there are fewer than totalVisible
    for (let i = 1; i <= totalPages.value; i++) {
      pages.push(i);
    }
  } else {
    // Always include first and last page
    const firstPage = 1;
    const lastPage = totalPages.value;
    
    // Calculate middle pages
    let startPage = Math.max(currentPage.value - Math.floor(totalVisible / 2), 1);
    let endPage = startPage + totalVisible - 1;
    
    // Adjust if endPage exceeds lastPage
    if (endPage > lastPage) {
      endPage = lastPage;
      startPage = Math.max(endPage - totalVisible + 1, 1);
    }
    
    // Add pages to array
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
  }
  
  return pages;
});

const allSelected = computed(() => {
  return paginatedTickets.value.length > 0 && selectedTickets.value.length === paginatedTickets.value.length;
});

const someSelected = computed(() => {
  return selectedTickets.value.length > 0 && selectedTickets.value.length < paginatedTickets.value.length;
});

const hasActiveFilters = computed(() => {
  return searchQuery.value || 
    filters.value.status || 
    filters.value.priority || 
    filters.value.assignedTo || 
    filters.value.dateRange;
});

const activeFilters = computed(() => {
  const result = [];
  
  if (searchQuery.value) {
    result.push({ key: 'search', label: 'Search', value: searchQuery.value });
  }
  
  if (filters.value.status) {
    const statusOption = statusOptions.find(option => option.value === filters.value.status);
    result.push({ key: 'status', label: 'Status', value: statusOption ? statusOption.label : filters.value.status });
  }
  
  if (filters.value.priority) {
    const priorityOption = priorityOptions.find(option => option.value === filters.value.priority);
    result.push({ key: 'priority', label: 'Priority', value: priorityOption ? priorityOption.label : filters.value.priority });
  }
  
  if (filters.value.assignedTo) {
    let value = 'Unassigned';
    if (filters.value.assignedTo !== 'unassigned') {
      const agentId = parseInt(filters.value.assignedTo);
      const agent = agentOptions.find(a => a.id === agentId);
      if (agent) {
        value = agent.name;
      }
    }
    result.push({ key: 'assignedTo', label: 'Assigned To', value });
  }
  
  if (filters.value.dateRange) {
    let value = '';
    switch (filters.value.dateRange) {
      case 'today': value = 'Today'; break;
      case 'yesterday': value = 'Yesterday'; break;
      case 'thisWeek': value = 'This Week'; break;
      case 'lastWeek': value = 'Last Week'; break;
      case 'thisMonth': value = 'This Month'; break;
      case 'lastMonth': value = 'Last Month'; break;
      case 'custom': value = 'Custom Range'; break;
      default: value = filters.value.dateRange;
    }
    result.push({ key: 'dateRange', label: 'Date Range', value });
  }
  
  return result;
});

// Methods
function handleSearch() {
  currentPage.value = 1;
}

function clearSearch() {
  searchQuery.value = '';
  handleSearch();
}

function applyFilters() {
  currentPage.value = 1;
}

function resetFilters() {
  searchQuery.value = '';
  filters.value = {
    status: '',
    priority: '',
    assignedTo: '',
    dateRange: ''
  };
  currentPage.value = 1;
}

function removeFilter(key) {
  if (key === 'search') {
    searchQuery.value = '';
  } else {
    filters.value[key] = '';
  }
  currentPage.value = 1;
}

function sortBy(column) {
  if (sortColumn.value === column) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc';
  } else {
    sortColumn.value = column;
    sortDirection.value = 'asc';
  }
}

function toggleSelectAll() {
  if (allSelected.value) {
    selectedTickets.value = [];
  } else {
    selectedTickets.value = paginatedTickets.value.map(ticket => ticket.id);
  }
}

function toggleTicketSelection(ticketId) {
  const index = selectedTickets.value.indexOf(ticketId);
  if (index === -1) {
    selectedTickets.value.push(ticketId);
  } else {
    selectedTickets.value.splice(index, 1);
  }
}

function clearSelection() {
  selectedTickets.value = [];
}

function goToPage(page) {
  currentPage.value = page;
}

function handlePageSizeChange() {
  currentPage.value = 1;
}

function formatDate(date) {
  if (!date) return '';
  
  const now = new Date();
  const diffMs = now - date;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) {
    // Today - show time
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } else if (diffDays === 1) {
    // Yesterday
    return 'Yesterday';
  } else if (diffDays < 7) {
    // Within a week
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[date.getDay()];
  } else {
    // Older than a week
    return date.toLocaleDateString();
  }
}

function toggleDropdown(ticketId) {
  if (activeDropdown.value === ticketId) {
    activeDropdown.value = null;
  } else {
    activeDropdown.value = ticketId;
  }
}

// Modal functions
function viewTicket(ticketId) {
  // Navigate to ticket detail view
  console.log('View ticket:', ticketId);
}

function editTicket(ticketId) {
  // Navigate to ticket edit view
  console.log('Edit ticket:', ticketId);
}

function assignTicket(ticketId) {
  selectedTickets.value = [ticketId];
  showAssignModal.value = true;
}

function bulkAssign() {
  showAssignModal.value = true;
}

function selectAgent(agentId) {
  selectedAgent.value = agentId;
}

function confirmAssign() {
  // In a real app, this would call an API to assign the tickets
  const agent = agentOptions.find(a => a.id === selectedAgent.value);
  if (agent) {
    notificationStore.add({
      type: 'success',
      message: `${selectedTickets.value.length} ticket(s) assigned to ${agent.name}`
    });
  }
  closeModal('assign');
}

function changeStatus(ticketId) {
  selectedTickets.value = [ticketId];
  showStatusModal.value = true;
  activeDropdown.value = null;
}

function bulkChangeStatus() {
  showStatusModal.value = true;
}

function selectStatus(status) {
  selectedStatus.value = status;
}

function confirmStatusChange() {
  // In a real app, this would call an API to change the status
  const status = statusOptions.find(s => s.value === selectedStatus.value);
  if (status) {
    notificationStore.add({
      type: 'success',
      message: `Status updated to ${status.label} for ${selectedTickets.value.length} ticket(s)`
    });
  }
  closeModal('status');
}

function changePriority(ticketId) {
  selectedTickets.value = [ticketId];
  // Similar to status change, would show priority modal
  activeDropdown.value = null;
  console.log('Change priority for ticket:', ticketId);
}

function bulkChangePriority() {
  // Similar to status change, would show priority modal
  console.log('Bulk change priority for tickets:', selectedTickets.value);
}

function mergeTicket(ticketId) {
  // Would show merge ticket modal
  activeDropdown.value = null;
  console.log('Merge ticket:', ticketId);
}

function bulkMerge() {
  // Would show merge tickets modal
  console.log('Bulk merge tickets:', selectedTickets.value);
}

function duplicateTicket(ticketId) {
  // Would duplicate the ticket
  activeDropdown.value = null;
  console.log('Duplicate ticket:', ticketId);
}

function deleteTicket(ticketId) {
  selectedTickets.value = [ticketId];
  showDeleteModal.value = true;
  activeDropdown.value = null;
}

function bulkDelete() {
  showDeleteModal.value = true;
}

function confirmDelete() {
  // In a real app, this would call an API to delete the tickets
  notificationStore.add({
    type: 'success',
    message: `${selectedTickets.value.length} ticket(s) deleted successfully`
  });
  closeModal('delete');
}

function closeModal(type) {
  switch (type) {
    case 'assign':
      showAssignModal.value = false;
      selectedAgent.value = null;
      break;
    case 'status':
      showStatusModal.value = false;
      selectedStatus.value = null;
      statusComment.value = '';
      notifyCustomer.value = true;
      break;
    case 'delete':
      showDeleteModal.value = false;
      break;
  }
}

function getWorkloadColor(workload) {
  if (workload >= 80) return '#ff6b6b';
  if (workload >= 60) return '#ff9f1c';
  if (workload >= 40) return '#4361ee';
  return '#2ec4b6';
}

// Close dropdown when clicking outside
onMounted(() => {
  document.addEventListener('click', () => {
    activeDropdown.value = null;
  });
});

// Watch for changes in filtered tickets to reset page if needed
watch(filteredTickets, () => {
  if (currentPage.value > totalPages.value && totalPages.value > 0) {
    currentPage.value = totalPages.value;
  }
});
</script>

<style scoped>
.ticket-management {
  padding: 24px;
  background-color: #f8f9fa;
  min-height: 100vh;
}

/* Page Header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.header-content h1 {
  margin: 0 0 8px;
  font-size: 28px;
  font-weight: 600;
  color: #2c3e50;
}

.subtitle {
  margin: 0;
  color: #6c757d;
  font-size: 16px;
}

.header-actions {
  display: flex;
  gap: 12px;
}

/* Filters Bar */
.filters-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 24px;
  background-color: #fff;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.search-container {
  position: relative;
  flex: 1;
  min-width: 300px;
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #6c757d;
}

.search-input {
  width: 100%;
  padding: 10px 12px 10px 36px;
  border: 1px solid #ced4da;
  border-radius: 4px;
  font-size: 16px;
  transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
}

.search-input:focus {
  border-color: #4361ee;
  outline: 0;
  box-shadow: 0 0 0 0.2rem rgba(67, 97, 238, 0.25);
}

.clear-search {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #6c757d;
  cursor: pointer;
  padding: 0;
  font-size: 14px;
}

.filters-container {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: flex-end;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.filter-group label {
  font-size: 14px;
  color: #495057;
  font-weight: 500;
}

.filter-group select {
  padding: 8px 12px;
  border: 1px solid #ced4da;
  border-radius: 4px;
  font-size: 14px;
  min-width: 150px;
  background-color: #fff;
}

.filter-group select:focus {
  border-color: #4361ee;
  outline: 0;
  box-shadow: 0 0 0 0.2rem rgba(67, 97, 238, 0.25);
}

/* Active Filters */
.active-filters {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 24px;
  background-color: #fff;
  border-radius: 8px;
  padding: 12px 16px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.active-filters-label {
  font-size: 14px;
  font-weight: 500;
  color: #495057;
}

.filter-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.filter-tag {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  background-color: #e9ecef;
  border-radius: 4px;
  font-size: 14px;
  color: #495057;
}

.remove-filter {
  background: none;
  border: none;
  color: #6c757d;
  cursor: pointer;
  padding: 0;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.clear-all-filters {
  background: none;
  border: none;
  color: #4361ee;
  cursor: pointer;
  padding: 0;
  font-size: 14px;
  font-weight: 500;
  margin-left: auto;
}

/* Tickets Table */
.tickets-table-container {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  overflow: hidden;
  margin-bottom: 24px;
}

.tickets-table {
  width: 100%;
  border-collapse: collapse;
}

.tickets-table th,
.tickets-table td {
  padding: 12px 16px;
  text-align: left;
  border-bottom: 1px solid #e9ecef;
}

.tickets-table th {
  background-color: #f8f9fa;
  font-weight: 600;
  color: #495057;
  position: sticky;
  top: 0;
  z-index: 10;
}

.tickets-table tbody tr:hover {
  background-color: #f8f9fa;
}

.tickets-table .selected-row {
  background-color: rgba(67, 97, 238, 0.05);
}

.tickets-table .selected-row:hover {
  background-color: rgba(67, 97, 238, 0.1);
}

.sortable {
  cursor: pointer;
  user-select: none;
}

.sortable i {
  margin-left: 4px;
  font-size: 12px;
  color: #adb5bd;
}

.sortable i.fa-sort-up,
.sortable i.fa-sort-down {
  color: #4361ee;
}

.checkbox-cell {
  width: 40px;
  text-align: center;
}

.id-cell {
  width: 100px;
}

.ticket-id {
  font-family: monospace;
  font-weight: 500;
  color: #4361ee;
}

.subject-cell {
  min-width: 300px;
}

.ticket-subject {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.subject-text {
  font-weight: 500;
  color: #2c3e50;
}

.ticket-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.ticket-tag {
  padding: 2px 6px;
  background-color: #f8f9fa;
  border-radius: 4px;
  font-size: 12px;
  color: #495057;
}

.customer-info {
  display: flex;
  flex-direction: column;
}

.customer-name {
  font-weight: 500;
  color: #2c3e50;
}

.customer-company {
  font-size: 12px;
  color: #6c757d;
}

.status-badge,
.priority-badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  text-transform: uppercase;
}

.status-badge.open {
  background-color: rgba(67, 97, 238, 0.1);
  color: #4361ee;
}

.status-badge.in-progress {
  background-color: rgba(255, 159, 28, 0.1);
  color: #ff9f1c;
}

.status-badge.waiting-on-customer {
  background-color: rgba(108, 117, 125, 0.1);
  color: #6c757d;
}

.status-badge.on-hold {
  background-color: rgba(108, 117, 125, 0.1);
  color: #6c757d;
}

.status-badge.resolved {
  background-color: rgba(46, 196, 182, 0.1);
  color: #2ec4b6;
}

.status-badge.closed {
  background-color: rgba(73, 80, 87, 0.1);
  color: #495057;
}

.priority-badge.critical {
  background-color: rgba(255, 107, 107, 0.1);
  color: #ff6b6b;
}

.priority-badge.high {
  background-color: rgba(255, 159, 28, 0.1);
  color: #ff9f1c;
}

.priority-badge.medium {
  background-color: rgba(67, 97, 238, 0.1);
  color: #4361ee;
}

.priority-badge.low {
  background-color: rgba(46, 196, 182, 0.1);
  color: #2ec4b6;
}

.assigned-agent {
  display: flex;
  align-items: center;
  gap: 8px;
}

.agent-avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  overflow: hidden;
  background-color: #e9ecef;
}

.agent-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.agent-name {
  font-size: 14px;
  color: #495057;
}

.unassigned {
  font-size: 14px;
  color: #adb5bd;
  font-style: italic;
}

.date-time {
  font-size: 14px;
  color: #6c757d;
}

.actions-cell {
  width: 120px;
}

.ticket-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.btn-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 4px;
  background: none;
  border: none;
  color: #6c757d;
  cursor: pointer;
  transition: background-color 0.15s ease-in-out, color 0.15s ease-in-out;
}

.btn-icon:hover {
  background-color: #f8f9fa;
  color: #4361ee;
}

.dropdown {
  position: relative;
}

.dropdown-menu {
  position: absolute;
  right: 0;
  top: 100%;
  z-index: 1000;
  min-width: 180px;
  padding: 8px 0;
  margin-top: 4px;
  background-color: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: none;
  border: none;
  width: 100%;
  text-align: left;
  font-size: 14px;
  color: #495057;
  cursor: pointer;
  transition: background-color 0.15s ease-in-out;
}

.dropdown-item:hover {
  background-color: #f8f9fa;
}

.dropdown-item i {
  width: 16px;
}

.dropdown-divider {
  height: 1px;
  margin: 8px 0;
  background-color: #e9ecef;
}

.text-danger {
  color: #ff6b6b !important;
}

.empty-state {
  padding: 48px 0;
  text-align: center;
}

.empty-state-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.empty-icon {
  font-size: 48px;
  color: #adb5bd;
}

.empty-state-content h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #495057;
}

.empty-state-content p {
  margin: 0;
  font-size: 14px;
  color: #6c757d;
}

/* Bulk Actions Bar */
.bulk-actions-bar {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
  background-color: #4361ee;
  border-radius: 8px;
  padding: 12px 16px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  color: #fff;
}

.selected-count {
  font-weight: 500;
}

.bulk-actions {
  display: flex;
  gap: 8px;
  margin-left: auto;
}

/* Pagination */
.pagination-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.pagination-info {
  font-size: 14px;
  color: #6c757d;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 4px;
}

.pagination-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  background: none;
  border: 1px solid #ced4da;
  color: #495057;
  cursor: pointer;
  transition: background-color 0.15s ease-in-out, color 0.15s ease-in-out, border-color 0.15s ease-in-out;
}

.pagination-btn:hover:not(:disabled) {
  background-color: #f8f9fa;
  border-color: #4361ee;
  color: #4361ee;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-pages {
  display: flex;
  align-items: center;
  gap: 4px;
}

.pagination-page {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  background: none;
  border: 1px solid #ced4da;
  color: #495057;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.15s ease-in-out, color 0.15s ease-in-out, border-color 0.15s ease-in-out;
}

.pagination-page:hover:not(.active) {
  background-color: #f8f9fa;
  border-color: #4361ee;
  color: #4361ee;
}

.pagination-page.active {
  background-color: #4361ee;
  border-color: #4361ee;
  color: #fff;
}

.pagination-size select {
  padding: 6px 8px;
  border: 1px solid #ced4da;
  border-radius: 4px;
  font-size: 14px;
  color: #495057;
}

/* Modal Styles */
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
}

.modal-content {
  background-color: #fff;
  border-radius: 8px;
  width: 100%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
  border-bottom: 1px solid #e9ecef;
}

.modal-header h3 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #2c3e50;
}

.close-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: none;
  border: none;
  color: #6c757d;
  cursor: pointer;
  transition: background-color 0.15s ease-in-out, color 0.15s ease-in-out;
}

.close-btn:hover {
  background-color: #f8f9fa;
  color: #495057;
}

.modal-body {
  padding: 24px;
}

.modal-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px;
  border-top: 1px solid #e9ecef;
}

/* Agent List in Modal */
.agent-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 16px;
}

.agent-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px;
  border-radius: 8px;
  border: 1px solid #e9ecef;
  cursor: pointer;
  transition: border-color 0.15s ease-in-out, background-color 0.15s ease-in-out;
}

.agent-item:hover {
  background-color: #f8f9fa;
  border-color: #ced4da;
}

.agent-item.selected {
  background-color: rgba(67, 97, 238, 0.05);
  border-color: #4361ee;
}

.agent-info {
  flex: 1;
}

.agent-role {
  font-size: 12px;
  color: #6c757d;
  margin-top: 2px;
}

.agent-workload {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 120px;
}

.workload-label {
  font-size: 12px;
  color: #6c757d;
}

.workload-bar {
  height: 6px;
  background-color: #e9ecef;
  border-radius: 3px;
  overflow: hidden;
}

.workload-progress {
  height: 100%;
  border-radius: 3px;
}

.workload-value {
  font-size: 12px;
  color: #495057;
  text-align: right;
}

/* Status Options in Modal */
.status-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 16px;
  margin-bottom: 24px;
}

.status-option {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  border: 1px solid #e9ecef;
  cursor: pointer;
  transition: border-color 0.15s ease-in-out, background-color 0.15s ease-in-out;
}

.status-option:hover {
  background-color: #f8f9fa;
  border-color: #ced4da;
}

.status-option.selected {
  background-color: rgba(67, 97, 238, 0.05);
  border-color: #4361ee;
}

.status-description {
  font-size: 14px;
  color: #6c757d;
  margin-top: 4px;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #495057;
}

.form-control {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #ced4da;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
}

.form-control:focus {
  border-color: #4361ee;
  outline: 0;
  box-shadow: 0 0 0 0.2rem rgba(67, 97, 238, 0.25);
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #495057;
  cursor: pointer;
}

/* Delete Confirmation Modal */
.warning-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48px;
  color: #ff6b6b;
  margin-bottom: 16px;
}

.delete-warning {
  text-align: center;
  font-size: 16px;
  color: #495057;
  margin-bottom: 24px;
}

.delete-ticket-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
  justify-content: center;
}

.delete-ticket-item {
  padding: 4px 8px;
  background-color: #f8f9fa;
  border-radius: 4px;
  font-size: 14px;
  color: #495057;
  font-family: monospace;
}

.more-tickets {
  font-size: 14px;
  color: #6c757d;
  text-align: center;
}

/* Button Styles */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.15s ease-in-out, border-color 0.15s ease-in-out, color 0.15s ease-in-out;
}

.btn-primary {
  background-color: #4361ee;
  border: 1px solid #4361ee;
  color: #fff;
}

.btn-primary:hover {
  background-color: #3a56d4;
  border-color: #3a56d4;
}

.btn-outline {
  background-color: transparent;
  border: 1px solid #ced4da;
  color: #495057;
}

.btn-outline:hover {
  background-color: #f8f9fa;
  border-color: #4361ee;
  color: #4361ee;
}

.btn-danger {
  background-color: #ff6b6b;
  border: 1px solid #ff6b6b;
  color: #fff;
}

.btn-danger:hover {
  background-color: #ff5252;
  border-color: #ff5252;
}

.btn-sm {
  padding: 6px 12px;
  font-size: 12px;
}

.btn-link {
  background: none;
  border: none;
  color: #fff;
  text-decoration: underline;
  padding: 0;
}

.btn-link:hover {
  text-decoration: none;
}

.btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

/* Responsive Adjustments */
@media (max-width: 992px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .header-actions {
    width: 100%;
    justify-content: flex-start;
  }
  
  .filters-bar {
    flex-direction: column;
  }
  
  .search-container {
    width: 100%;
  }
  
  .filters-container {
    width: 100%;
  }
  
  .filter-group {
    flex: 1;
    min-width: 150px;
  }
  
  .tickets-table {
    display: block;
    overflow-x: auto;
  }
}

@media (max-width: 768px) {
  .ticket-management {
    padding: 16px;
  }
  
  .pagination-container {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }
  
  .pagination-controls {
    width: 100%;
    justify-content: center;
  }
  
  .pagination-size {
    width: 100%;
    display: flex;
    justify-content: center;
  }
  
  .modal-content {
    width: 95%;
    max-width: 95%;
  }
}

@media (max-width: 576px) {
  .bulk-actions-bar {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .bulk-actions {
    margin-left: 0;
    width: 100%;
    flex-wrap: wrap;
  }
}
</style>


