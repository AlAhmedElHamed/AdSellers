<template>
  <div class="live-chat-widget" :class="{ 'widget-open': isOpen, 'widget-minimized': isMinimized }">
    <!-- Chat Button -->
    <div v-if="!isOpen" class="chat-button" @click="openChat" :style="buttonStyles">
      <i class="fas fa-comments"></i>
      <span v-if="unreadCount > 0" class="unread-badge">{{ unreadCount }}</span>
    </div>

    <!-- Chat Window -->
    <div v-if="isOpen" class="chat-window" :style="windowStyles">
      <!-- Header -->
      <div class="chat-header" :style="headerStyles">
        <div class="d-flex align-items-center">
          <div class="agent-avatar me-2" v-if="currentAgent">
            <img v-if="currentAgent.avatar" :src="currentAgent.avatar" :alt="currentAgent.name" class="rounded-circle">
            <div v-else class="avatar-placeholder">{{ currentAgent.name.charAt(0) }}</div>
          </div>
          <div class="flex-grow-1">
            <div class="agent-name">{{ currentAgent?.name || 'Support Team' }}</div>
            <div class="agent-status">
              <span class="status-indicator" :class="agentStatusClass"></span>
              {{ agentStatusText }}
            </div>
          </div>
        </div>
        <div class="chat-controls">
          <button class="btn btn-sm" @click="minimizeChat" :style="{ color: widgetSettings.theme.textColor }">
            <i class="fas fa-minus"></i>
          </button>
          <button class="btn btn-sm" @click="closeChat" :style="{ color: widgetSettings.theme.textColor }">
            <i class="fas fa-times"></i>
          </button>
        </div>
      </div>

      <!-- Messages Area -->
      <div class="chat-messages" ref="messagesContainer">
        <!-- Welcome Message -->
        <div v-if="messages.length === 0 && widgetSettings.greeting.enabled" class="welcome-message">
          <div class="message-bubble system-message">
            <p>{{ widgetSettings.greeting.message }}</p>
          </div>
        </div>

        <!-- Messages -->
        <div v-for="message in messages" :key="message.id" class="message-item" :class="getMessageClass(message)">
          <div class="message-bubble" :class="getMessageBubbleClass(message)">
            <!-- Message Content -->
            <div v-if="message.messageType === 'text'" class="message-content">
              {{ message.content }}
            </div>
            
            <!-- File Message -->
            <div v-else-if="message.messageType === 'file'" class="message-file">
              <div v-for="attachment in message.attachments" :key="attachment.id" class="file-attachment">
                <i class="fas fa-file me-2"></i>
                <a href="#" @click.prevent="downloadFile(attachment)" class="text-decoration-none">
                  {{ attachment.originalName }}
                </a>
              </div>
            </div>

            <!-- Image Message -->
            <div v-else-if="message.messageType === 'image'" class="message-image">
              <div v-for="attachment in message.attachments" :key="attachment.id" class="image-attachment">
                <img :src="attachment.url" :alt="attachment.originalName" class="img-fluid rounded" @click="openImageModal(attachment)">
              </div>
            </div>

            <!-- System Message -->
            <div v-else-if="message.messageType === 'system'" class="message-system">
              <i class="fas fa-info-circle me-2"></i>
              {{ message.content }}
            </div>

            <!-- Message Time -->
            <div class="message-time">
              {{ formatMessageTime(message.createdAt) }}
            </div>
          </div>
        </div>

        <!-- Typing Indicator -->
        <div v-if="isTyping" class="typing-indicator">
          <div class="message-bubble agent-message">
            <div class="typing-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        </div>

        <!-- Connection Status -->
        <div v-if="connectionStatus !== 'connected'" class="connection-status">
          <div class="alert alert-warning alert-sm">
            <i class="fas fa-exclamation-triangle me-2"></i>
            {{ getConnectionStatusText() }}
          </div>
        </div>
      </div>

      <!-- Quick Replies -->
      <div v-if="showQuickReplies && quickReplies.length > 0" class="quick-replies">
        <div class="quick-replies-header">
          <small class="text-muted">Quick replies:</small>
        </div>
        <div class="quick-replies-list">
          <button
            v-for="reply in quickReplies"
            :key="reply.id"
            class="btn btn-sm btn-outline-secondary me-1 mb-1"
            @click="sendQuickReply(reply)"
          >
            {{ reply.text }}
          </button>
        </div>
      </div>

      <!-- Input Area -->
      <div class="chat-input">
        <div v-if="!currentSession || currentSession.status === 'ended'" class="session-ended">
          <div class="alert alert-info alert-sm mb-2">
            <i class="fas fa-info-circle me-2"></i>
            This chat session has ended.
          </div>
          <button class="btn btn-primary btn-sm w-100" @click="startNewSession">
            Start New Chat
          </button>
        </div>
        
        <div v-else class="input-group">
          <!-- File Upload -->
          <button
            v-if="widgetSettings.features.fileUpload"
            class="btn btn-outline-secondary"
            @click="$refs.fileInput.click()"
            :disabled="uploading"
          >
            <i class="fas fa-paperclip"></i>
          </button>
          <input
            ref="fileInput"
            type="file"
            class="d-none"
            @change="handleFileUpload"
            accept="image/*,.pdf,.doc,.docx,.txt"
          >

          <!-- Message Input -->
          <input
            v-model="messageText"
            type="text"
            class="form-control"
            placeholder="Type your message..."
            @keyup.enter="sendMessage"
            @input="handleTyping"
            @blur="stopTyping"
            :disabled="sending"
          >

          <!-- Emoji Picker -->
          <button
            v-if="widgetSettings.features.emojiPicker"
            class="btn btn-outline-secondary"
            @click="toggleEmojiPicker"
          >
            <i class="fas fa-smile"></i>
          </button>

          <!-- Send Button -->
          <button
            class="btn btn-primary"
            @click="sendMessage"
            :disabled="!messageText.trim() || sending"
          >
            <span v-if="sending" class="spinner-border spinner-border-sm"></span>
            <i v-else class="fas fa-paper-plane"></i>
          </button>
        </div>

        <!-- File Upload Preview -->
        <div v-if="selectedFiles.length > 0" class="file-preview mt-2">
          <div v-for="(file, index) in selectedFiles" :key="index" class="file-preview-item">
            <span class="file-name">{{ file.name }}</span>
            <button class="btn btn-sm btn-outline-danger" @click="removeFile(index)">
              <i class="fas fa-times"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- Powered By -->
      <div v-if="widgetSettings.branding.showPoweredBy" class="powered-by">
        <small class="text-muted">Powered by AdSellers</small>
      </div>
    </div>

    <!-- Offline Form -->
    <div v-if="showOfflineForm" class="offline-form" :style="windowStyles">
      <div class="offline-header" :style="headerStyles">
        <h6 class="mb-0">Leave a Message</h6>
        <button class="btn btn-sm" @click="showOfflineForm = false" :style="{ color: widgetSettings.theme.textColor }">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <div class="offline-body">
        <p class="text-muted">{{ widgetSettings.offline.message }}</p>
        <form @submit.prevent="submitOfflineMessage">
          <div class="mb-3">
            <input v-model="offlineForm.name" type="text" class="form-control" placeholder="Your Name" required>
          </div>
          <div class="mb-3">
            <input v-model="offlineForm.email" type="email" class="form-control" placeholder="Your Email" required>
          </div>
          <div class="mb-3">
            <textarea v-model="offlineForm.message" class="form-control" rows="4" placeholder="Your Message" required></textarea>
          </div>
          <button type="submit" class="btn btn-primary w-100" :disabled="submittingOffline">
            <span v-if="submittingOffline" class="spinner-border spinner-border-sm me-2"></span>
            Send Message
          </button>
        </form>
      </div>
    </div>

    <!-- Satisfaction Survey -->
    <div v-if="showSatisfactionSurvey" class="satisfaction-survey" :style="windowStyles">
      <div class="survey-header" :style="headerStyles">
        <h6 class="mb-0">Rate Your Experience</h6>
        <button class="btn btn-sm" @click="closeSatisfactionSurvey" :style="{ color: widgetSettings.theme.textColor }">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <div class="survey-body">
        <p class="text-muted">How was your chat experience?</p>
        <div class="rating-stars mb-3">
          <button
            v-for="i in 5"
            :key="i"
            class="btn btn-link star-btn"
            :class="{ active: i <= satisfactionRating }"
            @click="satisfactionRating = i"
          >
            <i class="fas fa-star"></i>
          </button>
        </div>
        <div class="mb-3">
          <textarea
            v-model="satisfactionFeedback"
            class="form-control"
            rows="3"
            placeholder="Additional feedback (optional)"
          ></textarea>
        </div>
        <button class="btn btn-primary w-100" @click="submitSatisfactionSurvey" :disabled="!satisfactionRating">
          Submit Rating
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useChat } from '@/services/chatService'
import type { ChatSession, ChatMessage, Agent, QuickReply, ChatWidget } from '@/services/chatService'

// Props
interface Props {
  widgetId: string
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'
  autoOpen?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  position: 'bottom-right',
  autoOpen: false
})

// Composables
const { chatService } = useChat()

// Reactive data
const isOpen = ref(false)
const isMinimized = ref(false)
const connectionStatus = ref<'connecting' | 'connected' | 'disconnected'>('disconnected')
const currentSession = ref<ChatSession | null>(null)
const currentAgent = ref<Agent | null>(null)
const messages = ref<ChatMessage[]>([])
const messageText = ref('')
const selectedFiles = ref<File[]>([])
const isTyping = ref(false)
const showQuickReplies = ref(false)
const quickReplies = ref<QuickReply[]>([])
const unreadCount = ref(0)
const sending = ref(false)
const uploading = ref(false)

// Widget settings
const widgetSettings = ref<ChatWidget['settings']>({
  theme: {
    primaryColor: '#007bff',
    textColor: '#ffffff',
    backgroundColor: '#ffffff',
    position: 'bottom-right'
  },
  greeting: {
    enabled: true,
    message: 'Hi! How can we help you today?',
    delay: 2000
  },
  offline: {
    enabled: true,
    message: 'We\'re currently offline. Please leave a message and we\'ll get back to you.',
    collectInfo: true
  },
  branding: {
    showPoweredBy: true
  },
  features: {
    fileUpload: true,
    emojiPicker: false,
    typing: true,
    readReceipts: true,
    chatHistory: true
  }
})

// Offline form
const showOfflineForm = ref(false)
const offlineForm = ref({
  name: '',
  email: '',
  message: ''
})
const submittingOffline = ref(false)

// Satisfaction survey
const showSatisfactionSurvey = ref(false)
const satisfactionRating = ref(0)
const satisfactionFeedback = ref('')

// Computed
const buttonStyles = computed(() => ({
  backgroundColor: widgetSettings.value.theme.primaryColor,
  color: widgetSettings.value.theme.textColor,
  [props.position.includes('right') ? 'right' : 'left']: '20px',
  [props.position.includes('bottom') ? 'bottom' : 'top']: '20px'
}))

const windowStyles = computed(() => ({
  backgroundColor: widgetSettings.value.theme.backgroundColor,
  [props.position.includes('right') ? 'right' : 'left']: '20px',
  [props.position.includes('bottom') ? 'bottom' : 'top']: '20px'
}))

const headerStyles = computed(() => ({
  backgroundColor: widgetSettings.value.theme.primaryColor,
  color: widgetSettings.value.theme.textColor
}))

const agentStatusClass = computed(() => {
  if (!currentAgent.value) return 'status-offline'
  return `status-${currentAgent.value.status}`
})

const agentStatusText = computed(() => {
  if (!currentAgent.value) return 'Offline'
  const statusMap = {
    online: 'Online',
    away: 'Away',
    busy: 'Busy',
    offline: 'Offline'
  }
  return statusMap[currentAgent.value.status] || 'Unknown'
})

// Methods
const openChat = async () => {
  isOpen.value = true
  isMinimized.value = false
  
  if (!currentSession.value) {
    await initializeChat()
  }
  
  // Mark messages as read
  if (unreadCount.value > 0) {
    markMessagesAsRead()
  }
  
  await nextTick()
  scrollToBottom()
}

const closeChat = () => {
  isOpen.value = false
  isMinimized.value = false
  stopTyping()
}

const minimizeChat = () => {
  isMinimized.value = true
}

const initializeChat = async () => {
  try {
    connectionStatus.value = 'connecting'
    
    // Connect to chat service
    chatService.connect('user-id') // Replace with actual user ID
    
    // Load widget settings
    // const widget = await chatService.getWidget(props.widgetId)
    // widgetSettings.value = widget.settings
    
    // Check if agents are available
    const availableAgents = await chatService.getAvailableAgents()
    
    if (availableAgents.length === 0 && widgetSettings.value.offline.enabled) {
      showOfflineForm.value = true
      return
    }
    
    // Create new session
    currentSession.value = await chatService.createSession({
      department: 'general',
      priority: 'medium'
    })
    
    // Load messages
    const messagesResponse = await chatService.getMessages(currentSession.value.id)
    messages.value = messagesResponse.data
    
    // Load quick replies
    quickReplies.value = await chatService.getQuickReplies()
    showQuickReplies.value = quickReplies.value.length > 0
    
    connectionStatus.value = 'connected'
    
    // Setup event listeners
    setupEventListeners()
    
  } catch (error) {
    console.error('Failed to initialize chat:', error)
    connectionStatus.value = 'disconnected'
  }
}

const setupEventListeners = () => {
  chatService.on('message_received', (message: ChatMessage) => {
    messages.value.push(message)
    if (!isOpen.value) {
      unreadCount.value++
    }
    nextTick(() => scrollToBottom())
  })
  
  chatService.on('agent_assigned', (agent: Agent) => {
    currentAgent.value = agent
  })
  
  chatService.on('typing_start', () => {
    isTyping.value = true
    nextTick(() => scrollToBottom())
  })
  
  chatService.on('typing_stop', () => {
    isTyping.value = false
  })
  
  chatService.on('session_ended', () => {
    if (currentSession.value) {
      currentSession.value.status = 'ended'
      showSatisfactionSurvey.value = true
    }
  })
  
  chatService.on('disconnected', () => {
    connectionStatus.value = 'disconnected'
  })
  
  chatService.on('connected', () => {
    connectionStatus.value = 'connected'
  })
}

const sendMessage = async () => {
  if (!messageText.value.trim() || !currentSession.value || sending.value) return
  
  sending.value = true
  try {
    const messageData = {
      content: messageText.value,
      messageType: 'text' as const,
      attachments: selectedFiles.value
    }
    
    const message = await chatService.sendMessage(currentSession.value.id, messageData)
    messages.value.push(message)
    
    messageText.value = ''
    selectedFiles.value = []
    showQuickReplies.value = false
    
    await nextTick()
    scrollToBottom()
  } catch (error) {
    console.error('Failed to send message:', error)
  } finally {
    sending.value = false
  }
}

const sendQuickReply = async (reply: QuickReply) => {
  messageText.value = reply.text
  await sendMessage()
}

const handleFileUpload = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files) {
    selectedFiles.value = Array.from(target.files)
  }
}

const removeFile = (index: number) => {
  selectedFiles.value.splice(index, 1)
}

const handleTyping = () => {
  if (widgetSettings.value.features.typing && currentSession.value) {
    chatService.sendTyping(currentSession.value.id)
  }
}

const stopTyping = () => {
  if (widgetSettings.value.features.typing && currentSession.value) {
    chatService.stopTyping(currentSession.value.id)
  }
}

const markMessagesAsRead = async () => {
  if (!currentSession.value) return
  
  const unreadMessages = messages.value.filter(m => !m.isRead && m.senderType !== 'customer')
  if (unreadMessages.length > 0) {
    await chatService.markMessagesAsRead(
      currentSession.value.id,
      unreadMessages.map(m => m.id)
    )
    unreadCount.value = 0
  }
}

const startNewSession = async () => {
  currentSession.value = null
  messages.value = []
  await initializeChat()
}

const submitOfflineMessage = async () => {
  submittingOffline.value = true
  try {
    // Submit offline message (implement API call)
    console.log('Offline message submitted:', offlineForm.value)
    
    showOfflineForm.value = false
    offlineForm.value = { name: '', email: '', message: '' }
    
    // Show success message
    messages.value.push({
      id: 'offline-success',
      sessionId: '',
      senderId: 'system',
      senderType: 'system',
      content: 'Thank you for your message. We\'ll get back to you soon!',
      messageType: 'system',
      attachments: [],
      metadata: {},
      isRead: true,
      createdAt: new Date().toISOString()
    })
  } catch (error) {
    console.error('Failed to submit offline message:', error)
  } finally {
    submittingOffline.value = false
  }
}

const submitSatisfactionSurvey = async () => {
  if (!currentSession.value || !satisfactionRating.value) return
  
  try {
    await chatService.submitSatisfactionSurvey(
      currentSession.value.id,
      satisfactionRating.value,
      satisfactionFeedback.value
    )
    
    showSatisfactionSurvey.value = false
    satisfactionRating.value = 0
    satisfactionFeedback.value = ''
  } catch (error) {
    console.error('Failed to submit satisfaction survey:', error)
  }
}

const closeSatisfactionSurvey = () => {
  showSatisfactionSurvey.value = false
}

const scrollToBottom = () => {
  const container = document.querySelector('.chat-messages')
  if (container) {
    container.scrollTop = container.scrollHeight
  }
}

const getMessageClass = (message: ChatMessage) => {
  return {
    'message-customer': message.senderType === 'customer',
    'message-agent': message.senderType === 'agent',
    'message-system': message.senderType === 'system'
  }
}

const getMessageBubbleClass = (message: ChatMessage) => {
  return {
    'customer-message': message.senderType === 'customer',
    'agent-message': message.senderType === 'agent',
    'system-message': message.senderType === 'system'
  }
}

const formatMessageTime = (timestamp: string) => {
  return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

const getConnectionStatusText = () => {
  const statusMap = {
    connecting: 'Connecting...',
    connected: 'Connected',
    disconnected: 'Connection lost. Reconnecting...'
  }
  return statusMap[connectionStatus.value]
}

const downloadFile = async (attachment: any) => {
  if (currentSession.value) {
    await chatService.downloadFile(currentSession.value.id, attachment.id)
  }
}

const openImageModal = (attachment: any) => {
  // Implementation for image modal
  console.log('Open image modal:', attachment)
}

const toggleEmojiPicker = () => {
  // Implementation for emoji picker
  console.log('Toggle emoji picker')
}

// Lifecycle
onMounted(() => {
  if (props.autoOpen) {
    setTimeout(() => {
      openChat()
    }, widgetSettings.value.greeting.delay)
  }
})

onUnmounted(() => {
  chatService.disconnect()
})

// Watchers
watch(isOpen, (newValue) => {
  if (newValue && unreadCount.value > 0) {
    markMessagesAsRead()
  }
})
</script>

<style scoped>
.live-chat-widget {
  position: fixed;
  z-index: 9999;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.chat-button {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: transform 0.2s;
  position: relative;
}

.chat-button:hover {
  transform: scale(1.1);
}

.chat-button i {
  font-size: 24px;
}

.unread-badge {
  position: absolute;
  top: -5px;
  right: -5px;
  background: #dc3545;
  color: white;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
}

.chat-window,
.offline-form,
.satisfaction-survey {
  width: 350px;
  height: 500px;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.chat-header,
.offline-header,
.survey-header {
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.agent-avatar {
  width: 32px;
  height: 32px;
}

.agent-avatar img,
.avatar-placeholder {
  width: 100%;
  height: 100%;
  border-radius: 50%;
}

.avatar-placeholder {
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
}

.agent-name {
  font-weight: 600;
  font-size: 14px;
}

.agent-status {
  font-size: 12px;
  display: flex;
  align-items: center;
}

.status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 4px;
}

.status-online { background: #28a745; }
.status-away { background: #ffc107; }
.status-busy { background: #dc3545; }
.status-offline { background: #6c757d; }

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.message-item {
  display: flex;
}

.message-customer {
  justify-content: flex-end;
}

.message-agent,
.message-system {
  justify-content: flex-start;
}

.message-bubble {
  max-width: 80%;
  padding: 12px 16px;
  border-radius: 18px;
  position: relative;
}

.customer-message {
  background: #007bff;
  color: white;
}

.agent-message {
  background: #f8f9fa;
  color: #333;
}

.system-message {
  background: #e9ecef;
  color: #6c757d;
  font-size: 13px;
  text-align: center;
}

.message-time {
  font-size: 11px;
  opacity: 0.7;
  margin-top: 4px;
}

.typing-indicator {
  display: flex;
  justify-content: flex-start;
}

.typing-dots {
  display: flex;
  gap: 4px;
  padding: 12px 16px;
}

.typing-dots span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #6c757d;
  animation: typing 1.4s infinite;
}

.typing-dots span:nth-child(2) {
  animation-delay: 0.2s;
}

.typing-dots span:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes typing {
  0%, 60%, 100% {
    transform: translateY(0);
  }
  30% {
    transform: translateY(-10px);
  }
}

.quick-replies {
  padding: 12px 16px;
  border-top: 1px solid #e9ecef;
}

.quick-replies-header {
  margin-bottom: 8px;
}

.chat-input {
  padding: 16px;
  border-top: 1px solid #e9ecef;
}

.file-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.file-preview-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
  background: #f8f9fa;
  border-radius: 4px;
  font-size: 12px;
}

.powered-by {
  text-align: center;
  padding: 8px;
  border-top: 1px solid #e9ecef;
}

.offline-body,
.survey-body {
  flex: 1;
  padding: 16px;
}

.rating-stars {
  display: flex;
  justify-content: center;
  gap: 8px;
}

.star-btn {
  color: #ddd;
  font-size: 24px;
  padding: 4px;
}

.star-btn.active {
  color: #ffc107;
}

.connection-status {
  position: sticky;
  top: 0;
  z-index: 10;
}

.alert-sm {
  padding: 8px 12px;
  font-size: 12px;
  margin-bottom: 0;
}

/* Responsive */
@media (max-width: 768px) {
  .chat-window,
  .offline-form,
  .satisfaction-survey {
    width: calc(100vw - 40px);
    height: calc(100vh - 40px);
    max-width: 350px;
    max-height: 600px;
  }
}
</style>
