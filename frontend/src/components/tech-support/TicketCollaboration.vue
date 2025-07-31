<template>
  <div class="ticket-collaboration">
    <!-- Page Header -->
    <div class="page-header">
      <h1>Ticket Collaboration</h1>
      <div class="ticket-info">
        <span class="ticket-id">Ticket #{{ ticketId }}</span>
        <span class="ticket-status" :class="ticketStatus.toLowerCase()">{{ ticketStatus }}</span>
        <span class="ticket-priority" :class="ticketPriority.toLowerCase()">{{ ticketPriority }}</span>
      </div>
      <div class="action-buttons">
        <button class="btn primary" @click="showInviteModal = true">
          <i class="fas fa-user-plus"></i> Invite Collaborator
        </button>
        <button class="btn secondary" @click="showShareModal = true">
          <i class="fas fa-share-alt"></i> Share Ticket
        </button>
      </div>
    </div>

    <div class="collaboration-container">
      <!-- Active Collaborators Section -->
      <div class="collaborators-section">
        <h2>Active Collaborators</h2>
        <div class="collaborators-list">
          <div v-for="(collaborator, index) in activeCollaborators" :key="index" class="collaborator-item">
            <div class="avatar" :style="{ backgroundColor: collaborator.color }">
              {{ getInitials(collaborator.name) }}
              <span class="status-indicator" :class="collaborator.status"></span>
            </div>
            <div class="collaborator-info">
              <div class="collaborator-name">{{ collaborator.name }}</div>
              <div class="collaborator-role">{{ collaborator.role }}</div>
            </div>
            <div class="collaborator-actions">
              <button class="icon-btn" @click="startDirectChat(collaborator)" title="Direct Message">
                <i class="fas fa-comment"></i>
              </button>
              <button class="icon-btn" @click="viewProfile(collaborator)" title="View Profile">
                <i class="fas fa-user"></i>
              </button>
            </div>
          </div>
          <div v-if="activeCollaborators.length === 0" class="no-collaborators">
            <i class="fas fa-users-slash"></i>
            <p>No active collaborators</p>
            <button class="btn primary" @click="showInviteModal = true">Invite Team Members</button>
          </div>
        </div>
      </div>

      <!-- Real-time Chat Section -->
      <div class="chat-section">
        <h2>Collaboration Chat</h2>
        <div class="chat-container">
          <div class="chat-messages" ref="chatMessages">
            <div v-for="(message, index) in chatMessages" :key="index" 
                 class="message" :class="{ 'own-message': message.sender.id === currentUser.id }">
              <div class="message-avatar" :style="{ backgroundColor: message.sender.color }">
                {{ getInitials(message.sender.name) }}
              </div>
              <div class="message-content">
                <div class="message-header">
                  <span class="sender-name">{{ message.sender.name }}</span>
                  <span class="message-time">{{ formatTime(message.timestamp) }}</span>
                </div>
                <div class="message-body" v-html="formatMessageContent(message.content)"></div>
                <div v-if="message.attachments && message.attachments.length > 0" class="message-attachments">
                  <div v-for="(attachment, attIndex) in message.attachments" :key="attIndex" class="attachment">
                    <i :class="getAttachmentIcon(attachment.type)"></i>
                    <span class="attachment-name">{{ attachment.name }}</span>
                    <span class="attachment-size">{{ formatFileSize(attachment.size) }}</span>
                    <button class="download-btn" @click="downloadAttachment(attachment)">
                      <i class="fas fa-download"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <div v-if="chatMessages.length === 0" class="no-messages">
              <i class="fas fa-comments"></i>
              <p>No messages yet. Start the conversation!</p>
            </div>
          </div>
          <div class="chat-input">
            <div class="formatting-toolbar">
              <button @click="formatText('bold')" title="Bold">
                <i class="fas fa-bold"></i>
              </button>
              <button @click="formatText('italic')" title="Italic">
                <i class="fas fa-italic"></i>
              </button>
              <button @click="formatText('code')" title="Code">
                <i class="fas fa-code"></i>
              </button>
              <button @click="formatText('link')" title="Link">
                <i class="fas fa-link"></i>
              </button>
              <button @click="showEmojiPicker = !showEmojiPicker" title="Emoji">
                <i class="fas fa-smile"></i>
              </button>
              <div v-if="showEmojiPicker" class="emoji-picker">
                <div v-for="emoji in commonEmojis" :key="emoji" class="emoji" @click="insertEmoji(emoji)">
                  {{ emoji }}
                </div>
              </div>
            </div>
            <textarea 
              v-model="newMessage" 
              placeholder="Type your message here..."
              @keydown.enter.prevent="sendMessage"
              ref="messageInput"
            ></textarea>
            <div class="input-actions">
              <button class="attachment-btn" @click="triggerFileInput" title="Add Attachment">
                <i class="fas fa-paperclip"></i>
              </button>
              <input 
                type="file" 
                ref="fileInput" 
                style="display: none" 
                @change="handleFileUpload" 
                multiple
              >
              <button class="send-btn" @click="sendMessage" :disabled="!newMessage.trim() && !selectedFiles.length">
                <i class="fas fa-paper-plane"></i> Send
              </button>
            </div>
            <div v-if="selectedFiles.length > 0" class="selected-files">
              <div v-for="(file, index) in selectedFiles" :key="index" class="selected-file">
                <i :class="getAttachmentIcon(file.type)"></i>
                <span class="file-name">{{ file.name }}</span>
                <span class="file-size">{{ formatFileSize(file.size) }}</span>
                <button class="remove-file" @click="removeSelectedFile(index)">
                  <i class="fas fa-times"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Shared Notes Section -->
      <div class="notes-section">
        <div class="section-header">
          <h2>Shared Notes</h2>
          <div class="notes-actions">
            <button class="btn secondary" @click="showNotesModal = true">
              <i class="fas fa-plus"></i> Add Note
            </button>
            <button class="btn icon-only" @click="refreshNotes" title="Refresh Notes">
              <i class="fas fa-sync-alt"></i>
            </button>
          </div>
        </div>
        <div class="notes-list">
          <div v-for="(note, index) in sharedNotes" :key="index" class="note-item">
            <div class="note-header">
              <div class="note-author">
                <div class="author-avatar" :style="{ backgroundColor: note.author.color }">
                  {{ getInitials(note.author.name) }}
                </div>
                <span>{{ note.author.name }}</span>
              </div>
              <div class="note-timestamp">{{ formatDate(note.timestamp) }}</div>
            </div>
            <div class="note-content" v-html="formatNoteContent(note.content)"></div>
            <div class="note-actions">
              <button class="icon-btn" @click="editNote(note)" title="Edit Note">
                <i class="fas fa-edit"></i>
              </button>
              <button class="icon-btn" @click="deleteNote(note)" title="Delete Note">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
          <div v-if="sharedNotes.length === 0" class="no-notes">
            <i class="fas fa-sticky-note"></i>
            <p>No shared notes yet</p>
            <button class="btn primary" @click="showNotesModal = true">Add First Note</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Invite Collaborator Modal -->
    <div class="modal" v-if="showInviteModal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>Invite Team Members</h2>
          <button class="close-btn" @click="showInviteModal = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="search-container">
            <input 
              type="text" 
              v-model="searchTerm" 
              placeholder="Search by name or email"
              @input="searchTeamMembers"
            >
            <i class="fas fa-search search-icon"></i>
          </div>
          <div class="team-members-list">
            <div v-for="(member, index) in filteredTeamMembers" :key="index" class="team-member-item">
              <div class="member-info">
                <div class="member-avatar" :style="{ backgroundColor: member.color }">
                  {{ getInitials(member.name) }}
                </div>
                <div class="member-details">
                  <div class="member-name">{{ member.name }}</div>
                  <div class="member-role">{{ member.role }}</div>
                </div>
              </div>
              <div class="member-selection">
                <input 
                  type="checkbox" 
                  :id="'member-' + index" 
                  v-model="member.selected"
                >
                <label :for="'member-' + index"></label>
              </div>
            </div>
            <div v-if="filteredTeamMembers.length === 0" class="no-results">
              <i class="fas fa-user-slash"></i>
              <p>No team members found</p>
            </div>
          </div>
          <div class="invite-options">
            <div class="permission-level">
              <label>Permission Level:</label>
              <select v-model="invitePermission">
                <option value="view">View Only</option>
                <option value="comment">Comment</option>
                <option value="edit">Edit</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div class="notification-option">
              <input type="checkbox" id="send-notification" v-model="sendNotification">
              <label for="send-notification">Send email notification</label>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn secondary" @click="showInviteModal = false">Cancel</button>
          <button class="btn primary" @click="inviteCollaborators" :disabled="!hasSelectedMembers">
            <i class="fas fa-user-plus"></i> Invite Selected
          </button>
        </div>
      </div>
    </div>

    <!-- Add Note Modal -->
    <div class="modal" v-if="showNotesModal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>{{ editingNote ? 'Edit Note' : 'Add New Note' }}</h2>
          <button class="close-btn" @click="cancelNoteEdit">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="note-editor">
            <div class="formatting-toolbar">
              <button @click="formatNoteText('bold')" title="Bold">
                <i class="fas fa-bold"></i>
              </button>
              <button @click="formatNoteText('italic')" title="Italic">
                <i class="fas fa-italic"></i>
              </button>
              <button @click="formatNoteText('heading')" title="Heading">
                <i class="fas fa-heading"></i>
              </button>
              <button @click="formatNoteText('list')" title="List">
                <i class="fas fa-list"></i>
              </button>
              <button @click="formatNoteText('code')" title="Code">
                <i class="fas fa-code"></i>
              </button>
              <button @click="formatNoteText('link')" title="Link">
                <i class="fas fa-link"></i>
              </button>
            </div>
            <textarea 
              v-model="noteContent" 
              placeholder="Enter your note here..."
              rows="6"
              ref="noteInput"
            ></textarea>
          </div>
          <div class="note-visibility">
            <label>Visibility:</label>
            <select v-model="noteVisibility">
              <option value="all">All Collaborators</option>
              <option value="team">Team Members Only</option>
              <option value="support">Support Staff Only</option>
              <option value="private">Private (Only Me)</option>
            </select>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn secondary" @click="cancelNoteEdit">Cancel</button>
          <button class="btn primary" @click="saveNote" :disabled="!noteContent.trim()">
            <i class="fas fa-save"></i> {{ editingNote ? 'Update Note' : 'Save Note' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Share Ticket Modal -->
    <div class="modal" v-if="showShareModal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>Share Ticket #{{ ticketId }}</h2>
          <button class="close-btn" @click="showShareModal = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="share-options">
            <div class="share-option">
              <input type="radio" id="share-link" value="link" v-model="shareMethod">
              <label for="share-link">Generate Shareable Link</label>
            </div>
            <div class="share-option">
              <input type="radio" id="share-email" value="email" v-model="shareMethod">
              <label for="share-email">Share via Email</label>
            </div>
            <div class="share-option">
              <input type="radio" id="share-export" value="export" v-model="shareMethod">
              <label for="share-export">Export as PDF</label>
            </div>
          </div>

          <div v-if="shareMethod === 'link'" class="share-link-section">
            <div class="link-options">
              <div class="expiration-option">
                <label>Link Expiration:</label>
                <select v-model="linkExpiration">
                  <option value="1">1 day</option>
                  <option value="7">7 days</option>
                  <option value="30">30 days</option>
                  <option value="0">Never</option>
                </select>
              </div>
              <div class="permission-option">
                <label>Access Level:</label>
                <select v-model="linkPermission">
                  <option value="view">View Only</option>
                  <option value="comment">Comment</option>
                  <option value="edit">Edit</option>
                </select>
              </div>
            </div>
            <div class="generated-link" v-if="generatedLink">
              <input type="text" readonly :value="generatedLink">
              <button class="copy-btn" @click="copyToClipboard(generatedLink)">
                <i class="fas fa-copy"></i>
              </button>
            </div>
            <button class="btn primary" @click="generateShareableLink" v-if="!generatedLink">
              <i class="fas fa-link"></i> Generate Link
            </button>
          </div>

          <div v-if="shareMethod === 'email'" class="share-email-section">
            <div class="email-input">
              <label>Recipient Email(s):</label>
              <input 
                type="text" 
                v-model="emailRecipients" 
                placeholder="Enter email addresses separated by commas"
              >
            </div>
            <div class="email-subject">
              <label>Subject:</label>
              <input 
                type="text" 
                v-model="emailSubject" 
                placeholder="Email subject"
              >
            </div>
            <div class="email-message">
              <label>Message:</label>
              <textarea 
                v-model="emailMessage" 
                placeholder="Enter your message"
                rows="4"
              ></textarea>
            </div>
          </div>

          <div v-if="shareMethod === 'export'" class="share-export-section">
            <div class="export-options">
              <div class="include-option">
                <label>Include:</label>
                <div class="checkbox-group">
                  <div class="checkbox-item">
                    <input type="checkbox" id="include-details" v-model="exportOptions.includeDetails">
                    <label for="include-details">Ticket Details</label>
                  </div>
                  <div class="checkbox-item">
                    <input type="checkbox" id="include-history" v-model="exportOptions.includeHistory">
                    <label for="include-history">Ticket History</label>
                  </div>
                  <div class="checkbox-item">
                    <input type="checkbox" id="include-notes" v-model="exportOptions.includeNotes">
                    <label for="include-notes">Shared Notes</label>
                  </div>
                  <div class="checkbox-item">
                    <input type="checkbox" id="include-attachments" v-model="exportOptions.includeAttachments">
                    <label for="include-attachments">Attachments</label>
                  </div>
                </div>
              </div>
              <div class="format-option">
                <label>Format:</label>
                <select v-model="exportFormat">
                  <option value="pdf">PDF Document</option>
                  <option value="html">HTML Document</option>
                  <option value="json">JSON Data</option>
                </select>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn secondary" @click="showShareModal = false">Cancel</button>
          <button 
            class="btn primary" 
            @click="shareTicket" 
            :disabled="!canShareTicket"
          >
            <i :class="shareButtonIcon"></i> {{ shareButtonText }}
          </button>
        </div>
      </div>
    </div>

    <!-- Collaboration History Modal -->
    <div class="modal" v-if="showHistoryModal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>Collaboration History</h2>
          <button class="close-btn" @click="showHistoryModal = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="history-filters">
            <div class="filter-group">
              <label>Filter by Type:</label>
              <select v-model="historyFilter.type">
                <option value="all">All Activities</option>
                <option value="message">Messages</option>
                <option value="note">Notes</option>
                <option value="invite">Invitations</option>
                <option value="file">File Uploads</option>
              </select>
            </div>
            <div class="filter-group">
              <label>Filter by User:</label>
              <select v-model="historyFilter.user">
                <option value="all">All Users</option>
                <option v-for="(user, index) in allUsers" :key="index" :value="user.id">
                  {{ user.name }}
                </option>
              </select>
            </div>
            <div class="date-range">
              <label>Date Range:</label>
              <div class="date-inputs">
                <input type="date" v-model="historyFilter.startDate">
                <span>to</span>
                <input type="date" v-model="historyFilter.endDate">
              </div>
            </div>
          </div>
          <div class="history-timeline">
            <div v-for="(event, index) in filteredHistory" :key="index" class="history-event">
              <div class="event-icon" :class="event.type">
                <i :class="getEventIcon(event.type)"></i>
              </div>
              <div class="event-content">
                <div class="event-header">
                  <span class="event-user">{{ event.user.name }}</span>
                  <span class="event-time">{{ formatDate(event.timestamp) }}</span>
                </div>
                <div class="event-description" v-html="formatEventDescription(event)"></div>
              </div>
            </div>
            <div v-if="filteredHistory.length === 0" class="no-history">
              <i class="fas fa-history"></i>
              <p>No history events match your filters</p>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn secondary" @click="resetHistoryFilters">Reset Filters</button>
          <button class="btn primary" @click="exportHistory">
            <i class="fas fa-download"></i> Export History
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted, nextTick } from 'vue';

export default {
  name: 'TicketCollaboration',
  setup() {
    // State variables
    const ticketId = ref('TK-2023-10-15');
    const ticketStatus = ref('In Progress');
    const ticketPriority = ref('High');
    const currentUser = reactive({
      id: 'user-1',
      name: 'John Doe',
      role: 'Support Agent',
      color: '#4a6cf7'
    });

    // Collaborators
    const activeCollaborators = ref([
      {
        id: 'user-2',
        name: 'Jane Smith',
        role: 'Senior Support',
        status: 'online',
        color: '#6c5ce7'
      },
      {
        id: 'user-3',
        name: 'Mike Johnson',
        role: 'Technical Lead',
        status: 'away',
        color: '#00b894'
      },
      {
        id: 'user-4',
        name: 'Sarah Williams',
        role: 'Product Manager',
        status: 'offline',
        color: '#e17055'
      }
    ]);

    // Chat messages
    const chatMessages = ref([
      {
        id: 'msg-1',
        sender: {
          id: 'user-2',
          name: 'Jane Smith',
          color: '#6c5ce7'
        },
        content: 'I reviewed the customer account and found some inconsistencies with their subscription plan.',
        timestamp: new Date(Date.now() - 3600000 * 2),
        attachments: []
      },
      {
        id: 'msg-2',
        sender: {
          id: 'user-3',
          name: 'Mike Johnson',
          color: '#00b894'
        },
        content: 'Let me check the backend logs. There might be an issue with the payment processing service.',
        timestamp: new Date(Date.now() - 3600000),
        attachments: [
          {
            id: 'file-1',
            name: 'payment_logs.txt',
            type: 'text/plain',
            size: 45678,
            url: '#'
          }
        ]
      },
      {
        id: 'msg-3',
        sender: {
          id: 'user-1',
          name: 'John Doe',
          color: '#4a6cf7'
        },
        content: 'I\'ve contacted the customer and they confirmed they\'re seeing error messages during checkout. **This is urgent** as it\'s affecting their business operations.',
        timestamp: new Date(Date.now() - 1800000),
        attachments: [
          {
            id: 'file-2',
            name: 'screenshot.png',
            type: 'image/png',
            size: 1245678,
            url: '#'
          }
        ]
      }
    ]);

    // Shared notes
    const sharedNotes = ref([
      {
        id: 'note-1',
        author: {
          id: 'user-1',
          name: 'John Doe',
          color: '#4a6cf7'
        },
        content: '## Customer Account Investigation\n\nCustomer reported issues with their subscription plan. Initial investigation shows possible payment processing errors.',
        timestamp: new Date(Date.now() - 86400000),
        visibility: 'all'
      },
      {
        id: 'note-2',
        author: {
          id: 'user-3',
          name: 'Mike Johnson',
          color: '#00b894'
        },
        content: 'Found the root cause: API rate limiting on the payment gateway. Need to implement retry logic with exponential backoff.',
        timestamp: new Date(Date.now() - 43200000),
        visibility: 'team'
      }
    ]);

    // Team members for invitation
    const allTeamMembers = ref([
      {
        id: 'user-5',
        name: 'Alex Turner',
        role: 'Backend Developer',
        color: '#fd79a8',
        selected: false
      },
      {
        id: 'user-6',
        name: 'Emily Chen',
        role: 'QA Engineer',
        color: '#fdcb6e',
        selected: false
      },
      {
        id: 'user-7',
        name: 'Robert Wilson',
        role: 'DevOps Engineer',
        color: '#00cec9',
        selected: false
      },
      {
        id: 'user-8',
        name: 'Lisa Anderson',
        role: 'Customer Success',
        color: '#a29bfe',
        selected: false
      }
    ]);

    // Collaboration history
    const collaborationHistory = ref([
      {
        id: 'event-1',
        type: 'invite',
        user: {
          id: 'user-1',
          name: 'John Doe'
        },
        details: {
          invitedUser: 'Mike Johnson',
          permission: 'edit'
        },
        timestamp: new Date(Date.now() - 172800000)
      },
      {
        id: 'event-2',
        type: 'message',
        user: {
          id: 'user-2',
          name: 'Jane Smith'
        },
        details: {
          messageCount: 5
        },
        timestamp: new Date(Date.now() - 86400000)
      },
      {
        id: 'event-3',
        type: 'note',
        user: {
          id: 'user-1',
          name: 'John Doe'
        },
        details: {
          noteId: 'note-1',
          action: 'created'
        },
        timestamp: new Date(Date.now() - 86400000)
      },
      {
        id: 'event-4',
        type: 'file',
        user: {
          id: 'user-3',
          name: 'Mike Johnson'
        },
        details: {
          fileName: 'payment_logs.txt',
          fileSize: 45678
        },
        timestamp: new Date(Date.now() - 3600000)
      }
    ]);

    // UI state
    const showInviteModal = ref(false);
    const showNotesModal = ref(false);
    const showShareModal = ref(false);
    const showHistoryModal = ref(false);
    const showEmojiPicker = ref(false);
    const newMessage = ref('');
    const searchTerm = ref('');
    const invitePermission = ref('comment');
    const sendNotification = ref(true);
    const noteContent = ref('');
    const noteVisibility = ref('all');
    const editingNote = ref(null);
    const shareMethod = ref('link');
    const linkExpiration = ref('7');
    const linkPermission = ref('view');
    const generatedLink = ref('');
    const emailRecipients = ref('');
    const emailSubject = ref(`Shared Ticket: #${ticketId.value}`);
    const emailMessage = ref('');
    const exportFormat = ref('pdf');
    const exportOptions = reactive({
      includeDetails: true,
      includeHistory: true,
      includeNotes: true,
      includeAttachments: false
    });
    const historyFilter = reactive({
      type: 'all',
      user: 'all',
      startDate: '',
      endDate: ''
    });
    const selectedFiles = ref([]);
    const chatMessages = ref(null);
    const messageInput = ref(null);
    const noteInput = ref(null);
    const fileInput = ref(null);

    // Common emojis for the picker
    const commonEmojis = ['😊', '👍', '👎', '❤️', '🎉', '🔥', '⚠️', '❓', '💡', '👀'];

    // Computed properties
    const filteredTeamMembers = computed(() => {
      if (!searchTerm.value) return allTeamMembers.value;
      const term = searchTerm.value.toLowerCase();
      return allTeamMembers.value.filter(member => 
        member.name.toLowerCase().includes(term) || 
        member.role.toLowerCase().includes(term)
      );
    });

    const hasSelectedMembers = computed(() => {
      return allTeamMembers.value.some(member => member.selected);
    });

    const canShareTicket = computed(() => {
      if (shareMethod.value === 'link') return true;
      if (shareMethod.value === 'email') return emailRecipients.value.trim() !== '';
      if (shareMethod.value === 'export') return Object.values(exportOptions).some(val => val === true);
      return false;
    });

    const shareButtonText = computed(() => {
      switch (shareMethod.value) {
        case 'link': return generatedLink.value ? 'Copy Link' : 'Generate Link';
        case 'email': return 'Send Email';
        case 'export': return `Export as ${exportFormat.value.toUpperCase()}`;
        default: return 'Share';
      }
    });

    const shareButtonIcon = computed(() => {
      switch (shareMethod.value) {
        case 'link': return generatedLink.value ? 'fas fa-copy' : 'fas fa-link';
        case 'email': return 'fas fa-envelope';
        case 'export': return 'fas fa-file-export';
        default: return 'fas fa-share-alt';
      }
    });

    const filteredHistory = computed(() => {
      let filtered = [...collaborationHistory.value];
      
      // Filter by type
      if (historyFilter.type !== 'all') {
        filtered = filtered.filter(event => event.type === historyFilter.type);
      }
      
      // Filter by user
      if (historyFilter.user !== 'all') {
        filtered = filtered.filter(event => event.user.id === historyFilter.user);
      }
      
      // Filter by date range
      if (historyFilter.startDate) {
        const startDate = new Date(historyFilter.startDate);
        filtered = filtered.filter(event => new Date(event.timestamp) >= startDate);
      }
      
      if (historyFilter.endDate) {
        const endDate = new Date(historyFilter.endDate);
        endDate.setHours(23, 59, 59, 999); // End of day
        filtered = filtered.filter(event => new Date(event.timestamp) <= endDate);
      }
      
      // Sort by timestamp (newest first)
      return filtered.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    });

    const allUsers = computed(() => {
      const users = new Map();
      
      // Add current user
      users.set(currentUser.id, { id: currentUser.id, name: currentUser.name });
      
      // Add active collaborators
      activeCollaborators.value.forEach(collab => {
        users.set(collab.id, { id: collab.id, name: collab.name });
      });
      
      // Add users from history
      collaborationHistory.value.forEach(event => {
        users.set(event.user.id, { id: event.user.id, name: event.user.name });
      });
      
      return Array.from(users.values());
    });

    // Methods
    const getInitials = (name) => {
      return name
        .split(' ')
        .map(part => part.charAt(0))
        .join('')
        .toUpperCase();
    };

    const formatTime = (timestamp) => {
      const date = new Date(timestamp);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const formatDate = (timestamp) => {
      const date = new Date(timestamp);
      return date.toLocaleDateString([], { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    };

    const formatFileSize = (bytes) => {
      if (bytes < 1024) return bytes + ' B';
      if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
      return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    const getAttachmentIcon = (type) => {
      if (type.startsWith('image/')) return 'fas fa-file-image';
      if (type.startsWith('text/')) return 'fas fa-file-alt';
      if (type.startsWith('application/pdf')) return 'fas fa-file-pdf';
      if (type.includes('spreadsheet') || type.includes('excel')) return 'fas fa-file-excel';
      if (type.includes('document') || type.includes('word')) return 'fas fa-file-word';
      if (type.includes('presentation') || type.includes('powerpoint')) return 'fas fa-file-powerpoint';
      if (type.includes('zip') || type.includes('compressed')) return 'fas fa-file-archive';
      return 'fas fa-file';
    };

    const getEventIcon = (type) => {
      switch (type) {
        case 'invite': return 'fas fa-user-plus';
        case 'message': return 'fas fa-comment';
        case 'note': return 'fas fa-sticky-note';
        case 'file': return 'fas fa-file-upload';
        default: return 'fas fa-history';
      }
    };

    const formatMessageContent = (content) => {
      // Simple markdown-like formatting
      let formatted = content
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Bold
        .replace(/\*(.*?)\*/g, '<em>$1</em>') // Italic
        .replace(/`(.*?)`/g, '<code>$1</code>') // Code
        .replace(/\n/g, '<br>'); // Line breaks
      
      // URL detection
      const urlRegex = /(https?:\/\/[^\s]+)/g;
      formatted = formatted.replace(urlRegex, '<a href="$1" target="_blank">$1</a>');
      
      return formatted;
    };

    const formatNoteContent = (content) => {
      // Simple markdown formatting
      let formatted = content
        .replace(/#{3}\s(.*?)\n/g, '<h3>$1</h3>') // H3
        .replace(/#{2}\s(.*?)\n/g, '<h2>$1</h2>') // H2
        .replace(/#{1}\s(.*?)\n/g, '<h1>$1</h1>') // H1
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Bold
        .replace(/\*(.*?)\*/g, '<em>$1</em>') // Italic
        .replace(/`(.*?)`/g, '<code>$1</code>') // Code
        .replace(/\n/g, '<br>'); // Line breaks
      
      // URL detection
      const urlRegex = /(https?:\/\/[^\s]+)/g;
      formatted = formatted.replace(urlRegex, '<a href="$1" target="_blank">$1</a>');
      
      return formatted;
    };

    const formatEventDescription = (event) => {
      switch (event.type) {
        case 'invite':
          return `Invited <strong>${event.details.invitedUser}</strong> with <em>${event.details.permission}</em> permissions`;
        case 'message':
          return `Sent ${event.details.messageCount} message${event.details.messageCount > 1 ? 's' : ''} in the collaboration chat`;
        case 'note':
          return `${event.details.action === 'created' ? 'Created' : 'Updated'} a shared note`;
        case 'file':
          return `Uploaded file <strong>${event.details.fileName}</strong> (${formatFileSize(event.details.fileSize)})`;
        default:
          return 'Performed an action on this ticket';
      }
    };

    const sendMessage = () => {
      if (!newMessage.value.trim() && selectedFiles.value.length === 0) return;
      
      const message = {
        id: `msg-${Date.now()}`,
        sender: {
          id: currentUser.id,
          name: currentUser.name,
          color: currentUser.color
        },
        content: newMessage.value.trim(),
        timestamp: new Date(),
        attachments: [...selectedFiles.value]
      };
      
      chatMessages.value.push(message);
      newMessage.value = '';
      selectedFiles.value = [];
      showEmojiPicker.value = false;
      
      // Scroll to bottom of chat
      nextTick(() => {
        if (chatMessagesRef.value) {
          chatMessagesRef.value.scrollTop = chatMessagesRef.value.scrollHeight;
        }
      });
    };

    const formatText = (type) => {
      const input = messageInput.value;
      if (!input) return;
      
      const start = input.selectionStart;
      const end = input.selectionEnd;
      const selectedText = newMessage.value.substring(start, end);
      
      let formattedText = '';
      let cursorPosition = 0;
      
      switch (type) {
        case 'bold':
          formattedText = `**${selectedText}**`;
          cursorPosition = start + formattedText.length;
          break;
        case 'italic':
          formattedText = `*${selectedText}*`;
          cursorPosition = start + formattedText.length;
          break;
        case 'code':
          formattedText = `\`${selectedText}\``;
          cursorPosition = start + formattedText.length;
          break;
        case 'link':
          // Simple link prompt
          const url = prompt('Enter URL:', 'https://');
          if (url) {
            formattedText = selectedText ? `[${selectedText}](${url})` : url;
            cursorPosition = start + formattedText.length;
          } else {
            return;
          }
          break;
      }
      
      newMessage.value = newMessage.value.substring(0, start) + formattedText + newMessage.value.substring(end);
      
      // Set cursor position after formatting
      nextTick(() => {
        input.focus();
        input.selectionStart = cursorPosition;
        input.selectionEnd = cursorPosition;
      });
    };

    const formatNoteText = (type) => {
      const input = noteInput.value;
      if (!input) return;
      
      const start = input.selectionStart;
      const end = input.selectionEnd;
      const selectedText = noteContent.value.substring(start, end);
      
      let formattedText = '';
      let cursorPosition = 0;
      
      switch (type) {
        case 'bold':
          formattedText = `**${selectedText}**`;
          cursorPosition = start + formattedText.length;
          break;
        case 'italic':
          formattedText = `*${selectedText}*`;
          cursorPosition = start + formattedText.length;
          break;
        case 'heading':
          formattedText = `## ${selectedText}`;
          cursorPosition = start + formattedText.length;
          break;
        case 'list':
          formattedText = selectedText
            .split('\n')
            .map(line => `- ${line}`)
            .join('\n');
          cursorPosition = start + formattedText.length;
          break;
        case 'code':
          formattedText = `\`${selectedText}\``;
          cursorPosition = start + formattedText.length;
          break;
        case 'link':
          // Simple link prompt
          const url = prompt('Enter URL:', 'https://');
          if (url) {
            formattedText = selectedText ? `[${selectedText}](${url})` : url;
            cursorPosition = start + formattedText.length;
          } else {
            return;
          }
          break;
      }
      
      noteContent.value = noteContent.value.substring(0, start) + formattedText + noteContent.value.substring(end);
      
      // Set cursor position after formatting
      nextTick(() => {
        input.focus();
        input.selectionStart = cursorPosition;
        input.selectionEnd = cursorPosition;
      });
    };

    const insertEmoji = (emoji) => {
      const input = messageInput.value;
      if (!input) return;
      
      const start = input.selectionStart;
      newMessage.value = newMessage.value.substring(0, start) + emoji + newMessage.value.substring(start);
      
      // Set cursor position after emoji
      nextTick(() => {
        input.focus();
        const newPosition = start + emoji.length;
        input.selectionStart = newPosition;
        input.selectionEnd = newPosition;
      });
      
      showEmojiPicker.value = false;
    };

    const triggerFileInput = () => {
      if (fileInput.value) {
        fileInput.value.click();
      }
    };

    const handleFileUpload = (event) => {
      const files = event.target.files;
      if (!files || files.length === 0) return;
      
      // Convert FileList to array and add to selectedFiles
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        selectedFiles.value.push({
          id: `upload-${Date.now()}-${i}`,
          name: file.name,
          type: file.type,
          size: file.size,
          file: file // Keep reference to the actual file
        });
      }
      
      // Reset file input
      if (fileInput.value) {
        fileInput.value.value = '';
      }
    };

    const removeSelectedFile = (index) => {
      selectedFiles.value.splice(index, 1);
    };

    const downloadAttachment = (attachment) => {
      // In a real app, this would download the file
      alert(`Downloading ${attachment.name}...`);
    };

    const searchTeamMembers = () => {
      // This is handled by the computed property filteredTeamMembers
    };

    const inviteCollaborators = () => {
      const selectedMembers = allTeamMembers.value.filter(member => member.selected);
      
      // In a real app, this would send invitations
      alert(`Invited ${selectedMembers.length} team members with ${invitePermission.value} permissions`);
      
      // Add to active collaborators (for demo purposes)
      selectedMembers.forEach(member => {
        activeCollaborators.value.push({
          id: member.id,
          name: member.name,
          role: member.role,
          status: 'online',
          color: member.color
        });
      });
      
      // Reset selection
      allTeamMembers.value.forEach(member => {
        member.selected = false;
      });
      
      showInviteModal.value = false;
    };

    const startDirectChat = (collaborator) => {
      // In a real app, this would open a direct chat
      alert(`Starting direct chat with ${collaborator.name}`);
    };

    const viewProfile = (collaborator) => {
      // In a real app, this would show the user profile
      alert(`Viewing profile of ${collaborator.name}`);
    };

    const saveNote = () => {
      if (!noteContent.value.trim()) return;
      
      if (editingNote.value) {
        // Update existing note
        const noteIndex = sharedNotes.value.findIndex(note => note.id === editingNote.value.id);
        if (noteIndex !== -1) {
          sharedNotes.value[noteIndex].content = noteContent.value;
          sharedNotes.value[noteIndex].visibility = noteVisibility.value;
          sharedNotes.value[noteIndex].timestamp = new Date(); // Update timestamp
        }
      } else {
        // Create new note
        const newNote = {
          id: `note-${Date.now()}`,
          author: {
            id: currentUser.id,
            name: currentUser.name,
            color: currentUser.color
          },
          content: noteContent.value,
          timestamp: new Date(),
          visibility: noteVisibility.value
        };
        
        sharedNotes.value.unshift(newNote); // Add to beginning
      }
      
      // Reset form
      noteContent.value = '';
      noteVisibility.value = 'all';
      editingNote.value = null;
      showNotesModal.value = false;
    };

    const editNote = (note) => {
      editingNote.value = note;
      noteContent.value = note.content;
      noteVisibility.value = note.visibility;
      showNotesModal.value = true;
    };

    const deleteNote = (note) => {
      if (confirm(`Are you sure you want to delete this note?`)) {
        const noteIndex = sharedNotes.value.findIndex(n => n.id === note.id);
        if (noteIndex !== -1) {
          sharedNotes.value.splice(noteIndex, 1);
        }
      }
    };

    const cancelNoteEdit = () => {
      noteContent.value = '';
      noteVisibility.value = 'all';
      editingNote.value = null;
      showNotesModal.value = false;
    };

    const refreshNotes = () => {
      // In a real app, this would refresh notes from the server
      alert('Refreshing notes...');
    };

    const generateShareableLink = () => {
      // In a real app, this would generate a real link
      const baseUrl = 'https://adsellers.example.com/ticket/';
      const params = `?access=${linkPermission.value}&expires=${linkExpiration.value}`;
      generatedLink.value = `${baseUrl}${ticketId.value}${params}`;
    };

    const copyToClipboard = (text) => {
      navigator.clipboard.writeText(text)
        .then(() => {
          alert('Link copied to clipboard!');
        })
        .catch(err => {
          console.error('Failed to copy: ', err);
        });
    };

    const shareTicket = () => {
      switch (shareMethod.value) {
        case 'link':
          if (generatedLink.value) {
            copyToClipboard(generatedLink.value);
          } else {
            generateShareableLink();
          }
          break;
        case 'email':
          // In a real app, this would send an email
          alert(`Email sent to ${emailRecipients.value}`);
          showShareModal.value = false;
          break;
        case 'export':
          // In a real app, this would generate and download the export
          alert(`Exporting ticket as ${exportFormat.value.toUpperCase()}...`);
          showShareModal.value = false;
          break;
      }
    };

    const resetHistoryFilters = () => {
      historyFilter.type = 'all';
      historyFilter.user = 'all';
      historyFilter.startDate = '';
      historyFilter.endDate = '';
    };

    const exportHistory = () => {
      // In a real app, this would export the history
      alert(`Exporting ${filteredHistory.value.length} history events...`);
    };

    onMounted(() => {
      // Scroll to bottom of chat on initial load
      nextTick(() => {
        if (chatMessagesRef.value) {
          chatMessagesRef.value.scrollTop = chatMessagesRef.value.scrollHeight;
        }
      });
    });

    return {
      // State
      ticketId,
      ticketStatus,
      ticketPriority,
      currentUser,
      activeCollaborators,
      chatMessages,
      sharedNotes,
      allTeamMembers,
      collaborationHistory,
      
      // UI state
      showInviteModal,
      showNotesModal,
      showShareModal,
      showHistoryModal,
      showEmojiPicker,
      newMessage,
      searchTerm,
      invitePermission,
      sendNotification,
      noteContent,
      noteVisibility,
      editingNote,
      shareMethod,
      linkExpiration,
      linkPermission,
      generatedLink,
      emailRecipients,
      emailSubject,
      emailMessage,
      exportFormat,
      exportOptions,
      historyFilter,
      selectedFiles,
      commonEmojis,
      
      // Computed
      filteredTeamMembers,
      hasSelectedMembers,
      canShareTicket,
      shareButtonText,
      shareButtonIcon,
      filteredHistory,
      allUsers,
      
      // Methods
      getInitials,
      formatTime,
      formatDate,
      formatFileSize,
      getAttachmentIcon,
      getEventIcon,
      formatMessageContent,
      formatNoteContent,
      formatEventDescription,
      sendMessage,
      formatText,
      formatNoteText,
      insertEmoji,
      triggerFileInput,
      handleFileUpload,
      removeSelectedFile,
      downloadAttachment,
      searchTeamMembers,
      inviteCollaborators,
      startDirectChat,
      viewProfile,
      saveNote,
      editNote,
      deleteNote,
      cancelNoteEdit,
      refreshNotes,
      generateShareableLink,
      copyToClipboard,
      shareTicket,
      resetHistoryFilters,
      exportHistory,
      
      // Refs
      chatMessagesRef: ref(null),
      messageInput,
      noteInput,
      fileInput
    };
  }
};
</script>

<style scoped>
/* General Layout */
.ticket-collaboration {
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: #f8f9fa;
  color: #333;
  font-family: 'Inter', sans-serif;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem 2rem;
  background-color: #fff;
  border-bottom: 1px solid #e9ecef;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.page-header h1 {
  margin: 0;
  font-size: 1.75rem;
  font-weight: 600;
  color: #2d3748;
}

.ticket-info {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.ticket-id {
  font-weight: 600;
  color: #4a5568;
}

.ticket-status,
.ticket-priority {
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.875rem;
  font-weight: 500;
}

.ticket-status.open,
.ticket-status.in-progress {
  background-color: #ebf8ff;
  color: #3182ce;
}

.ticket-status.closed {
  background-color: #e6fffa;
  color: #38b2ac;
}

.ticket-priority.high {
  background-color: #fff5f5;
  color: #e53e3e;
}

.ticket-priority.medium {
  background-color: #fffaf0;
  color: #dd6b20;
}

.ticket-priority.low {
  background-color: #f0fff4;
  color: #38a169;
}

.action-buttons {
  display: flex;
  gap: 0.75rem;
}

.collaboration-container {
  display: grid;
  grid-template-columns: 300px 1fr 350px;
  gap: 1.5rem;
  padding: 1.5rem;
  height: calc(100vh - 100px);
  overflow: hidden;
}

/* Collaborators Section */
.collaborators-section {
  background-color: #fff;
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

.collaborators-section h2 {
  margin: 0 0 1rem 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #2d3748;
}

.collaborators-list {
  overflow-y: auto;
  flex-grow: 1;
}

.collaborator-item {
  display: flex;
  align-items: center;
  padding: 0.75rem;
  border-radius: 0.375rem;
  margin-bottom: 0.5rem;
  transition: background-color 0.2s;
}

.collaborator-item:hover {
  background-color: #f7fafc;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  color: white;
  position: relative;
  margin-right: 0.75rem;
}

.status-indicator {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: 2px solid white;
}

.status-indicator.online {
  background-color: #48bb78;
}

.status-indicator.away {
  background-color: #ecc94b;
}

.status-indicator.offline {
  background-color: #a0aec0;
}

.collaborator-info {
  flex-grow: 1;
}

.collaborator-name {
  font-weight: 500;
  color: #2d3748;
}

.collaborator-role {
  font-size: 0.875rem;
  color: #718096;
}

.collaborator-actions {
  display: flex;
  gap: 0.5rem;
}

.no-collaborators {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem 1rem;
  text-align: center;
  color: #a0aec0;
}

.no-collaborators i {
  font-size: 2.5rem;
  margin-bottom: 1rem;
}

/* Chat Section */
.chat-section {
  background-color: #fff;
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

.chat-section h2 {
  margin: 0 0 1rem 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #2d3748;
}

.chat-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

.chat-messages {
  flex-grow: 1;
  overflow-y: auto;
  padding: 0.5rem;
  margin-bottom: 1rem;
}

.message {
  display: flex;
  margin-bottom: 1.25rem;
  max-width: 85%;
}

.message.own-message {
  margin-left: auto;
  flex-direction: row-reverse;
}

.message-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  color: white;
  margin-right: 0.75rem;
}

.own-message .message-avatar {
  margin-right: 0;
  margin-left: 0.75rem;
}

.message-content {
  background-color: #f7fafc;
  border-radius: 0.5rem;
  padding: 0.75rem 1rem;
  position: relative;
}

.own-message .message-content {
  background-color: #ebf8ff;
}

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.25rem;
}

.sender-name {
  font-weight: 500;
  color: #4a5568;
  font-size: 0.875rem;
}

.message-time {
  font-size: 0.75rem;
  color: #a0aec0;
}

.message-body {
  color: #4a5568;
  line-height: 1.5;
  word-break: break-word;
}

.message-body a {
  color: #4299e1;
  text-decoration: none;
}

.message-body a:hover {
  text-decoration: underline;
}

.message-body code {
  background-color: #edf2f7;
  padding: 0.125rem 0.25rem;
  border-radius: 0.25rem;
  font-family: monospace;
  font-size: 0.875rem;
}

.message-body strong {
  font-weight: 600;
}

.message-body em {
  font-style: italic;
}

.message-attachments {
  margin-top: 0.75rem;
}

.attachment {
  display: flex;
  align-items: center;
  background-color: #edf2f7;
  border-radius: 0.375rem;
  padding: 0.5rem 0.75rem;
  margin-top: 0.5rem;
  font-size: 0.875rem;
}

.attachment i {
  margin-right: 0.5rem;
  color: #4a5568;
}

.attachment-name {
  flex-grow: 1;
  margin-right: 0.5rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.attachment-size {
  color: #718096;
  margin-right: 0.75rem;
}

.download-btn {
  background: none;
  border: none;
  color: #4299e1;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 0.25rem;
  transition: background-color 0.2s;
}

.download-btn:hover {
  background-color: rgba(66, 153, 225, 0.1);
}

.no-messages {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  text-align: center;
  color: #a0aec0;
}

.no-messages i {
  font-size: 2.5rem;
  margin-bottom: 1rem;
}

.chat-input {
  background-color: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
  padding: 0.75rem;
}

.formatting-toolbar {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #e2e8f0;
}

.formatting-toolbar button {
  background: none;
  border: none;
  color: #4a5568;
  cursor: pointer;
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  transition: background-color 0.2s;
  position: relative;
}

.formatting-toolbar button:hover {
  background-color: #edf2f7;
}

.emoji-picker {
  position: absolute;
  top: 100%;
  left: 0;
  background-color: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
  padding: 0.5rem;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 0.5rem;
  z-index: 10;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.emoji {
  font-size: 1.25rem;
  cursor: pointer;
  text-align: center;
  padding: 0.25rem;
  border-radius: 0.25rem;
  transition: background-color 0.2s;
}

.emoji:hover {
  background-color: #edf2f7;
}

textarea {
  width: 100%;
  border: none;
  resize: none;
  padding: 0.5rem 0;
  font-family: inherit;
  font-size: 0.9375rem;
  color: #2d3748;
  outline: none;
  min-height: 60px;
}

.input-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 0.5rem;
}

.attachment-btn {
  background: none;
  border: none;
  color: #4a5568;
  cursor: pointer;
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  transition: background-color 0.2s;
}

.attachment-btn:hover {
  background-color: #edf2f7;
}

.send-btn {
  background-color: #4a6cf7;
  color: white;
  border: none;
  border-radius: 0.375rem;
  padding: 0.5rem 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.send-btn:hover {
  background-color: #3c5ae4;
}

.send-btn:disabled {
  background-color: #cbd5e0;
  cursor: not-allowed;
}

.selected-files {
  margin-top: 0.75rem;
  max-height: 150px;
  overflow-y: auto;
}

.selected-file {
  display: flex;
  align-items: center;
  background-color: #edf2f7;
  border-radius: 0.375rem;
  padding: 0.5rem 0.75rem;
  margin-top: 0.5rem;
  font-size: 0.875rem;
}

.file-name {
  flex-grow: 1;
  margin: 0 0.5rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.file-size {
  color: #718096;
  margin-right: 0.75rem;
}

.remove-file {
  background: none;
  border: none;
  color: #e53e3e;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 0.25rem;
  transition: background-color 0.2s;
}

.remove-file:hover {
  background-color: rgba(229, 62, 62, 0.1);
}

/* Notes Section */
.notes-section {
  background-color: #fff;
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.section-header h2 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #2d3748;
}

.notes-actions {
  display: flex;
  gap: 0.5rem;
}

.notes-list {
  overflow-y: auto;
  flex-grow: 1;
}

.note-item {
  background-color: #f7fafc;
  border-radius: 0.5rem;
  padding: 1rem;
  margin-bottom: 1rem;
  border-left: 3px solid #4a6cf7;
}

.note-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
}

.note-author {
  display: flex;
  align-items: center;
}

.author-avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  color: white;
  margin-right: 0.5rem;
  font-size: 0.75rem;
}

.note-timestamp {
  font-size: 0.75rem;
  color: #a0aec0;
}

.note-content {
  color: #4a5568;
  line-height: 1.5;
  margin-bottom: 0.75rem;
}

.note-content h1 {
  font-size: 1.5rem;
  font-weight: 600;
  margin: 0.75rem 0;
  color: #2d3748;
}

.note-content h2 {
  font-size: 1.25rem;
  font-weight: 600;
  margin: 0.75rem 0;
  color: #2d3748;
}

.note-content h3 {
  font-size: 1.125rem;
  font-weight: 600;
  margin: 0.75rem 0;
  color: #2d3748;
}

.note-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}

.no-notes {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem 1rem;
  text-align: center;
  color: #a0aec0;
}

.no-notes i {
  font-size: 2.5rem;
  margin-bottom: 1rem;
}

/* Modals */
.modal {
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
  border-radius: 0.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1), 0 1px 3px rgba(0, 0, 0, 0.08);
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #e2e8f0;
}

.modal-header h2 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #2d3748;
}

.close-btn {
  background: none;
  border: none;
  color: #a0aec0;
  cursor: pointer;
  font-size: 1.25rem;
  padding: 0.25rem;
  border-radius: 0.25rem;
  transition: color 0.2s, background-color 0.2s;
}

.close-btn:hover {
  color: #4a5568;
  background-color: #edf2f7;
}

.modal-body {
  padding: 1.5rem;
  overflow-y: auto;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  padding: 1.25rem 1.5rem;
  border-top: 1px solid #e2e8f0;
}

/* Invite Modal */
.search-container {
  position: relative;
  margin-bottom: 1rem;
}

.search-container input {
  width: 100%;
  padding: 0.75rem 1rem 0.75rem 2.5rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  font-size: 0.9375rem;
  color: #2d3748;
  transition: border-color 0.2s;
}

.search-container input:focus {
  outline: none;
  border-color: #4a6cf7;
  box-shadow: 0 0 0 3px rgba(74, 108, 247, 0.1);
}

.search-icon {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: #a0aec0;
}

.team-members-list {
  max-height: 300px;
  overflow-y: auto;
  margin-bottom: 1.5rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
}

.team-member-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid #e2e8f0;
}

.team-member-item:last-child {
  border-bottom: none;
}

.member-info {
  display: flex;
  align-items: center;
}

.member-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  color: white;
  margin-right: 0.75rem;
}

.member-details {
  display: flex;
  flex-direction: column;
}

.member-name {
  font-weight: 500;
  color: #2d3748;
}

.member-role {
  font-size: 0.875rem;
  color: #718096;
}

.member-selection input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.invite-options {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.permission-level,
.notification-option {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.permission-level label,
.notification-option label {
  font-weight: 500;
  color: #4a5568;
}

.permission-level select {
  padding: 0.5rem 0.75rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  font-size: 0.9375rem;
  color: #2d3748;
  background-color: #fff;
  transition: border-color 0.2s;
}

.permission-level select:focus {
  outline: none;
  border-color: #4a6cf7;
  box-shadow: 0 0 0 3px rgba(74, 108, 247, 0.1);
}

.notification-option input[type="checkbox"] {
  width: 16px;
  height: 16px;
  cursor: pointer;
}

.no-results {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem 1rem;
  text-align: center;
  color: #a0aec0;
}

.no-results i {
  font-size: 2rem;
  margin-bottom: 0.75rem;
}

/* Note Modal */
.note-editor {
  margin-bottom: 1.5rem;
}

.note-editor textarea {
  width: 100%;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  padding: 0.75rem;
  font-family: inherit;
  font-size: 0.9375rem;
  color: #2d3748;
  resize: vertical;
  transition: border-color 0.2s;
}

.note-editor textarea:focus {
  outline: none;
  border-color: #4a6cf7;
  box-shadow: 0 0 0 3px rgba(74, 108, 247, 0.1);
}

.note-visibility {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.note-visibility label {
  font-weight: 500;
  color: #4a5568;
}

.note-visibility select {
  padding: 0.5rem 0.75rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  font-size: 0.9375rem;
  color: #2d3748;
  background-color: #fff;
  transition: border-color 0.2s;
}

.note-visibility select:focus {
  outline: none;
  border-color: #4a6cf7;
  box-shadow: 0 0 0 3px rgba(74, 108, 247, 0.1);
}

/* Share Modal */
.share-options {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}

.share-option {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.share-option input[type="radio"] {
  width: 16px;
  height: 16px;
  cursor: pointer;
}

.share-option label {
  font-weight: 500;
  color: #4a5568;
  cursor: pointer;
}

.share-link-section,
.share-email-section,
.share-export-section {
  margin-top: 1.5rem;
}

.link-options,
.export-options {
  display: flex;
  gap: 1.5rem;
  margin-bottom: 1.5rem;
}

.expiration-option,
.permission-option,
.format-option {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex: 1;
}

.expiration-option label,
.permission-option label,
.format-option label {
  font-weight: 500;
  color: #4a5568;
}

.expiration-option select,
.permission-option select,
.format-option select {
  padding: 0.5rem 0.75rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  font-size: 0.9375rem;
  color: #2d3748;
  background-color: #fff;
  transition: border-color 0.2s;
}

.expiration-option select:focus,
.permission-option select:focus,
.format-option select:focus {
  outline: none;
  border-color: #4a6cf7;
  box-shadow: 0 0 0 3px rgba(74, 108, 247, 0.1);
}

.generated-link {
  display: flex;
  margin-bottom: 1rem;
}

.generated-link input {
  flex-grow: 1;
  padding: 0.75rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem 0 0 0.375rem;
  font-size: 0.9375rem;
  color: #2d3748;
  background-color: #f7fafc;
}

.copy-btn {
  background-color: #4a6cf7;
  color: white;
  border: none;
  border-radius: 0 0.375rem 0.375rem 0;
  padding: 0 0.75rem;
  cursor: pointer;
  transition: background-color 0.2s;
}

.copy-btn:hover {
  background-color: #3c5ae4;
}

.email-input,
.email-subject,
.email-message {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.email-input label,
.email-subject label,
.email-message label {
  font-weight: 500;
  color: #4a5568;
}

.email-input input,
.email-subject input,
.email-message textarea {
  padding: 0.75rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  font-size: 0.9375rem;
  color: #2d3748;
  transition: border-color 0.2s;
}

.email-input input:focus,
.email-subject input:focus,
.email-message textarea:focus {
  outline: none;
  border-color: #4a6cf7;
  box-shadow: 0 0 0 3px rgba(74, 108, 247, 0.1);
}

.email-message textarea {
  resize: vertical;
  min-height: 100px;
}

.include-option {
  margin-bottom: 1.5rem;
}

.include-option label {
  font-weight: 500;
  color: #4a5568;
  display: block;
  margin-bottom: 0.5rem;
}

.checkbox-group {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.75rem;
}

.checkbox-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.checkbox-item input[type="checkbox"] {
  width: 16px;
  height: 16px;
  cursor: pointer;
}

.checkbox-item label {
  font-weight: normal;
  cursor: pointer;
}

/* History Modal */
.history-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 1.5rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid #e2e8f0;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex: 1;
  min-width: 150px;
}

.filter-group label {
  font-weight: 500;
  color: #4a5568;
}

.filter-group select {
  padding: 0.5rem 0.75rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  font-size: 0.9375rem;
  color: #2d3748;
  background-color: #fff;
  transition: border-color 0.2s;
}

.filter-group select:focus {
  outline: none;
  border-color: #4a6cf7;
  box-shadow: 0 0 0 3px rgba(74, 108, 247, 0.1);
}

.date-range {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex: 2;
  min-width: 300px;
}

.date-range label {
  font-weight: 500;
  color: #4a5568;
}

.date-inputs {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.date-inputs input[type="date"] {
  padding: 0.5rem 0.75rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  font-size: 0.9375rem;
  color: #2d3748;
  background-color: #fff;
  transition: border-color 0.2s;
  flex: 1;
}

.date-inputs input[type="date"]:focus {
  outline: none;
  border-color: #4a6cf7;
  box-shadow: 0 0 0 3px rgba(74, 108, 247, 0.1);
}

.date-inputs span {
  color: #718096;
}

.history-timeline {
  max-height: 400px;
  overflow-y: auto;
}

.history-event {
  display: flex;
  margin-bottom: 1.25rem;
}

.event-icon {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 1rem;
  flex-shrink: 0;
}

.event-icon.invite {
  background-color: #ebf8ff;
  color: #3182ce;
}

.event-icon.message {
  background-color: #e6fffa;
  color: #38b2ac;
}

.event-icon.note {
  background-color: #faf5ff;
  color: #805ad5;
}

.event-icon.file {
  background-color: #fffaf0;
  color: #dd6b20;
}

.event-content {
  flex-grow: 1;
}

.event-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.25rem;
}

.event-user {
  font-weight: 500;
  color: #4a5568;
}

.event-time {
  font-size: 0.75rem;
  color: #a0aec0;
}

.event-description {
  color: #4a5568;
  line-height: 1.5;
}

.no-history {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem 1rem;
  text-align: center;
  color: #a0aec0;
}

.no-history i {
  font-size: 2rem;
  margin-bottom: 0.75rem;
}

/* Buttons */
.btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 0.375rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
}

.btn.primary {
  background-color: #4a6cf7;
  color: white;
}

.btn.primary:hover {
  background-color: #3c5ae4;
}

.btn.secondary {
  background-color: #edf2f7;
  color: #4a5568;
}

.btn.secondary:hover {
  background-color: #e2e8f0;
}

.btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.btn.icon-only {
  padding: 0.5rem;
}

.icon-btn {
  background: none;
  border: none;
  color: #718096;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 0.25rem;
  transition: all 0.2s;
}

.icon-btn:hover {
  background-color: #edf2f7;
  color: #4a5568;
}

/* Responsive Adjustments */
@media (max-width: 1200px) {
  .collaboration-container {
    grid-template-columns: 250px 1fr 300px;
  }
}

@media (max-width: 992px) {
  .collaboration-container {
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr auto;
    height: auto;
  }
  
  .collaborators-section,
  .chat-section,
  .notes-section {
    height: 500px;
    margin-bottom: 1.5rem;
  }
  
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .ticket-info {
    margin-bottom: 0.5rem;
  }
  
  .action-buttons {
    width: 100%;
    justify-content: flex-start;
  }
}

@media (max-width: 768px) {
  .modal-content {
    width: 95%;
    max-width: none;
  }
  
  .link-options,
  .export-options {
    flex-direction: column;
    gap: 1rem;
  }
  
  .checkbox-group {
    grid-template-columns: 1fr;
  }
  
  .history-filters {
    flex-direction: column;
  }
}

@media (max-width: 576px) {
  .page-header {
    padding: 1rem;
  }
  
  .collaboration-container {
    padding: 1rem;
  }
  
  .collaborators-section,
  .chat-section,
  .notes-section {
    padding: 1rem;
  }
  
  .modal-header,
  .modal-body,
  .modal-footer {
    padding: 1rem;
  }
  
  .btn {
    padding: 0.5rem 0.75rem;
  }
}
</style>


