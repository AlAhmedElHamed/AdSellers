<template>
  <div class="ticket-creation-wizard">
    <!-- Wizard Header -->
    <div class="wizard-header">
      <h2 class="wizard-title">{{ wizardTitle }}</h2>
      <div class="wizard-progress">
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: `${progressPercentage}%` }"></div>
        </div>
        <div class="step-indicators">
          <div 
            v-for="(step, index) in steps" 
            :key="index"
            class="step-indicator"
            :class="{ 
              'active': currentStepIndex === index,
              'completed': currentStepIndex > index 
            }"
            @click="goToStep(index)"
          >
            <div class="step-number">
              <span v-if="currentStepIndex <= index">{{ index + 1 }}</span>
              <span v-else class="check-icon">✓</span>
            </div>
            <span class="step-name">{{ step.name }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Wizard Content -->
    <div class="wizard-content">
      <!-- Step 1: Ticket Type & Priority -->
      <div v-if="currentStepIndex === 0" class="wizard-step">
        <div class="step-content">
          <div class="form-group">
            <label for="ticket-type">Ticket Type <span class="required">*</span></label>
            <select 
              id="ticket-type" 
              v-model="ticketData.type" 
              class="form-control"
              :class="{ 'error': validationErrors.type }"
            >
              <option value="">Select Ticket Type</option>
              <option v-for="type in ticketTypes" :key="type.id" :value="type.id">{{ type.name }}</option>
            </select>
            <span v-if="validationErrors.type" class="error-message">{{ validationErrors.type }}</span>
          </div>

          <div class="form-group">
            <label for="ticket-category">Category <span class="required">*</span></label>
            <select 
              id="ticket-category" 
              v-model="ticketData.category" 
              class="form-control"
              :class="{ 'error': validationErrors.category }"
            >
              <option value="">Select Category</option>
              <option v-for="category in filteredCategories" :key="category.id" :value="category.id">{{ category.name }}</option>
            </select>
            <span v-if="validationErrors.category" class="error-message">{{ validationErrors.category }}</span>
          </div>

          <div class="form-group">
            <label for="ticket-subcategory">Subcategory</label>
            <select 
              id="ticket-subcategory" 
              v-model="ticketData.subcategory" 
              class="form-control"
              :disabled="!ticketData.category"
            >
              <option value="">Select Subcategory</option>
              <option v-for="subcategory in filteredSubcategories" :key="subcategory.id" :value="subcategory.id">{{ subcategory.name }}</option>
            </select>
          </div>

          <div class="form-group">
            <label for="ticket-priority">Priority <span class="required">*</span></label>
            <select 
              id="ticket-priority" 
              v-model="ticketData.priority" 
              class="form-control"
              :class="{ 'error': validationErrors.priority }"
            >
              <option value="">Select Priority</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
            <span v-if="validationErrors.priority" class="error-message">{{ validationErrors.priority }}</span>
          </div>

          <div class="form-group">
            <label for="ticket-impact">Impact</label>
            <select id="ticket-impact" v-model="ticketData.impact" class="form-control">
              <option value="">Select Impact</option>
              <option value="single_user">Single User</option>
              <option value="multiple_users">Multiple Users</option>
              <option value="department">Department</option>
              <option value="organization">Entire Organization</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Step 2: Customer & Contact Information -->
      <div v-if="currentStepIndex === 1" class="wizard-step">
        <div class="step-content">
          <div class="form-group search-group">
            <label for="customer-search">Search Customer <span class="required">*</span></label>
            <div class="search-container">
              <input 
                id="customer-search" 
                v-model="customerSearch" 
                @input="searchCustomers"
                class="form-control"
                :class="{ 'error': validationErrors.customer }"
                placeholder="Search by name, email, or ID"
              />
              <button class="search-button" @click="searchCustomers"><i class="fas fa-search"></i></button>
            </div>
            <span v-if="validationErrors.customer" class="error-message">{{ validationErrors.customer }}</span>
          </div>

          <div v-if="customerSearchResults.length > 0" class="search-results">
            <div 
              v-for="customer in customerSearchResults" 
              :key="customer.id"
              class="customer-result"
              @click="selectCustomer(customer)"
            >
              <div class="customer-avatar">
                <img v-if="customer.avatar" :src="customer.avatar" :alt="customer.name" />
                <div v-else class="avatar-placeholder">{{ customer.name.charAt(0) }}</div>
              </div>
              <div class="customer-info">
                <div class="customer-name">{{ customer.name }}</div>
                <div class="customer-email">{{ customer.email }}</div>
                <div class="customer-id">ID: {{ customer.id }}</div>
              </div>
            </div>
          </div>

          <div v-if="ticketData.customer" class="selected-customer">
            <h4>Selected Customer</h4>
            <div class="customer-card">
              <div class="customer-avatar">
                <img v-if="ticketData.customer.avatar" :src="ticketData.customer.avatar" :alt="ticketData.customer.name" />
                <div v-else class="avatar-placeholder">{{ ticketData.customer.name.charAt(0) }}</div>
              </div>
              <div class="customer-details">
                <div class="customer-name">{{ ticketData.customer.name }}</div>
                <div class="customer-email">{{ ticketData.customer.email }}</div>
                <div class="customer-company" v-if="ticketData.customer.company">{{ ticketData.customer.company }}</div>
                <div class="customer-plan">{{ ticketData.customer.plan }} Plan</div>
              </div>
              <button class="remove-customer" @click="removeCustomer">×</button>
            </div>
          </div>

          <div class="form-group">
            <label for="contact-method">Preferred Contact Method</label>
            <select id="contact-method" v-model="ticketData.contactMethod" class="form-control">
              <option value="email">Email</option>
              <option value="phone">Phone</option>
              <option value="in_app">In-App Notification</option>
            </select>
          </div>

          <div v-if="ticketData.contactMethod === 'phone'" class="form-group">
            <label for="contact-phone">Contact Phone</label>
            <input id="contact-phone" v-model="ticketData.contactPhone" class="form-control" placeholder="+1 (555) 123-4567" />
          </div>

          <div class="form-group">
            <label for="cc-emails">CC Emails</label>
            <input id="cc-emails" v-model="ticketData.ccEmails" class="form-control" placeholder="email1@example.com, email2@example.com" />
            <small class="form-text">Separate multiple emails with commas</small>
          </div>
        </div>
      </div>

      <!-- Step 3: Ticket Details -->
      <div v-if="currentStepIndex === 2" class="wizard-step">
        <div class="step-content">
          <div class="form-group">
            <label for="ticket-subject">Subject <span class="required">*</span></label>
            <input 
              id="ticket-subject" 
              v-model="ticketData.subject" 
              class="form-control"
              :class="{ 'error': validationErrors.subject }"
              placeholder="Brief summary of the issue"
            />
            <span v-if="validationErrors.subject" class="error-message">{{ validationErrors.subject }}</span>
          </div>

          <div class="form-group">
            <label for="ticket-description">Description <span class="required">*</span></label>
            <textarea 
              id="ticket-description" 
              v-model="ticketData.description" 
              class="form-control description-textarea"
              :class="{ 'error': validationErrors.description }"
              placeholder="Detailed description of the issue"
              rows="6"
            ></textarea>
            <span v-if="validationErrors.description" class="error-message">{{ validationErrors.description }}</span>
          </div>

          <div class="form-group">
            <label>Attachments</label>
            <div class="attachment-dropzone" @click="triggerFileInput" @dragover.prevent @drop.prevent="handleFileDrop">
              <input 
                type="file" 
                ref="fileInput" 
                @change="handleFileSelect" 
                multiple 
                style="display: none"
              />
              <div class="dropzone-content">
                <i class="fas fa-cloud-upload-alt"></i>
                <p>Drag files here or click to upload</p>
                <small>Max file size: 10MB. Allowed types: PDF, PNG, JPG, DOCX, XLSX</small>
              </div>
            </div>
            <div v-if="ticketData.attachments.length > 0" class="attachment-list">
              <div v-for="(file, index) in ticketData.attachments" :key="index" class="attachment-item">
                <i class="fas fa-file"></i>
                <span class="attachment-name">{{ file.name }}</span>
                <span class="attachment-size">({{ formatFileSize(file.size) }})</span>
                <button class="remove-attachment" @click="removeAttachment(index)">×</button>
              </div>
            </div>
          </div>

          <div class="form-group">
            <label for="ticket-tags">Tags</label>
            <div class="tag-input-container">
              <input 
                id="ticket-tags" 
                v-model="tagInput" 
                @keydown.enter.prevent="addTag"
                @keydown.tab.prevent="addTag"
                @keydown.delete="handleDeleteKey"
                class="form-control tag-input"
                placeholder="Add tags and press Enter"
              />
              <button class="add-tag-button" @click="addTag">Add</button>
            </div>
            <div v-if="ticketData.tags.length > 0" class="tag-list">
              <span 
                v-for="(tag, index) in ticketData.tags" 
                :key="index"
                class="tag-item"
              >
                {{ tag }}
                <button class="remove-tag" @click="removeTag(index)">×</button>
              </span>
            </div>
          </div>

          <div class="form-group">
            <label for="ticket-related">Related Tickets</label>
            <input 
              id="ticket-related" 
              v-model="relatedTicketSearch" 
              @input="searchRelatedTickets"
              class="form-control"
              placeholder="Search for related tickets"
            />
            <div v-if="relatedTicketResults.length > 0" class="search-results">
              <div 
                v-for="ticket in relatedTicketResults" 
                :key="ticket.id"
                class="ticket-result"
                @click="addRelatedTicket(ticket)"
              >
                <div class="ticket-id">#{{ ticket.id }}</div>
                <div class="ticket-subject">{{ ticket.subject }}</div>
                <div class="ticket-status" :class="ticket.status">{{ ticket.status }}</div>
              </div>
            </div>
            <div v-if="ticketData.relatedTickets.length > 0" class="related-tickets-list">
              <div 
                v-for="ticket in ticketData.relatedTickets" 
                :key="ticket.id"
                class="related-ticket-item"
              >
                <div class="ticket-info">
                  <div class="ticket-id">#{{ ticket.id }}</div>
                  <div class="ticket-subject">{{ ticket.subject }}</div>
                  <div class="ticket-status" :class="ticket.status">{{ ticket.status }}</div>
                </div>
                <button class="remove-related" @click="removeRelatedTicket(ticket.id)">×</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 4: Assignment & SLA -->
      <div v-if="currentStepIndex === 3" class="wizard-step">
        <div class="step-content">
          <div class="form-group">
            <label for="ticket-assignee">Assign To</label>
            <select id="ticket-assignee" v-model="ticketData.assignee" class="form-control">
              <option value="">Auto-assign based on rules</option>
              <option v-for="agent in availableAgents" :key="agent.id" :value="agent.id">{{ agent.name }}</option>
            </select>
          </div>

          <div class="form-group">
            <label for="ticket-team">Team</label>
            <select id="ticket-team" v-model="ticketData.team" class="form-control">
              <option value="">Select Team</option>
              <option v-for="team in teams" :key="team.id" :value="team.id">{{ team.name }}</option>
            </select>
          </div>

          <div class="form-group">
            <label for="ticket-due-date">Due Date</label>
            <input id="ticket-due-date" type="datetime-local" v-model="ticketData.dueDate" class="form-control" />
          </div>

          <div class="form-group">
            <label for="ticket-sla">SLA Policy</label>
            <select id="ticket-sla" v-model="ticketData.slaPolicy" class="form-control">
              <option value="">Default SLA</option>
              <option v-for="sla in slaPolicies" :key="sla.id" :value="sla.id">{{ sla.name }}</option>
            </select>
          </div>

          <div class="sla-preview" v-if="selectedSlaPolicy">
            <h4>SLA Details</h4>
            <div class="sla-details">
              <div class="sla-item">
                <span class="sla-label">First Response:</span>
                <span class="sla-value">{{ selectedSlaPolicy.firstResponse }}</span>
              </div>
              <div class="sla-item">
                <span class="sla-label">Resolution Time:</span>
                <span class="sla-value">{{ selectedSlaPolicy.resolutionTime }}</span>
              </div>
              <div class="sla-item">
                <span class="sla-label">Business Hours:</span>
                <span class="sla-value">{{ selectedSlaPolicy.businessHours ? 'Yes' : 'No' }}</span>
              </div>
            </div>
          </div>

          <div class="form-group">
            <label>Notification Rules</label>
            <div class="notification-options">
              <div class="notification-option">
                <input type="checkbox" id="notify-customer" v-model="ticketData.notifyCustomer" />
                <label for="notify-customer">Notify customer when ticket is created</label>
              </div>
              <div class="notification-option">
                <input type="checkbox" id="notify-assignee" v-model="ticketData.notifyAssignee" />
                <label for="notify-assignee">Notify assignee when ticket is assigned</label>
              </div>
              <div class="notification-option">
                <input type="checkbox" id="notify-team" v-model="ticketData.notifyTeam" />
                <label for="notify-team">Notify team when ticket is created</label>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 5: Review & Submit -->
      <div v-if="currentStepIndex === 4" class="wizard-step">
        <div class="step-content review-step">
          <h3>Review Ticket Information</h3>
          
          <div class="review-section">
            <h4>Ticket Classification</h4>
            <div class="review-item">
              <span class="review-label">Type:</span>
              <span class="review-value">{{ getTicketTypeName(ticketData.type) }}</span>
            </div>
            <div class="review-item">
              <span class="review-label">Category:</span>
              <span class="review-value">{{ getCategoryName(ticketData.category) }}</span>
            </div>
            <div class="review-item" v-if="ticketData.subcategory">
              <span class="review-label">Subcategory:</span>
              <span class="review-value">{{ getSubcategoryName(ticketData.subcategory) }}</span>
            </div>
            <div class="review-item">
              <span class="review-label">Priority:</span>
              <span class="review-value priority-badge" :class="ticketData.priority">{{ ticketData.priority }}</span>
            </div>
            <div class="review-item" v-if="ticketData.impact">
              <span class="review-label">Impact:</span>
              <span class="review-value">{{ formatImpact(ticketData.impact) }}</span>
            </div>
          </div>

          <div class="review-section">
            <h4>Customer Information</h4>
            <div class="review-item" v-if="ticketData.customer">
              <span class="review-label">Customer:</span>
              <span class="review-value">{{ ticketData.customer.name }}</span>
            </div>
            <div class="review-item" v-if="ticketData.customer">
              <span class="review-label">Email:</span>
              <span class="review-value">{{ ticketData.customer.email }}</span>
            </div>
            <div class="review-item" v-if="ticketData.contactMethod">
              <span class="review-label">Contact Method:</span>
              <span class="review-value">{{ formatContactMethod(ticketData.contactMethod) }}</span>
            </div>
            <div class="review-item" v-if="ticketData.contactPhone">
              <span class="review-label">Contact Phone:</span>
              <span class="review-value">{{ ticketData.contactPhone }}</span>
            </div>
            <div class="review-item" v-if="ticketData.ccEmails">
              <span class="review-label">CC Emails:</span>
              <span class="review-value">{{ ticketData.ccEmails }}</span>
            </div>
          </div>

          <div class="review-section">
            <h4>Ticket Details</h4>
            <div class="review-item">
              <span class="review-label">Subject:</span>
              <span class="review-value">{{ ticketData.subject }}</span>
            </div>
            <div class="review-item description-item">
              <span class="review-label">Description:</span>
              <div class="review-value description-value">{{ ticketData.description }}</div>
            </div>
            <div class="review-item" v-if="ticketData.attachments.length > 0">
              <span class="review-label">Attachments:</span>
              <div class="review-value">
                <div v-for="(file, index) in ticketData.attachments" :key="index" class="attachment-preview">
                  <i class="fas fa-file"></i>
                  <span>{{ file.name }} ({{ formatFileSize(file.size) }})</span>
                </div>
              </div>
            </div>
            <div class="review-item" v-if="ticketData.tags.length > 0">
              <span class="review-label">Tags:</span>
              <div class="review-value tag-preview">
                <span v-for="(tag, index) in ticketData.tags" :key="index" class="tag-preview-item">{{ tag }}</span>
              </div>
            </div>
            <div class="review-item" v-if="ticketData.relatedTickets.length > 0">
              <span class="review-label">Related Tickets:</span>
              <div class="review-value">
                <div v-for="ticket in ticketData.relatedTickets" :key="ticket.id" class="related-preview">
                  #{{ ticket.id }} - {{ ticket.subject }}
                </div>
              </div>
            </div>
          </div>

          <div class="review-section">
            <h4>Assignment & SLA</h4>
            <div class="review-item" v-if="ticketData.assignee">
              <span class="review-label">Assignee:</span>
              <span class="review-value">{{ getAgentName(ticketData.assignee) }}</span>
            </div>
            <div class="review-item" v-else>
              <span class="review-label">Assignee:</span>
              <span class="review-value">Auto-assign based on rules</span>
            </div>
            <div class="review-item" v-if="ticketData.team">
              <span class="review-label">Team:</span>
              <span class="review-value">{{ getTeamName(ticketData.team) }}</span>
            </div>
            <div class="review-item" v-if="ticketData.dueDate">
              <span class="review-label">Due Date:</span>
              <span class="review-value">{{ formatDate(ticketData.dueDate) }}</span>
            </div>
            <div class="review-item" v-if="ticketData.slaPolicy">
              <span class="review-label">SLA Policy:</span>
              <span class="review-value">{{ getSlaName(ticketData.slaPolicy) }}</span>
            </div>
            <div class="review-item" v-else>
              <span class="review-label">SLA Policy:</span>
              <span class="review-value">Default SLA</span>
            </div>
            <div class="review-item">
              <span class="review-label">Notifications:</span>
              <div class="review-value">
                <div v-if="ticketData.notifyCustomer">Notify customer when ticket is created</div>
                <div v-if="ticketData.notifyAssignee">Notify assignee when ticket is assigned</div>
                <div v-if="ticketData.notifyTeam">Notify team when ticket is created</div>
                <div v-if="!ticketData.notifyCustomer && !ticketData.notifyAssignee && !ticketData.notifyTeam">No notifications</div>
              </div>
            </div>
          </div>

          <div class="form-group">
            <label for="ticket-notes">Internal Notes</label>
            <textarea 
              id="ticket-notes" 
              v-model="ticketData.internalNotes" 
              class="form-control"
              placeholder="Add any internal notes (not visible to customer)"
              rows="3"
            ></textarea>
          </div>
        </div>
      </div>
    </div>

    <!-- Wizard Footer -->
    <div class="wizard-footer">
      <div class="wizard-buttons">
        <button 
          v-if="currentStepIndex > 0" 
          class="btn btn-secondary" 
          @click="previousStep"
        >
          <i class="fas fa-arrow-left"></i> Previous
        </button>
        <button 
          v-if="currentStepIndex < steps.length - 1" 
          class="btn btn-primary" 
          @click="nextStep"
        >
          Next <i class="fas fa-arrow-right"></i>
        </button>
        <button 
          v-else 
          class="btn btn-success" 
          @click="submitTicket"
          :disabled="isSubmitting"
        >
          <i class="fas fa-check"></i> {{ isSubmitting ? 'Creating Ticket...' : 'Create Ticket' }}
        </button>
      </div>
      <div class="wizard-actions">
        <button class="btn btn-text" @click="saveAsDraft">Save as Draft</button>
        <button class="btn btn-text" @click="cancelWizard">Cancel</button>
      </div>
    </div>

    <!-- Success Modal -->
    <div v-if="showSuccessModal" class="modal-overlay">
      <div class="modal-content success-modal">
        <div class="success-icon">
          <i class="fas fa-check-circle"></i>
        </div>
        <h3>Ticket Created Successfully</h3>
        <p>Ticket #{{ createdTicketId }} has been created and assigned to {{ assignedToName }}.</p>
        <div class="modal-actions">
          <button class="btn btn-primary" @click="viewTicket">View Ticket</button>
          <button class="btn btn-secondary" @click="createAnother">Create Another</button>
        </div>
      </div>
    </div>

    <!-- Cancel Confirmation Modal -->
    <div v-if="showCancelModal" class="modal-overlay">
      <div class="modal-content cancel-modal">
        <h3>Cancel Ticket Creation?</h3>
        <p>You have unsaved changes. Are you sure you want to cancel?</p>
        <div class="modal-actions">
          <button class="btn btn-danger" @click="confirmCancel">Yes, Cancel</button>
          <button class="btn btn-secondary" @click="showCancelModal = false">No, Continue Editing</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

const notificationStore = useNotificationStore()

// Wizard configuration
const wizardTitle = ref('Create Support Ticket')
const steps = ref([
  { name: 'Type & Priority', key: 'classification' },
  { name: 'Customer', key: 'customer' },
  { name: 'Details', key: 'details' },
  { name: 'Assignment', key: 'assignment' },
  { name: 'Review', key: 'review' }
])
const currentStepIndex = ref(0)

// Progress calculation
const progressPercentage = computed(() => {
  return (currentStepIndex.value / (steps.value.length - 1)) * 100
})

// Form data
const ticketData = ref({
  type: '',
  category: '',
  subcategory: '',
  priority: '',
  impact: '',
  customer: null,
  contactMethod: 'email',
  contactPhone: '',
  ccEmails: '',
  subject: '',
  description: '',
  attachments: [],
  tags: [],
  relatedTickets: [],
  assignee: '',
  team: '',
  dueDate: '',
  slaPolicy: '',
  notifyCustomer: true,
  notifyAssignee: true,
  notifyTeam: false,
  internalNotes: ''
})

// Validation
const validationErrors = ref({})

// Mock data for dropdowns and searches
const ticketTypes = ref([
  { id: 'incident', name: 'Incident' },
  { id: 'problem', name: 'Problem' },
  { id: 'request', name: 'Service Request' },
  { id: 'question', name: 'Question' },
  { id: 'feedback', name: 'Feedback' }
])

const categories = ref([
  { id: 'billing', name: 'Billing & Payments', typeId: 'incident' },
  { id: 'account', name: 'Account Management', typeId: 'incident' },
  { id: 'technical', name: 'Technical Issue', typeId: 'incident' },
  { id: 'performance', name: 'Performance Problem', typeId: 'problem' },
  { id: 'feature', name: 'Feature Request', typeId: 'request' },
  { id: 'access', name: 'Access Request', typeId: 'request' },
  { id: 'usage', name: 'Usage Question', typeId: 'question' },
  { id: 'integration', name: 'Integration Question', typeId: 'question' },
  { id: 'suggestion', name: 'Product Suggestion', typeId: 'feedback' },
  { id: 'complaint', name: 'Complaint', typeId: 'feedback' }
])

const subcategories = ref([
  { id: 'payment_failed', name: 'Payment Failed', categoryId: 'billing' },
  { id: 'refund', name: 'Refund Request', categoryId: 'billing' },
  { id: 'invoice', name: 'Invoice Issue', categoryId: 'billing' },
  { id: 'password', name: 'Password Reset', categoryId: 'account' },
  { id: 'profile', name: 'Profile Update', categoryId: 'account' },
  { id: 'login', name: 'Login Issue', categoryId: 'technical' },
  { id: 'error', name: 'Error Message', categoryId: 'technical' },
  { id: 'crash', name: 'Application Crash', categoryId: 'technical' },
  { id: 'slow', name: 'Slow Performance', categoryId: 'performance' },
  { id: 'timeout', name: 'Timeout', categoryId: 'performance' },
  { id: 'new_feature', name: 'New Feature', categoryId: 'feature' },
  { id: 'enhancement', name: 'Enhancement', categoryId: 'feature' },
  { id: 'api_access', name: 'API Access', categoryId: 'access' },
  { id: 'admin_access', name: 'Admin Access', categoryId: 'access' },
  { id: 'how_to', name: 'How To', categoryId: 'usage' },
  { id: 'best_practice', name: 'Best Practice', categoryId: 'usage' },
  { id: 'api_integration', name: 'API Integration', categoryId: 'integration' },
  { id: 'third_party', name: 'Third-Party Integration', categoryId: 'integration' }
])

const mockCustomers = ref([
  { id: 'cust1', name: 'John Smith', email: 'john.smith@example.com', company: 'Acme Inc.', plan: 'Enterprise', avatar: null },
  { id: 'cust2', name: 'Sarah Johnson', email: 'sarah.j@company.co', company: 'Company Co', plan: 'Professional', avatar: null },
  { id: 'cust3', name: 'Michael Wong', email: 'm.wong@bigcorp.com', company: 'Big Corporation', plan: 'Enterprise', avatar: null },
  { id: 'cust4', name: 'Emily Davis', email: 'emily@smallbiz.net', company: 'Small Business', plan: 'Starter', avatar: null },
  { id: 'cust5', name: 'Robert Chen', email: 'robert.chen@techfirm.io', company: 'Tech Firm', plan: 'Professional', avatar: null }
])

const mockTickets = ref([
  { id: '1001', subject: 'Cannot access dashboard', status: 'open' },
  { id: '1002', subject: 'Payment failed for subscription', status: 'pending' },
  { id: '1003', subject: 'Need help with API integration', status: 'closed' },
  { id: '1004', subject: 'Error when uploading files', status: 'open' },
  { id: '1005', subject: 'Feature request: Dark mode', status: 'pending' }
])

const availableAgents = ref([
  { id: 'agent1', name: 'Alex Rivera', team: 'team1' },
  { id: 'agent2', name: 'Taylor Kim', team: 'team1' },
  { id: 'agent3', name: 'Jordan Patel', team: 'team2' },
  { id: 'agent4', name: 'Casey Morgan', team: 'team2' },
  { id: 'agent5', name: 'Riley Johnson', team: 'team3' }
])

const teams = ref([
  { id: 'team1', name: 'Tier 1 Support' },
  { id: 'team2', name: 'Tier 2 Support' },
  { id: 'team3', name: 'Technical Specialists' },
  { id: 'team4', name: 'Billing Support' },
  { id: 'team5', name: 'Account Management' }
])

const slaPolicies = ref([
  { id: 'sla1', name: 'Standard', firstResponse: '8 hours', resolutionTime: '3 days', businessHours: true },
  { id: 'sla2', name: 'Premium', firstResponse: '4 hours', resolutionTime: '1 day', businessHours: true },
  { id: 'sla3', name: 'Enterprise', firstResponse: '1 hour', resolutionTime: '8 hours', businessHours: false },
  { id: 'sla4', name: 'Basic', firstResponse: '24 hours', resolutionTime: '5 days', businessHours: true }
])

// Search and selection variables
const customerSearch = ref('')
const customerSearchResults = ref([])
const tagInput = ref('')
const relatedTicketSearch = ref('')
const relatedTicketResults = ref([])

// Modal states
const showSuccessModal = ref(false)
const showCancelModal = ref(false)
const isSubmitting = ref(false)
const createdTicketId = ref('1234')
const assignedToName = ref('Auto-assignment')

// Computed properties
const filteredCategories = computed(() => {
  if (!ticketData.value.type) return []
  return categories.value.filter(category => category.typeId === ticketData.value.type)
})

const filteredSubcategories = computed(() => {
  if (!ticketData.value.category) return []
  return subcategories.value.filter(subcategory => subcategory.categoryId === ticketData.value.category)
})

const selectedSlaPolicy = computed(() => {
  if (!ticketData.value.slaPolicy) return null
  return slaPolicies.value.find(sla => sla.id === ticketData.value.slaPolicy)
})

// Methods
const goToStep = (index) => {
  // Only allow going to completed steps or the next available step
  if (index <= currentStepIndex.value + 1 && validateCurrentStep()) {
    currentStepIndex.value = index
  }
}

const validateCurrentStep = () => {
  validationErrors.value = {}
  let isValid = true

  // Validate based on current step
  if (currentStepIndex.value === 0) {
    // Type & Priority validation
    if (!ticketData.value.type) {
      validationErrors.value.type = 'Ticket type is required'
      isValid = false
    }
    if (!ticketData.value.category) {
      validationErrors.value.category = 'Category is required'
      isValid = false
    }
    if (!ticketData.value.priority) {
      validationErrors.value.priority = 'Priority is required'
      isValid = false
    }
  } else if (currentStepIndex.value === 1) {
    // Customer validation
    if (!ticketData.value.customer) {
      validationErrors.value.customer = 'Customer is required'
      isValid = false
    }
  } else if (currentStepIndex.value === 2) {
    // Details validation
    if (!ticketData.value.subject || ticketData.value.subject.trim().length < 5) {
      validationErrors.value.subject = 'Subject is required (min 5 characters)'
      isValid = false
    }
    if (!ticketData.value.description || ticketData.value.description.trim().length < 10) {
      validationErrors.value.description = 'Description is required (min 10 characters)'
      isValid = false
    }
  }

  return isValid
}

const nextStep = () => {
  if (validateCurrentStep() && currentStepIndex.value < steps.value.length - 1) {
    currentStepIndex.value++
  }
}

const previousStep = () => {
  if (currentStepIndex.value > 0) {
    currentStepIndex.value--
  }
}

const searchCustomers = () => {
  if (customerSearch.value.trim().length < 2) {
    customerSearchResults.value = []
    return
  }
  
  const query = customerSearch.value.toLowerCase()
  customerSearchResults.value = mockCustomers.value.filter(customer => {
    return customer.name.toLowerCase().includes(query) || 
           customer.email.toLowerCase().includes(query) || 
           customer.id.toLowerCase().includes(query)
  })
}

const selectCustomer = (customer) => {
  ticketData.value.customer = customer
  customerSearch.value = ''
  customerSearchResults.value = []
  validationErrors.value.customer = null
}

const removeCustomer = () => {
  ticketData.value.customer = null
}

const triggerFileInput = () => {
  const fileInput = document.querySelector('#fileInput')
  if (fileInput) fileInput.click()
}

const handleFileSelect = (event) => {
  const files = event.target.files
  if (!files || files.length === 0) return
  
  addFiles(files)
}

const handleFileDrop = (event) => {
  event.preventDefault()
  const files = event.dataTransfer.files
  if (!files || files.length === 0) return
  
  addFiles(files)
}

const addFiles = (files) => {
  for (let i = 0; i < files.length; i++) {
    const file = files[i]
    // Check file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      notificationStore.add({
        type: 'error',
        message: `File ${file.name} exceeds the 10MB size limit`
      })
      continue
    }
    
    // Check file type
    const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']
    if (!allowedTypes.includes(file.type)) {
      notificationStore.add({
        type: 'error',
        message: `File ${file.name} has an unsupported file type`
      })
      continue
    }
    
    // Add file to attachments
    ticketData.value.attachments.push(file)
  }
}

const removeAttachment = (index) => {
  ticketData.value.attachments.splice(index, 1)
}

const formatFileSize = (bytes) => {
  if (bytes < 1024) return bytes + ' B'
  else if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  else return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

const addTag = () => {
  if (!tagInput.value.trim()) return
  
  // Check if tag already exists
  if (!ticketData.value.tags.includes(tagInput.value.trim())) {
    ticketData.value.tags.push(tagInput.value.trim())
  }
  
  tagInput.value = ''
}

const removeTag = (index) => {
  ticketData.value.tags.splice(index, 1)
}

const handleDeleteKey = (event) => {
  // If input is empty and there are tags, remove the last tag
  if (event.target.value === '' && ticketData.value.tags.length > 0) {
    ticketData.value.tags.pop()
  }
}

const searchRelatedTickets = () => {
  if (relatedTicketSearch.value.trim().length < 2) {
    relatedTicketResults.value = []
    return
  }
  
  const query = relatedTicketSearch.value.toLowerCase()
  relatedTicketResults.value = mockTickets.value.filter(ticket => {
    // Don't show tickets that are already related
    const isAlreadyRelated = ticketData.value.relatedTickets.some(t => t.id === ticket.id)
    if (isAlreadyRelated) return false
    
    return ticket.id.includes(query) || 
           ticket.subject.toLowerCase().includes(query)
  })
}

const addRelatedTicket = (ticket) => {
  ticketData.value.relatedTickets.push(ticket)
  relatedTicketSearch.value = ''
  relatedTicketResults.value = []
}

const removeRelatedTicket = (ticketId) => {
  ticketData.value.relatedTickets = ticketData.value.relatedTickets.filter(t => t.id !== ticketId)
}

const getTicketTypeName = (typeId) => {
  const type = ticketTypes.value.find(t => t.id === typeId)
  return type ? type.name : typeId
}

const getCategoryName = (categoryId) => {
  const category = categories.value.find(c => c.id === categoryId)
  return category ? category.name : categoryId
}

const getSubcategoryName = (subcategoryId) => {
  const subcategory = subcategories.value.find(s => s.id === subcategoryId)
  return subcategory ? subcategory.name : subcategoryId
}

const formatImpact = (impact) => {
  switch (impact) {
    case 'single_user': return 'Single User'
    case 'multiple_users': return 'Multiple Users'
    case 'department': return 'Department'
    case 'organization': return 'Entire Organization'
    default: return impact
  }
}

const formatContactMethod = (method) => {
  switch (method) {
    case 'email': return 'Email'
    case 'phone': return 'Phone'
    case 'in_app': return 'In-App Notification'
    default: return method
  }
}

const getAgentName = (agentId) => {
  const agent = availableAgents.value.find(a => a.id === agentId)
  return agent ? agent.name : agentId
}

const getTeamName = (teamId) => {
  const team = teams.value.find(t => t.id === teamId)
  return team ? team.name : teamId
}

const getSlaName = (slaId) => {
  const sla = slaPolicies.value.find(s => s.id === slaId)
  return sla ? sla.name : slaId
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleString()
}

const submitTicket = () => {
  if (!validateCurrentStep()) return
  
  isSubmitting.value = true
  
  // Simulate API call
  setTimeout(() => {
    isSubmitting.value = false
    createdTicketId.value = Math.floor(Math.random() * 9000) + 1000 // Random 4-digit number
    
    if (ticketData.value.assignee) {
      assignedToName.value = getAgentName(ticketData.value.assignee)
    } else {
      assignedToName.value = 'Auto-assignment'
    }
    
    showSuccessModal.value = true
    
    notificationStore.add({
      type: 'success',
      message: `Ticket #${createdTicketId.value} created successfully`
    })
  }, 1500)
}

const viewTicket = () => {
  showSuccessModal.value = false
  // In a real app, this would navigate to the ticket detail page
  notificationStore.add({
    type: 'info',
    message: `Navigating to ticket #${createdTicketId.value}`
  })
}

const createAnother = () => {
  showSuccessModal.value = false
  resetForm()
}

const saveAsDraft = () => {
  notificationStore.add({
    type: 'success',
    message: 'Ticket saved as draft'
  })
}

const cancelWizard = () => {
  // Check if form has been modified
  if (hasFormChanges()) {
    showCancelModal.value = true
  } else {
    // No changes, just close
    resetForm()
  }
}

const confirmCancel = () => {
  showCancelModal.value = false
  resetForm()
}

const resetForm = () => {
  // Reset all form fields
  ticketData.value = {
    type: '',
    category: '',
    subcategory: '',
    priority: '',
    impact: '',
    customer: null,
    contactMethod: 'email',
    contactPhone: '',
    ccEmails: '',
    subject: '',
    description: '',
    attachments: [],
    tags: [],
    relatedTickets: [],
    assignee: '',
    team: '',
    dueDate: '',
    slaPolicy: '',
    notifyCustomer: true,
    notifyAssignee: true,
    notifyTeam: false,
    internalNotes: ''
  }
  
  // Reset search fields
  customerSearch.value = ''
  customerSearchResults.value = []
  tagInput.value = ''
  relatedTicketSearch.value = ''
  relatedTicketResults.value = []
  
  // Reset validation errors
  validationErrors.value = {}
  
  // Reset to first step
  currentStepIndex.value = 0
}

const hasFormChanges = () => {
  // Check if any fields have been filled out
  return ticketData.value.type !== '' ||
         ticketData.value.category !== '' ||
         ticketData.value.priority !== '' ||
         ticketData.value.customer !== null ||
         ticketData.value.subject !== '' ||
         ticketData.value.description !== '' ||
         ticketData.value.attachments.length > 0 ||
         ticketData.value.tags.length > 0 ||
         ticketData.value.relatedTickets.length > 0 ||
         ticketData.value.assignee !== '' ||
         ticketData.value.team !== '' ||
         ticketData.value.dueDate !== '' ||
         ticketData.value.slaPolicy !== '' ||
         ticketData.value.internalNotes !== ''
}

// Watch for changes to update validation in real-time
watch(() => ticketData.value.type, () => {
  // Reset category and subcategory when type changes
  ticketData.value.category = ''
  ticketData.value.subcategory = ''
  validationErrors.value.type = null
})

watch(() => ticketData.value.category, () => {
  // Reset subcategory when category changes
  ticketData.value.subcategory = ''
  validationErrors.value.category = null
})

watch(() => ticketData.value.priority, () => {
  validationErrors.value.priority = null
})

watch(() => ticketData.value.subject, () => {
  validationErrors.value.subject = null
})

watch(() => ticketData.value.description, () => {
  validationErrors.value.description = null
})

// Initialize component
onMounted(() => {
  // Any initialization logic can go here
})
</script>

<style scoped>
.ticket-creation-wizard {
  display: flex;
  flex-direction: column;
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  width: 100%;
  height: 100%;
  overflow: hidden;
}

/* Wizard Header */
.wizard-header {
  padding: 20px 24px;
  border-bottom: 1px solid #e0e0e0;
}

.wizard-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #333;
  margin: 0 0 16px 0;
}

.wizard-progress {
  margin-top: 12px;
}

.progress-bar {
  height: 4px;
  background-color: #e0e0e0;
  border-radius: 2px;
  margin-bottom: 16px;
  position: relative;
  overflow: hidden;
}

.progress-fill {
  position: absolute;
  height: 100%;
  background-color: #4caf50;
  transition: width 0.3s ease;
}

.step-indicators {
  display: flex;
  justify-content: space-between;
}

.step-indicator {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  position: relative;
  flex: 1;
}

.step-number {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background-color: #e0e0e0;
  color: #666;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  margin-bottom: 8px;
  transition: all 0.2s ease;
}

.step-indicator.active .step-number {
  background-color: #2196f3;
  color: white;
}

.step-indicator.completed .step-number {
  background-color: #4caf50;
  color: white;
}

.step-name {
  font-size: 0.8rem;
  color: #666;
  text-align: center;
  transition: color 0.2s ease;
}

.step-indicator.active .step-name {
  color: #2196f3;
  font-weight: 600;
}

.step-indicator.completed .step-name {
  color: #4caf50;
}

.check-icon {
  font-size: 0.9rem;
}

/* Wizard Content */
.wizard-content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}

.wizard-step {
  animation: fadeIn 0.3s ease;
}

.step-content {
  max-width: 800px;
  margin: 0 auto;
}

/* Form Styling */
.form-group {
  margin-bottom: 20px;
}

label {
  display: block;
  font-weight: 500;
  margin-bottom: 8px;
  color: #333;
}

.required {
  color: #f44336;
}

.form-control {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
  transition: border-color 0.2s ease;
}

.form-control:focus {
  border-color: #2196f3;
  outline: none;
}

.form-control.error {
  border-color: #f44336;
}

.error-message {
  color: #f44336;
  font-size: 0.85rem;
  margin-top: 4px;
  display: block;
}

.form-text {
  color: #666;
  font-size: 0.85rem;
  margin-top: 4px;
}

.description-textarea {
  min-height: 120px;
  resize: vertical;
}

/* Search Styling */
.search-group {
  position: relative;
}

.search-container {
  display: flex;
  align-items: center;
}

.search-button {
  background: #f5f5f5;
  border: 1px solid #ddd;
  border-left: none;
  border-radius: 0 4px 4px 0;
  padding: 10px 15px;
  cursor: pointer;
}

.search-results {
  margin-top: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  max-height: 200px;
  overflow-y: auto;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.customer-result {
  padding: 10px 15px;
  border-bottom: 1px solid #eee;
  cursor: pointer;
  display: flex;
  align-items: center;
}

.customer-result:last-child {
  border-bottom: none;
}

.customer-result:hover {
  background-color: #f5f5f5;
}

.customer-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #e0e0e0;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  font-weight: 600;
  color: #666;
  overflow: hidden;
}

.customer-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  font-size: 1.2rem;
  text-transform: uppercase;
}

.customer-info {
  flex: 1;
}

.customer-name {
  font-weight: 500;
  color: #333;
}

.customer-email, .customer-id {
  font-size: 0.85rem;
  color: #666;
}

/* Selected Customer */
.selected-customer {
  margin-top: 20px;
  margin-bottom: 20px;
}

.selected-customer h4 {
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 10px;
  color: #333;
}

.customer-card {
  display: flex;
  align-items: center;
  padding: 15px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background-color: #f9f9f9;
  position: relative;
}

.customer-details {
  flex: 1;
}

.customer-company, .customer-plan {
  font-size: 0.85rem;
  color: #666;
}

.remove-customer {
  background: none;
  border: none;
  color: #999;
  font-size: 1.2rem;
  cursor: pointer;
  padding: 5px;
  position: absolute;
  top: 5px;
  right: 5px;
}

.remove-customer:hover {
  color: #f44336;
}

/* Attachment Styling */
.attachment-dropzone {
  border: 2px dashed #ddd;
  border-radius: 4px;
  padding: 20px;
  text-align: center;
  cursor: pointer;
  transition: border-color 0.2s ease;
}

.attachment-dropzone:hover {
  border-color: #2196f3;
}

.dropzone-content {
  color: #666;
}

.dropzone-content i {
  font-size: 2rem;
  margin-bottom: 10px;
  color: #999;
}

.attachment-list {
  margin-top: 10px;
}

.attachment-item {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  background-color: #f5f5f5;
  border-radius: 4px;
  margin-bottom: 5px;
}

.attachment-item i {
  margin-right: 8px;
  color: #666;
}

.attachment-name {
  flex: 1;
  font-size: 0.9rem;
}

.attachment-size {
  font-size: 0.8rem;
  color: #666;
  margin-right: 10px;
}

.remove-attachment {
  background: none;
  border: none;
  color: #999;
  cursor: pointer;
  font-size: 1.1rem;
  padding: 0 5px;
}

.remove-attachment:hover {
  color: #f44336;
}

/* Tag Styling */
.tag-input-container {
  display: flex;
  align-items: center;
}

.tag-input {
  flex: 1;
}

.add-tag-button {
  background-color: #f5f5f5;
  border: 1px solid #ddd;
  border-left: none;
  border-radius: 0 4px 4px 0;
  padding: 10px 15px;
  cursor: pointer;
}

.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.tag-item {
  display: inline-flex;
  align-items: center;
  background-color: #e3f2fd;
  color: #2196f3;
  padding: 4px 10px;
  border-radius: 16px;
  font-size: 0.85rem;
}

.remove-tag {
  background: none;
  border: none;
  color: #2196f3;
  cursor: pointer;
  font-size: 1rem;
  padding: 0 0 0 5px;
  margin-left: 5px;
}

.remove-tag:hover {
  color: #0d47a1;
}

/* Related Tickets */
.ticket-result {
  padding: 10px 15px;
  border-bottom: 1px solid #eee;
  cursor: pointer;
  display: flex;
  align-items: center;
}

.ticket-result:last-child {
  border-bottom: none;
}

.ticket-result:hover {
  background-color: #f5f5f5;
}

.ticket-id {
  font-weight: 600;
  margin-right: 10px;
  color: #333;
}

.ticket-subject {
  flex: 1;
  font-size: 0.9rem;
}

.ticket-status {
  font-size: 0.8rem;
  padding: 3px 8px;
  border-radius: 12px;
  text-transform: uppercase;
  font-weight: 500;
}

.ticket-status.open {
  background-color: #e3f2fd;
  color: #2196f3;
}

.ticket-status.pending {
  background-color: #fff8e1;
  color: #ffa000;
}

.ticket-status.closed {
  background-color: #e8f5e9;
  color: #4caf50;
}

.related-tickets-list {
  margin-top: 10px;
}

.related-ticket-item {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  background-color: #f5f5f5;
  border-radius: 4px;
  margin-bottom: 5px;
}

.ticket-info {
  display: flex;
  align-items: center;
  flex: 1;
}

.remove-related {
  background: none;
  border: none;
  color: #999;
  cursor: pointer;
  font-size: 1.1rem;
  padding: 0 5px;
}

.remove-related:hover {
  color: #f44336;
}

/* SLA Preview */
.sla-preview {
  margin-top: 15px;
  padding: 15px;
  background-color: #f5f5f5;
  border-radius: 4px;
  border-left: 4px solid #2196f3;
}

.sla-preview h4 {
  font-size: 1rem;
  font-weight: 600;
  margin: 0 0 10px 0;
  color: #333;
}

.sla-details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 10px;
}

.sla-item {
  display: flex;
  flex-direction: column;
}

.sla-label {
  font-size: 0.85rem;
  color: #666;
  margin-bottom: 4px;
}

.sla-value {
  font-weight: 500;
  color: #333;
}

/* Notification Options */
.notification-options {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.notification-option {
  display: flex;
  align-items: center;
}

.notification-option input[type="checkbox"] {
  margin-right: 10px;
}

/* Review Step */
.review-step {
  max-width: 800px;
  margin: 0 auto;
}

.review-step h3 {
  font-size: 1.2rem;
  font-weight: 600;
  margin-bottom: 20px;
  color: #333;
}

.review-section {
  margin-bottom: 24px;
  padding-bottom: 20px;
  border-bottom: 1px solid #eee;
}

.review-section:last-child {
  border-bottom: none;
}

.review-section h4 {
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 12px;
  color: #333;
}

.review-item {
  display: flex;
  margin-bottom: 8px;
}

.review-label {
  width: 120px;
  font-weight: 500;
  color: #666;
}

.review-value {
  flex: 1;
  color: #333;
}

.description-item {
  align-items: flex-start;
}

.description-value {
  white-space: pre-line;
  background-color: #f9f9f9;
  padding: 10px;
  border-radius: 4px;
  font-size: 0.9rem;
}

.priority-badge {
  display: inline-block;
  padding: 3px 8px;
  border-radius: 12px;
  text-transform: uppercase;
  font-size: 0.8rem;
  font-weight: 500;
}

.priority-badge.low {
  background-color: #e8f5e9;
  color: #4caf50;
}

.priority-badge.medium {
  background-color: #e3f2fd;
  color: #2196f3;
}

.priority-badge.high {
  background-color: #fff8e1;
  color: #ffa000;
}

.priority-badge.critical {
  background-color: #ffebee;
  color: #f44336;
}

.tag-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.tag-preview-item {
  background-color: #e3f2fd;
  color: #2196f3;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 0.8rem;
}

.attachment-preview, .related-preview {
  margin-bottom: 5px;
  font-size: 0.9rem;
}

/* Wizard Footer */
.wizard-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  border-top: 1px solid #e0e0e0;
  background-color: #f9f9f9;
}

.wizard-buttons {
  display: flex;
  gap: 10px;
}

.wizard-actions {
  display: flex;
  gap: 15px;
}

.btn {
  padding: 8px 16px;
  border-radius: 4px;
  font-weight: 500;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  border: none;
}

.btn i {
  margin-right: 6px;
}

.btn i:last-child {
  margin-right: 0;
  margin-left: 6px;
}

.btn-primary {
  background-color: #2196f3;
  color: white;
}

.btn-primary:hover {
  background-color: #1976d2;
}

.btn-secondary {
  background-color: #f5f5f5;
  color: #333;
  border: 1px solid #ddd;
}

.btn-secondary:hover {
  background-color: #e0e0e0;
}

.btn-success {
  background-color: #4caf50;
  color: white;
}

.btn-success:hover {
  background-color: #388e3c;
}

.btn-danger {
  background-color: #f44336;
  color: white;
}

.btn-danger:hover {
  background-color: #d32f2f;
}

.btn-text {
  background: none;
  color: #666;
  padding: 8px;
}

.btn-text:hover {
  color: #333;
  background-color: #f5f5f5;
}

.btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

/* Modal Styling */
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
  animation: fadeIn 0.2s ease;
}

.modal-content {
  background-color: white;
  border-radius: 8px;
  padding: 24px;
  width: 100%;
  max-width: 500px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  animation: slideIn 0.3s ease;
}

.success-modal {
  text-align: center;
}

.success-icon {
  font-size: 3rem;
  color: #4caf50;
  margin-bottom: 16px;
}

.modal-actions {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 20px;
}

/* Animations */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideIn {
  from { transform: translateY(-20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

/* Responsive Adjustments */
@media (max-width: 768px) {
  .step-indicators {
    display: none;
  }
  
  .wizard-footer {
    flex-direction: column;
    gap: 15px;
  }
  
  .wizard-buttons, .wizard-actions {
    width: 100%;
  }
  
  .wizard-buttons {
    justify-content: space-between;
  }
  
  .wizard-actions {
    justify-content: center;
  }
  
  .review-item {
    flex-direction: column;
  }
  
  .review-label {
    width: 100%;
    margin-bottom: 4px;
  }
  
  .sla-details {
    grid-template-columns: 1fr;
  }
}
</style>


