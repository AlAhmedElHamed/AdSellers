<template>
  <div class="article-view">
    <!-- Loading State -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading article...</span>
      </div>
    </div>

    <!-- Article Content -->
    <div v-else-if="article" class="article-content">
      <!-- Breadcrumb -->
      <nav aria-label="breadcrumb" class="mb-4">
        <ol class="breadcrumb">
          <li class="breadcrumb-item">
            <router-link to="/support/knowledge-base">Knowledge Base</router-link>
          </li>
          <li class="breadcrumb-item">
            <a href="#" @click.prevent="$router.push(`/support/knowledge-base?category=${article.categoryId}`)">
              {{ article.category?.name }}
            </a>
          </li>
          <li class="breadcrumb-item active">{{ article.title }}</li>
        </ol>
      </nav>

      <!-- Article Header -->
      <div class="article-header mb-4">
        <div class="d-flex justify-content-between align-items-start">
          <div class="flex-grow-1">
            <h1 class="article-title">{{ article.title }}</h1>
            <div class="article-meta d-flex flex-wrap align-items-center gap-3 mt-3">
              <span class="badge" :class="`bg-${getStatusColor(article.status)}`">
                {{ article.status }}
              </span>
              <span class="text-muted">
                <i class="fas fa-eye me-1"></i>{{ article.views }} views
              </span>
              <span class="text-muted">
                <i class="fas fa-clock me-1"></i>{{ formatReadingTime(article.content) }} read
              </span>
              <span class="text-muted">
                <i class="fas fa-calendar me-1"></i>{{ formatDate(article.updatedAt) }}
              </span>
              <span v-if="article.author" class="text-muted">
                <i class="fas fa-user me-1"></i>{{ article.author.name }}
              </span>
            </div>
          </div>
          <div class="article-actions">
            <div class="dropdown">
              <button
                class="btn btn-outline-secondary dropdown-toggle"
                data-bs-toggle="dropdown"
              >
                <i class="fas fa-ellipsis-v"></i>
              </button>
              <ul class="dropdown-menu">
                <li>
                  <a class="dropdown-item" @click="editArticle">
                    <i class="fas fa-edit me-2"></i>Edit Article
                  </a>
                </li>
                <li>
                  <a class="dropdown-item" @click="shareArticle">
                    <i class="fas fa-share me-2"></i>Share
                  </a>
                </li>
                <li>
                  <a class="dropdown-item" @click="printArticle">
                    <i class="fas fa-print me-2"></i>Print
                  </a>
                </li>
                <li><hr class="dropdown-divider"></li>
                <li>
                  <a class="dropdown-item" @click="reportIssue">
                    <i class="fas fa-flag me-2"></i>Report Issue
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <!-- Article Tags -->
      <div v-if="article.tags.length > 0" class="article-tags mb-4">
        <span
          v-for="tag in article.tags"
          :key="tag"
          class="badge bg-light text-dark me-2"
        >
          {{ tag }}
        </span>
      </div>

      <!-- Article Body -->
      <div class="row">
        <div class="col-lg-8">
          <div class="article-body">
            <div class="card border-0 shadow-sm">
              <div class="card-body">
                <div class="article-content-body" v-html="formattedContent"></div>
              </div>
            </div>

            <!-- Article Attachments -->
            <div v-if="article.attachments?.length > 0" class="article-attachments mt-4">
              <div class="card border-0 shadow-sm">
                <div class="card-header bg-white">
                  <h6 class="mb-0">
                    <i class="fas fa-paperclip me-2"></i>Attachments
                  </h6>
                </div>
                <div class="card-body">
                  <div class="row">
                    <div
                      v-for="attachment in article.attachments"
                      :key="attachment.id"
                      class="col-md-6 mb-3"
                    >
                      <div class="attachment-item p-3 border rounded">
                        <div class="d-flex align-items-center">
                          <div class="attachment-icon me-3">
                            <i :class="getFileIcon(attachment.type)" class="fa-2x text-primary"></i>
                          </div>
                          <div class="flex-grow-1">
                            <h6 class="mb-1">{{ attachment.name }}</h6>
                            <small class="text-muted">{{ formatFileSize(attachment.size) }}</small>
                          </div>
                          <button
                            class="btn btn-sm btn-outline-primary"
                            @click="downloadAttachment(attachment)"
                          >
                            <i class="fas fa-download"></i>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Related Articles -->
            <div v-if="relatedArticles.length > 0" class="related-articles mt-4">
              <div class="card border-0 shadow-sm">
                <div class="card-header bg-white">
                  <h6 class="mb-0">
                    <i class="fas fa-link me-2"></i>Related Articles
                  </h6>
                </div>
                <div class="card-body">
                  <div class="row">
                    <div
                      v-for="relatedArticle in relatedArticles"
                      :key="relatedArticle.id"
                      class="col-md-6 mb-3"
                    >
                      <div class="related-article-card">
                        <router-link
                          :to="`/support/knowledge-base/articles/${relatedArticle.id}`"
                          class="text-decoration-none"
                        >
                          <div class="card h-100">
                            <div class="card-body">
                              <h6 class="card-title">{{ relatedArticle.title }}</h6>
                              <p class="card-text text-muted small">
                                {{ truncateText(relatedArticle.excerpt, 100) }}
                              </p>
                              <div class="d-flex justify-content-between align-items-center">
                                <span class="badge bg-light text-dark">
                                  {{ relatedArticle.category?.name }}
                                </span>
                                <small class="text-muted">
                                  <i class="fas fa-eye me-1"></i>{{ relatedArticle.views }}
                                </small>
                              </div>
                            </div>
                          </div>
                        </router-link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Sidebar -->
        <div class="col-lg-4">
          <!-- Table of Contents -->
          <div v-if="tableOfContents.length > 0" class="toc-card mb-4">
            <div class="card border-0 shadow-sm">
              <div class="card-header bg-white">
                <h6 class="mb-0">
                  <i class="fas fa-list me-2"></i>Table of Contents
                </h6>
              </div>
              <div class="card-body">
                <ul class="list-unstyled toc-list">
                  <li
                    v-for="heading in tableOfContents"
                    :key="heading.id"
                    :class="`toc-level-${heading.level}`"
                  >
                    <a
                      :href="`#${heading.id}`"
                      class="toc-link"
                      @click="scrollToHeading(heading.id)"
                    >
                      {{ heading.text }}
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <!-- Article Rating -->
          <div class="article-rating mb-4">
            <div class="card border-0 shadow-sm">
              <div class="card-header bg-white">
                <h6 class="mb-0">
                  <i class="fas fa-star me-2"></i>Rate this Article
                </h6>
              </div>
              <div class="card-body text-center">
                <div class="rating-display mb-3">
                  <div class="rating-stars">
                    <i
                      v-for="star in 5"
                      :key="star"
                      class="fas fa-star rating-star"
                      :class="{
                        'text-warning': star <= (userRating || 0),
                        'text-muted': star > (userRating || 0)
                      }"
                      @click="rateArticle(star)"
                    ></i>
                  </div>
                  <div class="rating-info mt-2">
                    <small class="text-muted">
                      {{ article.rating?.average || 0 }}/5 
                      ({{ article.rating?.count || 0 }} {{ article.rating?.count === 1 ? 'rating' : 'ratings' }})
                    </small>
                  </div>
                </div>
                <div v-if="userRating" class="user-rating-feedback">
                  <small class="text-success">
                    <i class="fas fa-check me-1"></i>Thank you for rating!
                  </small>
                </div>
              </div>
            </div>
          </div>

          <!-- Feedback Form -->
          <div class="feedback-form mb-4">
            <div class="card border-0 shadow-sm">
              <div class="card-header bg-white">
                <h6 class="mb-0">
                  <i class="fas fa-comment me-2"></i>Feedback
                </h6>
              </div>
              <div class="card-body">
                <form @submit.prevent="submitFeedback">
                  <div class="mb-3">
                    <label class="form-label">Was this article helpful?</label>
                    <div class="btn-group w-100" role="group">
                      <input
                        type="radio"
                        class="btn-check"
                        name="helpful"
                        id="helpful-yes"
                        v-model="feedbackForm.helpful"
                        value="yes"
                      >
                      <label class="btn btn-outline-success" for="helpful-yes">
                        <i class="fas fa-thumbs-up me-1"></i>Yes
                      </label>
                      <input
                        type="radio"
                        class="btn-check"
                        name="helpful"
                        id="helpful-no"
                        v-model="feedbackForm.helpful"
                        value="no"
                      >
                      <label class="btn btn-outline-danger" for="helpful-no">
                        <i class="fas fa-thumbs-down me-1"></i>No
                      </label>
                    </div>
                  </div>
                  <div class="mb-3">
                    <label class="form-label">Additional Comments</label>
                    <textarea
                      v-model="feedbackForm.comment"
                      class="form-control"
                      rows="3"
                      placeholder="Tell us how we can improve this article..."
                    ></textarea>
                  </div>
                  <button
                    type="submit"
                    class="btn btn-primary w-100"
                    :disabled="submittingFeedback || !feedbackForm.helpful"
                  >
                    <span v-if="submittingFeedback" class="spinner-border spinner-border-sm me-2"></span>
                    Submit Feedback
                  </button>
                </form>
                <div v-if="feedbackSubmitted" class="alert alert-success mt-3 mb-0">
                  <i class="fas fa-check me-2"></i>Thank you for your feedback!
                </div>
              </div>
            </div>
          </div>

          <!-- Article Info -->
          <div class="article-info">
            <div class="card border-0 shadow-sm">
              <div class="card-header bg-white">
                <h6 class="mb-0">
                  <i class="fas fa-info-circle me-2"></i>Article Information
                </h6>
              </div>
              <div class="card-body">
                <div class="info-item mb-2">
                  <strong>Category:</strong>
                  <span class="ms-2">{{ article.category?.name }}</span>
                </div>
                <div class="info-item mb-2">
                  <strong>Created:</strong>
                  <span class="ms-2">{{ formatDate(article.createdAt) }}</span>
                </div>
                <div class="info-item mb-2">
                  <strong>Last Updated:</strong>
                  <span class="ms-2">{{ formatDate(article.updatedAt) }}</span>
                </div>
                <div v-if="article.author" class="info-item mb-2">
                  <strong>Author:</strong>
                  <span class="ms-2">{{ article.author.name }}</span>
                </div>
                <div class="info-item">
                  <strong>Article ID:</strong>
                  <span class="ms-2 font-monospace small">{{ article.id }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="text-center py-5">
      <i class="fas fa-exclamation-triangle fa-3x text-warning mb-3"></i>
      <h4>Article Not Found</h4>
      <p class="text-muted">The article you're looking for doesn't exist or has been removed.</p>
      <router-link to="/support/knowledge-base" class="btn btn-primary">
        <i class="fas fa-arrow-left me-2"></i>Back to Knowledge Base
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useKnowledgeBase } from '@/services/knowledgeBaseService'
import type { Article } from '@/services/knowledgeBaseService'
import { useNotificationStore } from '@/stores/notifications'

// Composables
const route = useRoute()
const router = useRouter()
const {
  knowledgeBaseService,
  getStatusColor,
  formatReadingTime,
  getFileIcon,
  formatFileSize
} = useKnowledgeBase()
const notificationStore = useNotificationStore()

// Reactive data
const loading = ref(false)
const error = ref(false)
const submittingFeedback = ref(false)
const feedbackSubmitted = ref(false)
const article = ref<Article | null>(null)
const relatedArticles = ref<Article[]>([])
const userRating = ref<number>(0)
const tableOfContents = ref<{ id: string; text: string; level: number }[]>([])

const feedbackForm = ref({
  helpful: '',
  comment: ''
})

// Computed
const formattedContent = computed(() => {
  if (!article.value?.content) return ''
  
  // Add IDs to headings for table of contents
  let content = article.value.content
  const headingRegex = /<(h[1-6])([^>]*)>(.*?)<\/h[1-6]>/gi
  let headingIndex = 0
  
  content = content.replace(headingRegex, (match, tag, attrs, text) => {
    const id = `heading-${headingIndex++}`
    return `<${tag}${attrs} id="${id}">${text}</${tag}>`
  })
  
  return content
})

// Methods
const loadArticle = async (articleId: string) => {
  loading.value = true
  error.value = false
  
  try {
    article.value = await knowledgeBaseService.getArticle(articleId)
    
    // Track article view
    await knowledgeBaseService.trackView(articleId)
    
    // Load related articles
    loadRelatedArticles()
    
    // Generate table of contents
    generateTableOfContents()
    
    // Load user rating if available
    loadUserRating()
    
  } catch (err) {
    console.error('Failed to load article:', err)
    error.value = true
  } finally {
    loading.value = false
  }
}

const loadRelatedArticles = async () => {
  if (!article.value) return
  
  try {
    relatedArticles.value = await knowledgeBaseService.getRelatedArticles(article.value.id)
  } catch (err) {
    console.error('Failed to load related articles:', err)
  }
}

const generateTableOfContents = () => {
  if (!article.value?.content) return
  
  const headings: { id: string; text: string; level: number }[] = []
  const headingRegex = /<h([1-6])[^>]*>(.*?)<\/h[1-6]>/gi
  let match
  let headingIndex = 0
  
  while ((match = headingRegex.exec(article.value.content)) !== null) {
    headings.push({
      id: `heading-${headingIndex++}`,
      text: match[2].replace(/<[^>]*>/g, ''), // Strip HTML tags
      level: parseInt(match[1])
    })
  }
  
  tableOfContents.value = headings
}

const loadUserRating = async () => {
  if (!article.value) return
  
  try {
    const rating = await knowledgeBaseService.getUserRating(article.value.id)
    userRating.value = rating || 0
  } catch (err) {
    console.error('Failed to load user rating:', err)
  }
}

const rateArticle = async (rating: number) => {
  if (!article.value) return
  
  try {
    await knowledgeBaseService.rateArticle(article.value.id, rating)
    userRating.value = rating
    
    // Reload article to get updated rating stats
    const updatedArticle = await knowledgeBaseService.getArticle(article.value.id)
    if (updatedArticle.rating) {
      article.value.rating = updatedArticle.rating
    }
    
    notificationStore.success('Thank you for rating this article!')
  } catch (err) {
    notificationStore.error('Failed to submit rating')
    console.error('Failed to rate article:', err)
  }
}

const submitFeedback = async () => {
  if (!article.value || !feedbackForm.value.helpful) return
  
  submittingFeedback.value = true
  try {
    await knowledgeBaseService.submitFeedback(article.value.id, {
      helpful: feedbackForm.value.helpful === 'yes',
      comment: feedbackForm.value.comment
    })
    
    feedbackSubmitted.value = true
    notificationStore.success('Thank you for your feedback!')
  } catch (err) {
    notificationStore.error('Failed to submit feedback')
    console.error('Failed to submit feedback:', err)
  } finally {
    submittingFeedback.value = false
  }
}

const editArticle = () => {
  if (!article.value) return
  router.push(`/support/knowledge-base/articles/${article.value.id}/edit`)
}

const shareArticle = () => {
  if (!article.value) return
  
  const url = window.location.href
  if (navigator.share) {
    navigator.share({
      title: article.value.title,
      text: article.value.excerpt,
      url: url
    })
  } else {
    // Fallback: copy to clipboard
    navigator.clipboard.writeText(url).then(() => {
      notificationStore.success('Article URL copied to clipboard!')
    })
  }
}

const printArticle = () => {
  window.print()
}

const reportIssue = () => {
  // Navigate to support ticket creation with pre-filled info
  router.push({
    path: '/support/tickets/create',
    query: {
      subject: `Issue with article: ${article.value?.title}`,
      description: `I found an issue with this article: ${window.location.href}`
    }
  })
}

const scrollToHeading = (headingId: string) => {
  const element = document.getElementById(headingId)
  if (element) {
    element.scrollIntoView({ behavior: 'smooth' })
  }
}

const downloadAttachment = async (attachment: any) => {
  try {
    await knowledgeBaseService.downloadAttachment(attachment.id, attachment.name)
  } catch (err) {
    notificationStore.error('Failed to download attachment')
    console.error('Failed to download attachment:', err)
  }
}

// Utility methods
const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

const truncateText = (text: string, length: number) => {
  return text.length > length ? text.substring(0, length) + '...' : text
}

// Watchers
watch(() => route.params.id, (newId) => {
  if (newId && typeof newId === 'string') {
    loadArticle(newId)
  }
}, { immediate: true })

// Lifecycle
onMounted(() => {
  const articleId = route.params.id as string
  if (articleId) {
    loadArticle(articleId)
  }
})
</script>

<style scoped>
.article-title {
  font-size: 2.5rem;
  font-weight: 700;
  line-height: 1.2;
  margin-bottom: 0;
}

.article-content-body {
  font-size: 1.1rem;
  line-height: 1.7;
}

.article-content-body h1,
.article-content-body h2,
.article-content-body h3,
.article-content-body h4,
.article-content-body h5,
.article-content-body h6 {
  margin-top: 2rem;
  margin-bottom: 1rem;
  font-weight: 600;
}

.article-content-body h1 {
  font-size: 2rem;
}

.article-content-body h2 {
  font-size: 1.75rem;
}

.article-content-body h3 {
  font-size: 1.5rem;
}

.article-content-body p {
  margin-bottom: 1.5rem;
}

.article-content-body img {
  max-width: 100%;
  height: auto;
  border-radius: 0.375rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin: 1.5rem 0;
}

.article-content-body blockquote {
  border-left: 4px solid #007bff;
  padding-left: 1rem;
  margin: 1.5rem 0;
  font-style: italic;
  background-color: #f8f9fa;
  padding: 1rem;
  border-radius: 0.375rem;
}

.article-content-body code {
  background-color: #f8f9fa;
  padding: 0.2rem 0.4rem;
  border-radius: 0.25rem;
  font-size: 0.9em;
}

.article-content-body pre {
  background-color: #f8f9fa;
  padding: 1rem;
  border-radius: 0.375rem;
  overflow-x: auto;
  margin: 1.5rem 0;
}

.toc-list {
  margin: 0;
}

.toc-level-1 {
  margin-bottom: 0.5rem;
}

.toc-level-2 {
  margin-left: 1rem;
  margin-bottom: 0.25rem;
}

.toc-level-3 {
  margin-left: 2rem;
  margin-bottom: 0.25rem;
}

.toc-level-4,
.toc-level-5,
.toc-level-6 {
  margin-left: 3rem;
  margin-bottom: 0.25rem;
}

.toc-link {
  text-decoration: none;
  color: #6c757d;
  font-size: 0.9rem;
}

.toc-link:hover {
  color: #007bff;
  text-decoration: underline;
}

.rating-star {
  cursor: pointer;
  font-size: 1.5rem;
  margin: 0 0.1rem;
  transition: color 0.2s;
}

.rating-star:hover {
  color: #ffc107 !important;
}

.attachment-item {
  transition: background-color 0.2s;
}

.attachment-item:hover {
  background-color: #f8f9fa;
}

.related-article-card .card {
  transition: transform 0.2s, box-shadow 0.2s;
}

.related-article-card .card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

@media print {
  .article-actions,
  .toc-card,
  .article-rating,
  .feedback-form,
  .article-info {
    display: none !important;
  }
  
  .col-lg-8 {
    width: 100% !important;
  }
}
</style>


