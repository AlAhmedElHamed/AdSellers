<template>
  <div class="escalation-wizard">
    <!-- Wizard Header -->
    <div class="wizard-header">
      <h2>{{ isEditing ? 'Edit Escalation' : 'Escalate Ticket' }}</h2>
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
      <!-- Step 1: Escalation Reason -->
      <div v-if="currentStepIndex === 0" class="wizard-step">
        <div class="ticket-summary">
          <h3>Ticket Information</h3>
          <div class="ticket-info-grid">
            <div class="info-item">
              <span class="label">Ticket ID:</span>
              <span class="value">{{ ticketData.id }}</span>
            </div>
            <div class="info-item">
              <span class="label">Subject:</span>
              <span class="value">{{ ticketData.subject }}</span>
            </div>
            <div class="info-item">
              <span class="label">Current Status:</span>
              <span class="value status-badge" :class="ticketData.status.toLowerCase()">
                {{ ticketData.status }}
              </span>
            </div>
            <div class="info-item">
              <span class="label">Current Priority:</span>
              <span class="value priority-badge" :class="ticketData.priority.toLowerCase()">
                {{ ticketData.priority }}
              </span>
            </div>
            <div class="info-item">
              <span class="label">Current Assignee:</span>
              <span class="value">{{ ticketData.assignee }}</span>
            </div>
            <div class="info-item">
              <span class="label">Customer:</span>
              <span class="value">{{ ticketData.customer }}</span>
            </div>
          </div>
        </div>

        <div class="form-section">
          <h3>Escalation Details</h3>
          
          <div class="form-group">
            <label for="escalation-level">Escalation Level <span class="required">*</span></label>
            <select 
              id="escalation-level" 
              v-model="escalationData.level"
              class="form-control"
              :class="{ 'error': validationErrors.level }"
            >
              <option value="">Select escalation level</option>
              <option v-for="level in escalationLevels" :key="level.id" :value="level.id">
                {{ level.name }}
              </option>
            </select>
            <span v-if="validationErrors.level" class="error-message">{{ validationErrors.level }}</span>
          </div>

          <div class="form-group">
            <label for="escalation-reason">Reason for Escalation <span class="required">*</span></label>
            <select 
              id="escalation-reason" 
              v-model="escalationData.reason"
              class="form-control"
              :class="{ 'error': validationErrors.reason }"
            >
              <option value="">Select reason</option>
              <option v-for="reason in escalationReasons" :key="reason.id" :value="reason.id">
                {{ reason.name }}
              </option>
            </select>
            <span v-if="validationErrors.reason" class="error-message">{{ validationErrors.reason }}</span>
          </div>

          <div class="form-group">
            <label for="escalation-details">Detailed Explanation <span class="required">*</span></label>
            <textarea 
              id="escalation-details" 
              v-model="escalationData.details"
              class="form-control"
              :class="{ 'error': validationErrors.details }"
              rows="5"
              placeholder="Provide detailed information about why this ticket needs to be escalated..."
            ></textarea>
            <span v-if="validationErrors.details" class="error-message">{{ validationErrors.details }}</span>
            <span class="character-count" :class="{ 'warning': escalationData.details.length > 800 }">
              {{ escalationData.details.length }}/1000 characters
            </span>
          </div>

          <div class="form-group">
            <label for="attempted-solutions">Attempted Solutions</label>
            <textarea 
              id="attempted-solutions" 
              v-model="escalationData.attemptedSolutions"
              class="form-control"
              rows="4"
              placeholder="Describe solutions that have already been attempted..."
            ></textarea>
          </div>
        </div>
      </div>

      <!-- Step 2: Target Assignment -->
      <div v-if="currentStepIndex === 1" class="wizard-step">
        <div class="form-section">
          <h3>Target Assignment</h3>
          
          <div class="form-group">
            <label for="target-team">Target Team <span class="required">*</span></label>
            <select 
              id="target-team" 
              v-model="escalationData.targetTeam"
              class="form-control"
              :class="{ 'error': validationErrors.targetTeam }"
              @change="loadTeamMembers"
            >
              <option value="">Select target team</option>
              <option v-for="team in supportTeams" :key="team.id" :value="team.id">
                {{ team.name }}
              </option>
            </select>
            <span v-if="validationErrors.targetTeam" class="error-message">{{ validationErrors.targetTeam }}</span>
          </div>

          <div class="form-group">
            <label for="target-assignee">Target Assignee</label>
            <div class="assignee-selection">
              <select 
                id="target-assignee" 
                v-model="escalationData.targetAssignee"
                class="form-control"
                :disabled="!escalationData.targetTeam || isLoadingTeamMembers"
              >
                <option value="">Auto-assign to available team member</option>
                <option v-for="member in teamMembers" :key="member.id" :value="member.id">
                  {{ member.name }} ({{ member.role }}) - {{ member.availability }}
                </option>
              </select>
              <div v-if="isLoadingTeamMembers" class="loading-indicator">
                <span class="spinner"></span>
              </div>
            </div>
          </div>

          <div class="form-group">
            <label for="new-priority">New Priority <span class="required">*</span></label>
            <select 
              id="new-priority" 
              v-model="escalationData.newPriority"
              class="form-control"
              :class="{ 'error': validationErrors.newPriority }"
            >
              <option value="">Select new priority</option>
              <option v-for="priority in priorities" :key="priority.id" :value="priority.id">
                {{ priority.name }}
              </option>
            </select>
            <span v-if="validationErrors.newPriority" class="error-message">{{ validationErrors.newPriority }}</span>
          </div>

          <div class="form-group">
            <label>SLA Impact</label>
            <div class="sla-preview" v-if="escalationData.newPriority">
              <div class="sla-item">
                <span class="sla-label">First Response:</span>
                <span class="sla-value">{{ getSlaTime(escalationData.newPriority, 'response') }}</span>
              </div>
              <div class="sla-item">
                <span class="sla-label">Resolution Target:</span>
                <span class="sla-value">{{ getSlaTime(escalationData.newPriority, 'resolution') }}</span>
              </div>
            </div>
            <div class="sla-notice" v-else>
              Select a priority to see SLA impact
            </div>
          </div>
        </div>

        <div class="form-section">
          <h3>Notification Settings</h3>
          
          <div class="form-group">
            <label>Notify</label>
            <div class="checkbox-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="escalationData.notifyCustomer">
                Customer
              </label>
              <label class="checkbox-label">
                <input type="checkbox" v-model="escalationData.notifyCurrentAssignee">
                Current Assignee
              </label>
              <label class="checkbox-label">
                <input type="checkbox" v-model="escalationData.notifyManager">
                Department Manager
              </label>
            </div>
          </div>

          <div class="form-group" v-if="escalationData.notifyCustomer">
            <label for="customer-message">Message to Customer</label>
            <textarea 
              id="customer-message" 
              v-model="escalationData.customerMessage"
              class="form-control"
              rows="3"
              placeholder="Optional message to send to the customer..."
            ></textarea>
          </div>
        </div>
      </div>

      <!-- Step 3: Additional Resources -->
      <div v-if="currentStepIndex === 2" class="wizard-step">
        <div class="form-section">
          <h3>Additional Resources</h3>
          
          <div class="form-group">
            <label>Attach Files</label>
            <div 
              class="file-dropzone"
              :class="{ 'active': isDragging }"
              @dragover.prevent="isDragging = true"
              @dragleave.prevent="isDragging = false"
              @drop.prevent="handleFileDrop"
              @click="triggerFileInput"
            >
              <input 
                type="file" 
                ref="fileInput" 
                multiple 
                class="hidden-file-input" 
                @change="handleFileSelect"
              >
              <div class="dropzone-content">
                <div class="upload-icon">
                  <i class="fas fa-cloud-upload-alt"></i>
                </div>
                <p>Drag files here or click to browse</p>
                <p class="dropzone-hint">Max file size: 10MB</p>
              </div>
            </div>
            
            <div v-if="escalationData.attachments.length > 0" class="attachment-list">
              <div 
                v-for="(file, index) in escalationData.attachments" 
                :key="index"
                class="attachment-item"
              >
                <div class="attachment-icon">
                  <i :class="getFileIcon(file.type)"></i>
                </div>
                <div class="attachment-details">
                  <div class="attachment-name">{{ file.name }}</div>
                  <div class="attachment-size">{{ formatFileSize(file.size) }}</div>
                </div>
                <button 
                  type="button" 
                  class="attachment-remove" 
                  @click.stop="removeAttachment(index)"
                >
                  <i class="fas fa-times"></i>
                </button>
              </div>
            </div>
          </div>

          <div class="form-group">
            <label>Related Knowledge Base Articles</label>
            <div class="kb-search">
              <div class="search-input-wrapper">
                <input 
                  type="text" 
                  v-model="kbSearchQuery" 
                  class="form-control" 
                  placeholder="Search knowledge base..."
                  @input="searchKnowledgeBase"
                >
                <div v-if="isSearchingKB" class="search-loading">
                  <span class="spinner"></span>
                </div>
              </div>
              
              <div v-if="kbSearchResults.length > 0" class="kb-search-results">
                <div 
                  v-for="article in kbSearchResults" 
                  :key="article.id"
                  class="kb-result-item"
                  @click="addKBArticle(article)"
                >
                  <div class="kb-result-title">{{ article.title }}</div>
                  <div class="kb-result-category">{{ article.category }}</div>
                </div>
              </div>
            </div>
            
            <div v-if="escalationData.kbArticles.length > 0" class="kb-articles-list">
              <div 
                v-for="(article, index) in escalationData.kbArticles" 
                :key="article.id"
                class="kb-article-item"
              >
                <div class="kb-article-info">
                  <div class="kb-article-title">{{ article.title }}</div>
                  <div class="kb-article-category">{{ article.category }}</div>
                </div>
                <button 
                  type="button" 
                  class="kb-article-remove" 
                  @click.stop="removeKBArticle(index)"
                >
                  <i class="fas fa-times"></i>
                </button>
              </div>
            </div>
          </div>

          <div class="form-group">
            <label>Additional Notes</label>
            <textarea 
              v-model="escalationData.additionalNotes"
              class="form-control"
              rows="4"
              placeholder="Any additional information that might help the escalation team..."
            ></textarea>
          </div>
        </div>
      </div>

      <!-- Step 4: Review & Submit -->
      <div v-if="currentStepIndex === 3" class="wizard-step">
        <div class="review-section">
          <h3>Review Escalation Details</h3>
          <p class="review-intro">Please review all information before submitting the escalation request.</p>
          
          <div class="review-group">
            <h4>Ticket Information</h4>
            <div class="review-item">
              <span class="review-label">Ticket ID:</span>
              <span class="review-value">{{ ticketData.id }}</span>
            </div>
            <div class="review-item">
              <span class="review-label">Subject:</span>
              <span class="review-value">{{ ticketData.subject }}</span>
            </div>
            <div class="review-item">
              <span class="review-label">Customer:</span>
              <span class="review-value">{{ ticketData.customer }}</span>
            </div>
          </div>
          
          <div class="review-group">
            <h4>Escalation Details</h4>
            <div class="review-item">
              <span class="review-label">Escalation Level:</span>
              <span class="review-value">{{ getEscalationLevelName(escalationData.level) }}</span>
            </div>
            <div class="review-item">
              <span class="review-label">Reason:</span>
              <span class="review-value">{{ getEscalationReasonName(escalationData.reason) }}</span>
            </div>
            <div class="review-item">
              <span class="review-label">Detailed Explanation:</span>
              <div class="review-value review-text">{{ escalationData.details }}</div>
            </div>
            <div class="review-item" v-if="escalationData.attemptedSolutions">
              <span class="review-label">Attempted Solutions:</span>
              <div class="review-value review-text">{{ escalationData.attemptedSolutions }}</div>
            </div>
          </div>
          
          <div class="review-group">
            <h4>Target Assignment</h4>
            <div class="review-item">
              <span class="review-label">Target Team:</span>
              <span class="review-value">{{ getTeamName(escalationData.targetTeam) }}</span>
            </div>
            <div class="review-item">
              <span class="review-label">Target Assignee:</span>
              <span class="review-value">{{ escalationData.targetAssignee ? getAssigneeName(escalationData.targetAssignee) : 'Auto-assign' }}</span>
            </div>
            <div class="review-item">
              <span class="review-label">New Priority:</span>
              <span class="review-value priority-badge" :class="getPriorityClass(escalationData.newPriority)">
                {{ getPriorityName(escalationData.newPriority) }}
              </span>
            </div>
          </div>
          
          <div class="review-group">
            <h4>Notifications</h4>
            <div class="review-item">
              <span class="review-label">Notify:</span>
              <span class="review-value">
                <span v-if="escalationData.notifyCustomer" class="notification-badge">Customer</span>
                <span v-if="escalationData.notifyCurrentAssignee" class="notification-badge">Current Assignee</span>
                <span v-if="escalationData.notifyManager" class="notification-badge">Department Manager</span>
                <span v-if="!escalationData.notifyCustomer && !escalationData.notifyCurrentAssignee && !escalationData.notifyManager">None</span>
              </span>
            </div>
            <div class="review-item" v-if="escalationData.notifyCustomer && escalationData.customerMessage">
              <span class="review-label">Customer Message:</span>
              <div class="review-value review-text">{{ escalationData.customerMessage }}</div>
            </div>
          </div>
          
          <div class="review-group" v-if="escalationData.attachments.length > 0 || escalationData.kbArticles.length > 0 || escalationData.additionalNotes">
            <h4>Additional Resources</h4>
            <div class="review-item" v-if="escalationData.attachments.length > 0">
              <span class="review-label">Attachments:</span>
              <div class="review-value">
                <div class="review-attachments">
                  <div 
                    v-for="(file, index) in escalationData.attachments" 
                    :key="index"
                    class="review-attachment"
                  >
                    <i :class="getFileIcon(file.type)"></i>
                    <span>{{ file.name }}</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="review-item" v-if="escalationData.kbArticles.length > 0">
              <span class="review-label">KB Articles:</span>
              <div class="review-value">
                <div class="review-kb-articles">
                  <div 
                    v-for="article in escalationData.kbArticles" 
                    :key="article.id"
                    class="review-kb-article"
                  >
                    {{ article.title }}
                  </div>
                </div>
              </div>
            </div>
            <div class="review-item" v-if="escalationData.additionalNotes">
              <span class="review-label">Additional Notes:</span>
              <div class="review-value review-text">{{ escalationData.additionalNotes }}</div>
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
          @click="submitEscalation"
          :disabled="isSubmitting"
        >
          <span v-if="isSubmitting">
            <i class="fas fa-spinner fa-spin"></i> Submitting...
          </span>
          <span v-else>
            <i class="fas fa-check"></i> Submit Escalation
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
        <h3>Escalation Submitted Successfully</h3>
        <p>Ticket #{{ ticketData.id }} has been escalated to {{ getTeamName(escalationData.targetTeam) }}.</p>
        <p class="escalation-id">Escalation ID: {{ escalationId }}</p>
        <div class="modal-actions">
          <button type="button" class="btn btn-primary" @click="closeSuccessModal">Return to Ticket</button>
          <button type="button" class="btn btn-secondary" @click="viewEscalationDetails">View Escalation Details</button>
        </div>
      </div>
    </div>

    <!-- Cancel Confirmation Modal -->
    <div v-if="showCancelConfirmation" class="modal-overlay">
      <div class="modal-content cancel-modal">
        <h3>Cancel Escalation?</h3>
        <p>Are you sure you want to cancel this escalation? All entered information will be lost.</p>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" @click="showCancelConfirmation = false">Continue Editing</button>
          <button type="button" class="btn btn-danger" @click="cancelEscalation">Cancel Escalation</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useNotificationStore } from '@/stores/notifications';
import { debounce } from 'lodash-es';

const props = defineProps({
  ticketId: {
    type: String,
    required: true
  },
  isEditing: {
    type: Boolean,
    default: false
  },
  existingEscalation: {
    type: Object,
    default: () => ({})
  }
});

const emit = defineEmits(['close', 'escalation-submitted', 'view-escalation']);

// Store
const notificationStore = useNotificationStore();

// State
const currentStepIndex = ref(0);
const validationErrors = ref({});
const isDragging = ref(false);
const isSubmitting = ref(false);
const showSuccessModal = ref(false);
const showCancelConfirmation = ref(false);
const escalationId = ref('');
const isLoadingTeamMembers = ref(false);
const teamMembers = ref([]);
const kbSearchQuery = ref('');
const kbSearchResults = ref([]);
const isSearchingKB = ref(false);
const fileInput = ref(null);

// Mock ticket data (would be fetched from API in real implementation)
const ticketData = ref({
  id: props.ticketId || 'TKT-1234',
  subject: 'Unable to access campaign analytics dashboard',
  status: 'Open',
  priority: 'Medium',
  assignee: 'John Smith',
  customer: 'Acme Corporation',
  createdAt: '2023-06-15T10:30:00Z',
  updatedAt: '2023-06-16T14:45:00Z'
});

// Escalation data
const escalationData = ref({
  level: '',
  reason: '',
  details: '',
  attemptedSolutions: '',
  targetTeam: '',
  targetAssignee: '',
  newPriority: '',
  notifyCustomer: true,
  notifyCurrentAssignee: true,
  notifyManager: false,
  customerMessage: '',
  attachments: [],
  kbArticles: [],
  additionalNotes: ''
});

// Wizard steps
const steps = [
  {
    label: 'Escalation Reason',
    description: 'Specify why this ticket needs to be escalated'
  },
  {
    label: 'Target Assignment',
    description: 'Select the team and assignee for escalation'
  },
  {
    label: 'Additional Resources',
    description: 'Add supporting files and knowledge base articles'
  },
  {
    label: 'Review & Submit',
    description: 'Review and confirm escalation details'
  }
];

// Reference data
const escalationLevels = [
  { id: 'level1', name: 'Level 1 - Team Lead Review' },
  { id: 'level2', name: 'Level 2 - Technical Specialist' },
  { id: 'level3', name: 'Level 3 - Senior Support Engineer' },
  { id: 'level4', name: 'Level 4 - Development Team' },
  { id: 'urgent', name: 'Urgent - Management Attention Required' }
];

const escalationReasons = [
  { id: 'technical', name: 'Technical Complexity' },
  { id: 'knowledge', name: 'Knowledge Gap' },
  { id: 'sla', name: 'SLA Breach Risk' },
  { id: 'customer', name: 'Customer Request' },
  { id: 'bug', name: 'Potential Bug or Defect' },
  { id: 'security', name: 'Security Concern' },
  { id: 'billing', name: 'Billing or Account Issue' },
  { id: 'vip', name: 'VIP Customer' },
  { id: 'other', name: 'Other' }
];

const supportTeams = [
  { id: 'tier2', name: 'Tier 2 Support' },
  { id: 'technical', name: 'Technical Specialists' },
  { id: 'product', name: 'Product Team' },
  { id: 'development', name: 'Development' },
  { id: 'security', name: 'Security Team' },
  { id: 'billing', name: 'Billing & Accounts' },
  { id: 'management', name: 'Support Management' }
];

const priorities = [
  { id: 'low', name: 'Low' },
  { id: 'medium', name: 'Medium' },
  { id: 'high', name: 'High' },
  { id: 'urgent', name: 'Urgent' },
  { id: 'critical', name: 'Critical' }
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
  
  if (currentStepIndex.value === 0) {
    if (!escalationData.value.level) {
      validationErrors.value.level = 'Please select an escalation level';
    }
    if (!escalationData.value.reason) {
      validationErrors.value.reason = 'Please select a reason for escalation';
    }
    if (!escalationData.value.details || escalationData.value.details.trim().length < 20) {
      validationErrors.value.details = 'Please provide a detailed explanation (minimum 20 characters)';
    }
  } else if (currentStepIndex.value === 1) {
    if (!escalationData.value.targetTeam) {
      validationErrors.value.targetTeam = 'Please select a target team';
    }
    if (!escalationData.value.newPriority) {
      validationErrors.value.newPriority = 'Please select a new priority';
    }
  }
  
  return Object.keys(validationErrors.value).length === 0;
};

const loadTeamMembers = async () => {
  if (!escalationData.value.targetTeam) return;
  
  isLoadingTeamMembers.value = true;
  
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Mock data - would be fetched from API
    teamMembers.value = [
      { id: 'user1', name: 'Sarah Johnson', role: 'Senior Support', availability: 'Available' },
      { id: 'user2', name: 'Michael Chen', role: 'Technical Specialist', availability: 'Available in 2 hours' },
      { id: 'user3', name: 'Jessica Williams', role: 'Support Lead', availability: 'Available' },
      { id: 'user4', name: 'David Rodriguez', role: 'Product Specialist', availability: 'Busy until tomorrow' }
    ];
  } catch (error) {
    notificationStore.showNotification({
      type: 'error',
      message: 'Failed to load team members'
    });
  } finally {
    isLoadingTeamMembers.value = false;
  }
};

const getSlaTime = (priorityId, type) => {
  const slaTimes = {
    low: { response: '24 hours', resolution: '5 business days' },
    medium: { response: '8 hours', resolution: '3 business days' },
    high: { response: '4 hours', resolution: '1 business day' },
    urgent: { response: '1 hour', resolution: '8 hours' },
    critical: { response: '30 minutes', resolution: '4 hours' }
  };
  
  return slaTimes[priorityId]?.[type] || 'N/A';
};

const triggerFileInput = () => {
  fileInput.value.click();
};

const handleFileSelect = (event) => {
  const files = Array.from(event.target.files);
  addFiles(files);
  event.target.value = null; // Reset input
};

const handleFileDrop = (event) => {
  isDragging.value = false;
  const files = Array.from(event.dataTransfer.files);
  addFiles(files);
};

const addFiles = (files) => {
  const maxSize = 10 * 1024 * 1024; // 10MB
  const validFiles = files.filter(file => file.size <= maxSize);
  
  if (validFiles.length < files.length) {
    notificationStore.showNotification({
      type: 'warning',
      message: 'Some files exceeded the 10MB size limit and were not added'
    });
  }
  
  validFiles.forEach(file => {
    escalationData.value.attachments.push({
      name: file.name,
      size: file.size,
      type: file.type,
      file: file // Store the actual file object for upload
    });
  });
};

const removeAttachment = (index) => {
  escalationData.value.attachments.splice(index, 1);
};

const formatFileSize = (bytes) => {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
};

const getFileIcon = (fileType) => {
  if (fileType.includes('image')) return 'fas fa-file-image';
  if (fileType.includes('pdf')) return 'fas fa-file-pdf';
  if (fileType.includes('word') || fileType.includes('document')) return 'fas fa-file-word';
  if (fileType.includes('excel') || fileType.includes('spreadsheet')) return 'fas fa-file-excel';
  if (fileType.includes('zip') || fileType.includes('compressed')) return 'fas fa-file-archive';
  return 'fas fa-file';
};

const searchKnowledgeBase = debounce(async () => {
  if (!kbSearchQuery.value || kbSearchQuery.value.trim().length < 3) {
    kbSearchResults.value = [];
    return;
  }
  
  isSearchingKB.value = true;
  
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Mock data - would be fetched from API
    kbSearchResults.value = [
      { id: 'kb1', title: 'Troubleshooting Campaign Analytics Access Issues', category: 'Analytics' },
      { id: 'kb2', title: 'Common Dashboard Loading Problems', category: 'Dashboard' },
      { id: 'kb3', title: 'User Permission Requirements for Analytics', category: 'Permissions' },
      { id: 'kb4', title: 'Campaign Data Not Appearing: Solutions', category: 'Campaigns' }
    ].filter(article => 
      article.title.toLowerCase().includes(kbSearchQuery.value.toLowerCase()) ||
      article.category.toLowerCase().includes(kbSearchQuery.value.toLowerCase())
    );
  } catch (error) {
    notificationStore.showNotification({
      type: 'error',
      message: 'Failed to search knowledge base'
    });
  } finally {
    isSearchingKB.value = false;
  }
}, 300);

const addKBArticle = (article) => {
  // Check if article is already added
  if (!escalationData.value.kbArticles.some(a => a.id === article.id)) {
    escalationData.value.kbArticles.push(article);
    kbSearchQuery.value = '';
    kbSearchResults.value = [];
  }
};

const removeKBArticle = (index) => {
  escalationData.value.kbArticles.splice(index, 1);
};

const getEscalationLevelName = (levelId) => {
  return escalationLevels.find(level => level.id === levelId)?.name || 'Unknown';
};

const getEscalationReasonName = (reasonId) => {
  return escalationReasons.find(reason => reason.id === reasonId)?.name || 'Unknown';
};

const getTeamName = (teamId) => {
  return supportTeams.find(team => team.id === teamId)?.name || 'Unknown';
};

const getAssigneeName = (assigneeId) => {
  return teamMembers.value.find(member => member.id === assigneeId)?.name || 'Unknown';
};

const getPriorityName = (priorityId) => {
  return priorities.find(priority => priority.id === priorityId)?.name || 'Unknown';
};

const getPriorityClass = (priorityId) => {
  return priorityId.toLowerCase();
};

const submitEscalation = async () => {
  if (!validateCurrentStep()) return;
  
  isSubmitting.value = true;
  
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Mock response - would be from API
    escalationId.value = 'ESC-' + Math.floor(10000 + Math.random() * 90000);
    showSuccessModal.value = true;
    
    emit('escalation-submitted', {
      id: escalationId.value,
      ticketId: ticketData.value.id,
      ...escalationData.value
    });
  } catch (error) {
    notificationStore.showNotification({
      type: 'error',
      message: 'Failed to submit escalation. Please try again.'
    });
  } finally {
    isSubmitting.value = false;
  }
};

const closeSuccessModal = () => {
  showSuccessModal.value = false;
  emit('close');
};

const viewEscalationDetails = () => {
  showSuccessModal.value = false;
  emit('view-escalation', escalationId.value);
};

const cancelEscalation = () => {
  emit('close');
};

// Initialize with existing data if editing
onMounted(() => {
  if (props.isEditing && props.existingEscalation) {
    // Populate form with existing escalation data
    Object.assign(escalationData.value, props.existingEscalation);
  }
});

// Clear search results when query is empty
watch(kbSearchQuery, (newValue) => {
  if (!newValue || newValue.trim().length === 0) {
    kbSearchResults.value = [];
  }
});
</script>

<style scoped>
.escalation-wizard {
  display: flex;
  flex-direction: column;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  max-width: 1000px;
  margin: 0 auto;
  overflow: hidden;
}

/* Wizard Header */
.wizard-header {
  padding: 1.5rem;
  background-color: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
}

.wizard-header h2 {
  margin: 0 0 0.5rem;
  font-size: 1.5rem;
  color: #343a40;
}

.wizard-description {
  color: #6c757d;
  margin-bottom: 1.5rem;
}

.wizard-progress {
  display: flex;
  position: relative;
  margin-top: 1.5rem;
  padding: 0 1rem;
}

.progress-line {
  position: absolute;
  top: 16px;
  left: 0;
  right: 0;
  height: 2px;
  background-color: #dee2e6;
  z-index: 1;
}

.progress-step {
  flex: 1;
  text-align: center;
  position: relative;
  z-index: 2;
}

.step-indicator {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background-color: #fff;
  border: 2px solid #ced4da;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 8px;
  font-weight: 600;
  color: #6c757d;
  transition: all 0.3s ease;
}

.progress-step.active .step-indicator {
  border-color: #4361ee;
  background-color: #4361ee;
  color: #fff;
}

.progress-step.completed .step-indicator {
  border-color: #4361ee;
  background-color: #4361ee;
  color: #fff;
}

.step-label {
  font-size: 0.875rem;
  color: #6c757d;
  transition: color 0.3s ease;
}

.progress-step.active .step-label {
  color: #4361ee;
  font-weight: 600;
}

.progress-step.completed .step-label {
  color: #4361ee;
}

/* Wizard Content */
.wizard-content {
  padding: 1.5rem;
  flex: 1;
}

.wizard-step {
  animation: fadeIn 0.3s ease-in-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Form Styling */
.form-section {
  margin-bottom: 2rem;
  padding: 1.5rem;
  background-color: #f8f9fa;
  border-radius: 6px;
}

.form-section h3 {
  margin-top: 0;
  margin-bottom: 1.25rem;
  font-size: 1.25rem;
  color: #343a40;
  border-bottom: 1px solid #dee2e6;
  padding-bottom: 0.75rem;
}

.form-group {
  margin-bottom: 1.25rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #495057;
}

.form-control {
  width: 100%;
  padding: 0.5rem 0.75rem;
  font-size: 1rem;
  line-height: 1.5;
  color: #495057;
  background-color: #fff;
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
  color: #dc3545;
  font-size: 0.875rem;
  margin-top: 0.25rem;
  display: block;
}

.required {
  color: #dc3545;
}

.character-count {
  font-size: 0.75rem;
  color: #6c757d;
  text-align: right;
  margin-top: 0.25rem;
  display: block;
}

.character-count.warning {
  color: #fd7e14;
}

/* Ticket Summary */
.ticket-summary {
  margin-bottom: 1.5rem;
  padding: 1rem;
  background-color: #fff;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.ticket-info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1rem;
}

.info-item {
  display: flex;
  flex-direction: column;
}

.info-item .label {
  font-size: 0.75rem;
  color: #6c757d;
  margin-bottom: 0.25rem;
}

.info-item .value {
  font-weight: 500;
  color: #343a40;
}

.status-badge, .priority-badge {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.status-badge.open {
  background-color: #e3f2fd;
  color: #0d6efd;
}

.status-badge.in-progress {
  background-color: #fff3cd;
  color: #ffc107;
}

.status-badge.resolved {
  background-color: #d1e7dd;
  color: #198754;
}

.priority-badge.low {
  background-color: #d1e7dd;
  color: #198754;
}

.priority-badge.medium {
  background-color: #fff3cd;
  color: #fd7e14;
}

.priority-badge.high {
  background-color: #f8d7da;
  color: #dc3545;
}

.priority-badge.urgent, .priority-badge.critical {
  background-color: #dc3545;
  color: #fff;
}

/* SLA Preview */
.sla-preview {
  display: flex;
  gap: 1.5rem;
  background-color: #fff;
  padding: 0.75rem 1rem;
  border-radius: 4px;
  border: 1px solid #e9ecef;
}

.sla-item {
  display: flex;
  flex-direction: column;
}

.sla-label {
  font-size: 0.75rem;
  color: #6c757d;
  margin-bottom: 0.25rem;
}

.sla-value {
  font-weight: 600;
  color: #343a40;
}

.sla-notice {
  color: #6c757d;
  font-style: italic;
  padding: 0.75rem 0;
}

/* Checkbox Group */
.checkbox-group {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.checkbox-label {
  display: flex;
  align-items: center;
  cursor: pointer;
  margin-bottom: 0;
  font-weight: normal;
}

.checkbox-label input[type="checkbox"] {
  margin-right: 0.5rem;
}

/* Assignee Selection */
.assignee-selection {
  position: relative;
}

.loading-indicator {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
}

.spinner {
  display: inline-block;
  width: 1rem;
  height: 1rem;
  border: 2px solid rgba(0, 0, 0, 0.1);
  border-left-color: #4361ee;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* File Dropzone */
.file-dropzone {
  border: 2px dashed #ced4da;
  border-radius: 6px;
  padding: 2rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background-color: #f8f9fa;
}

.file-dropzone.active {
  border-color: #4361ee;
  background-color: rgba(67, 97, 238, 0.05);
}

.hidden-file-input {
  display: none;
}

.upload-icon {
  font-size: 2rem;
  color: #6c757d;
  margin-bottom: 1rem;
}

.dropzone-hint {
  font-size: 0.75rem;
  color: #6c757d;
  margin-top: 0.5rem;
}

/* Attachment List */
.attachment-list {
  margin-top: 1rem;
}

.attachment-item {
  display: flex;
  align-items: center;
  padding: 0.75rem;
  background-color: #fff;
  border: 1px solid #e9ecef;
  border-radius: 4px;
  margin-bottom: 0.5rem;
}

.attachment-icon {
  font-size: 1.25rem;
  color: #6c757d;
  margin-right: 0.75rem;
}

.attachment-details {
  flex: 1;
}

.attachment-name {
  font-weight: 500;
  margin-bottom: 0.25rem;
  word-break: break-all;
}

.attachment-size {
  font-size: 0.75rem;
  color: #6c757d;
}

.attachment-remove {
  background: none;
  border: none;
  color: #6c757d;
  cursor: pointer;
  padding: 0.25rem;
  font-size: 0.875rem;
  transition: color 0.2s ease;
}

.attachment-remove:hover {
  color: #dc3545;
}

/* KB Search */
.kb-search {
  position: relative;
  margin-bottom: 1rem;
}

.search-input-wrapper {
  position: relative;
}

.search-loading {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
}

.kb-search-results {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background-color: #fff;
  border: 1px solid #ced4da;
  border-radius: 0 0 4px 4px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  z-index: 10;
  max-height: 200px;
  overflow-y: auto;
}

.kb-result-item {
  padding: 0.75rem 1rem;
  cursor: pointer;
  border-bottom: 1px solid #e9ecef;
  transition: background-color 0.2s ease;
}

.kb-result-item:last-child {
  border-bottom: none;
}

.kb-result-item:hover {
  background-color: #f8f9fa;
}

.kb-result-title {
  font-weight: 500;
  margin-bottom: 0.25rem;
}

.kb-result-category {
  font-size: 0.75rem;
  color: #6c757d;
}

/* KB Articles List */
.kb-articles-list {
  margin-top: 1rem;
}

.kb-article-item {
  display: flex;
  align-items: center;
  padding: 0.75rem;
  background-color: #fff;
  border: 1px solid #e9ecef;
  border-radius: 4px;
  margin-bottom: 0.5rem;
}

.kb-article-info {
  flex: 1;
}

.kb-article-title {
  font-weight: 500;
  margin-bottom: 0.25rem;
}

.kb-article-category {
  font-size: 0.75rem;
  color: #6c757d;
}

.kb-article-remove {
  background: none;
  border: none;
  color: #6c757d;
  cursor: pointer;
  padding: 0.25rem;
  font-size: 0.875rem;
  transition: color 0.2s ease;
}

.kb-article-remove:hover {
  color: #dc3545;
}

/* Review Section */
.review-section {
  padding: 1.5rem;
  background-color: #fff;
  border-radius: 6px;
  border: 1px solid #e9ecef;
}

.review-intro {
  color: #6c757d;
  margin-bottom: 1.5rem;
}

.review-group {
  margin-bottom: 2rem;
}

.review-group h4 {
  font-size: 1.1rem;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #e9ecef;
  color: #343a40;
}

.review-item {
  display: flex;
  margin-bottom: 0.75rem;
}

.review-label {
  width: 180px;
  font-weight: 500;
  color: #495057;
  flex-shrink: 0;
}

.review-value {
  flex: 1;
  color: #343a40;
}

.review-text {
  padding: 0.75rem;
  background-color: #f8f9fa;
  border-radius: 4px;
  white-space: pre-line;
}

.notification-badge {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  background-color: #e9ecef;
  border-radius: 4px;
  margin-right: 0.5rem;
  font-size: 0.875rem;
  color: #495057;
}

.review-attachments, .review-kb-articles {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.review-attachment, .review-kb-article {
  display: flex;
  align-items: center;
  padding: 0.5rem 0.75rem;
  background-color: #f8f9fa;
  border-radius: 4px;
  font-size: 0.875rem;
}

.review-attachment i {
  margin-right: 0.5rem;
  color: #6c757d;
}

/* Wizard Footer */
.wizard-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.25rem 1.5rem;
  background-color: #f8f9fa;
  border-top: 1px solid #e9ecef;
}

.wizard-actions {
  display: flex;
  gap: 0.75rem;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem 1rem;
  font-size: 1rem;
  font-weight: 500;
  line-height: 1.5;
  text-align: center;
  white-space: nowrap;
  vertical-align: middle;
  cursor: pointer;
  user-select: none;
  border: 1px solid transparent;
  border-radius: 4px;
  transition: color 0.15s ease-in-out, background-color 0.15s ease-in-out, border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
}

.btn i {
  margin-right: 0.5rem;
}

.btn i:last-child {
  margin-right: 0;
  margin-left: 0.5rem;
}

.btn-primary {
  color: #fff;
  background-color: #4361ee;
  border-color: #4361ee;
}

.btn-primary:hover {
  background-color: #3a56d4;
  border-color: #3a56d4;
}

.btn-secondary {
  color: #fff;
  background-color: #6c757d;
  border-color: #6c757d;
}

.btn-secondary:hover {
  background-color: #5a6268;
  border-color: #5a6268;
}

.btn-success {
  color: #fff;
  background-color: #198754;
  border-color: #198754;
}

.btn-success:hover {
  background-color: #157347;
  border-color: #157347;
}

.btn-danger {
  color: #fff;
  background-color: #dc3545;
  border-color: #dc3545;
}

.btn-danger:hover {
  background-color: #bb2d3b;
  border-color: #bb2d3b;
}

.btn-link {
  font-weight: 400;
  color: #6c757d;
  background-color: transparent;
  border: none;
}

.btn-link:hover {
  color: #4361ee;
  text-decoration: underline;
}

.btn:disabled {
  opacity: 0.65;
  pointer-events: none;
}

.cancel-btn {
  padding: 0.5rem;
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
  animation: fadeIn 0.3s ease;
}

.modal-content {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  width: 100%;
  max-width: 500px;
  padding: 2rem;
  position: relative;
  animation: slideIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideIn {
  from { transform: translateY(-20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

/* Success Modal */
.success-modal {
  text-align: center;
}

.success-icon {
  font-size: 4rem;
  color: #198754;
  margin-bottom: 1rem;
}

.success-modal h3 {
  margin-top: 0;
  color: #343a40;
  margin-bottom: 1rem;
}

.escalation-id {
  display: inline-block;
  padding: 0.5rem 1rem;
  background-color: #f8f9fa;
  border-radius: 4px;
  font-family: monospace;
  font-weight: 600;
  margin: 1rem 0;
}

.modal-actions {
  display: flex;
  justify-content: center;
  gap: 1rem;
  margin-top: 1.5rem;
}

/* Cancel Modal */
.cancel-modal h3 {
  margin-top: 0;
  color: #343a40;
  margin-bottom: 1rem;
}

/* Responsive Adjustments */
@media (max-width: 768px) {
  .ticket-info-grid {
    grid-template-columns: 1fr;
  }
  
  .review-item {
    flex-direction: column;
  }
  
  .review-label {
    width: 100%;
    margin-bottom: 0.25rem;
  }
  
  .wizard-progress {
    padding: 0;
  }
  
  .step-label {
    font-size: 0.75rem;
  }
  
  .sla-preview {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .checkbox-group {
    flex-direction: column;
    gap: 0.5rem;
  }
}
</style>


