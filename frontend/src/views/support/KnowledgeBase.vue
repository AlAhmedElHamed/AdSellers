<template>
  <div class="knowledge-base">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3 mb-0">Knowledge Base</h1>
        <p class="text-muted mb-0">Find answers to common questions and helpful guides</p>
      </div>
      <div class="d-flex gap-2">
        <button class="btn btn-outline-primary" @click="showCreateModal = true">
          <i class="fas fa-plus me-2"></i>New Article
        </button>
        <button class="btn btn-outline-secondary" @click="showCategoryModal = true">
          <i class="fas fa-folder me-2"></i>Manage Categories
        </button>
      </div>
    </div>

    <!-- Search Bar -->
    <div class="search-section mb-4">
      <div class="card border-0 shadow-sm">
        <div class="card-body">
          <div class="search-input-group">
            <div class="input-group input-group-lg">
              <input
                v-model="searchQuery"
                type="text"
                class="form-control"
                placeholder="Search articles, guides, and FAQs..."
                @keyup.enter="performSearch"
                @input="getSuggestions"
              >
              <button class="btn btn-primary" @click="performSearch" :disabled="searching">
                <span v-if="searching" class="spinner-border spinner-border-sm me-2"></span>
                <i v-else class="fas fa-search me-2"></i>
                Search
              </button>
            </div>
            <!-- Search Suggestions -->
            <div v-if="suggestions.length > 0 && searchQuery" class="search-suggestions">
              <div
                v-for="suggestion in suggestions"
                :key="suggestion"
                class="suggestion-item"
                @click="searchQuery = suggestion; performSearch()"
              >
                <i class="fas fa-search me-2"></i>{{ suggestion }}
              </div>
            </div>
          </div>
          <!-- Popular Searches -->
          <div v-if="popularSearches.length > 0 && !searchQuery" class="popular-searches mt-3">
            <small class="text-muted">Popular searches:</small>
            <div class="popular-tags mt-2">
              <span
                v-for="search in popularSearches.slice(0, 5)"
                :key="search.query"
                class="badge bg-light text-dark me-2 mb-1 cursor-pointer"
                @click="searchQuery = search.query; performSearch()"
              >
                {{ search.query }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Search Results -->
    <div v-if="searchResults.length > 0" class="search-results mb-4">
      <div class="card border-0 shadow-sm">
        <div class="card-header bg-white border-bottom">
          <h5 class="mb-0">Search Results ({{ searchResults.length }})</h5>
        </div>
        <div class="card-body p-0">
          <div
            v-for="result in searchResults"
            :key="result.id"
            class="search-result-item p-3 border-bottom cursor-pointer"
            @click="viewArticle(result.id)"
          >
            <h6 class="mb-1" v-html="highlightSearchTerms(result.title, searchQuery)"></h6>
            <p class="text-muted mb-2" v-html="highlightSearchTerms(result.excerpt, searchQuery)"></p>
            <div class="d-flex justify-content-between align-items-center">
              <span class="badge bg-light text-dark">{{ result.category }}</span>
              <small class="text-muted">Score: {{ Math.round(result.score * 100) }}%</small>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Categories Grid -->
    <div v-else class="categories-section">
      <div class="row">
        <div
          v-for="category in categories"
          :key="category.id"
          class="col-md-6 col-lg-4 mb-4"
        >
          <div class="card h-100 category-card" @click="selectCategory(category)">
            <div class="card-body text-center">
              <div class="category-icon mb-3" :style="{ color: category.color || '#007bff' }">
                <i :class="category.icon || 'fas fa-folder'" class="fa-3x"></i>
              </div>
              <h5 class="card-title">{{ category.name }}</h5>
              <p class="card-text text-muted">{{ category.description }}</p>
              <div class="category-stats">
                <span class="badge bg-primary">{{ category.articlesCount }} articles</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Articles List (when category selected) -->
    <div v-if="selectedCategory" class="articles-section">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <div>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb">
              <li class="breadcrumb-item">
                <a href="#" @click.prevent="selectedCategory = null">Knowledge Base</a>
              </li>
              <li class="breadcrumb-item active">{{ selectedCategory.name }}</li>
            </ol>
          </nav>
        </div>
        <div class="view-controls">
          <div class="btn-group btn-group-sm">
            <button
              class="btn"
              :class="articlesViewMode === 'list' ? 'btn-primary' : 'btn-outline-secondary'"
              @click="articlesViewMode = 'list'"
            >
              <i class="fas fa-list"></i>
            </button>
            <button
              class="btn"
              :class="articlesViewMode === 'grid' ? 'btn-primary' : 'btn-outline-secondary'"
              @click="articlesViewMode = 'grid'"
            >
              <i class="fas fa-th"></i>
            </button>
          </div>
        </div>
      </div>

      <div class="card border-0 shadow-sm">
        <div class="card-body p-0">
          <div v-if="loadingArticles" class="text-center py-4">
            <div class="spinner-border text-primary" role="status">
              <span class="visually-hidden">Loading articles...</span>
            </div>
          </div>

          <!-- Articles List View -->
          <div v-else-if="articlesViewMode === 'list'" class="articles-list">
            <div
              v-for="article in articles"
              :key="article.id"
              class="article-item p-3 border-bottom cursor-pointer"
              @click="viewArticle(article.id)"
            >
              <div class="d-flex justify-content-between align-items-start">
                <div class="flex-grow-1">
                  <h6 class="mb-1">{{ article.title }}</h6>
                  <p class="text-muted mb-2">{{ article.excerpt }}</p>
                  <div class="article-meta">
                    <span class="badge" :class="`bg-${getStatusColor(article.status)}`">
                      {{ article.status }}
                    </span>
                    <span class="text-muted ms-2">
                      <i class="fas fa-eye me-1"></i>{{ article.views }}
                    </span>
                    <span class="text-muted ms-2">
                      <i class="fas fa-clock me-1"></i>{{ formatReadingTime(article.content) }}
                    </span>
                  </div>
                </div>
                <div class="article-actions">
                  <div class="dropdown">
                    <button
                      class="btn btn-sm btn-outline-secondary dropdown-toggle"
                      data-bs-toggle="dropdown"
                      @click.stop
                    >
                      <i class="fas fa-ellipsis-v"></i>
                    </button>
                    <ul class="dropdown-menu">
                      <li>
                        <a class="dropdown-item" @click="editArticle(article)">
                          <i class="fas fa-edit me-2"></i>Edit
                        </a>
                      </li>
                      <li>
                        <a class="dropdown-item" @click="duplicateArticle(article.id)">
                          <i class="fas fa-copy me-2"></i>Duplicate
                        </a>
                      </li>
                      <li><hr class="dropdown-divider"></li>
                      <li>
                        <a class="dropdown-item text-danger" @click="deleteArticle(article.id)">
                          <i class="fas fa-trash me-2"></i>Delete
                        </a>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Articles Grid View -->
          <div v-else class="row p-3">
            <div v-for="article in articles" :key="article.id" class="col-md-6 col-lg-4 mb-3">
              <div class="card h-100 article-card" @click="viewArticle(article.id)">
                <div class="card-body">
                  <h6 class="card-title">{{ article.title }}</h6>
                  <p class="card-text text-muted small">{{ truncateText(article.excerpt, 100) }}</p>
                  <div class="d-flex justify-content-between align-items-center">
                    <span class="badge" :class="`bg-${getStatusColor(article.status)}`">
                      {{ article.status }}
                    </span>
                    <small class="text-muted">
                      <i class="fas fa-eye me-1"></i>{{ article.views }}
                    </small>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Empty State -->
          <div v-if="!loadingArticles && articles.length === 0" class="text-center py-5">
            <i class="fas fa-file-alt fa-3x text-muted mb-3"></i>
            <h5>No articles found</h5>
            <p class="text-muted">This category doesn't have any articles yet.</p>
            <button class="btn btn-primary" @click="showCreateModal = true">
              <i class="fas fa-plus me-2"></i>Create First Article
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Stats Section -->
    <div v-if="!selectedCategory && searchResults.length === 0" class="stats-section mt-5">
      <div class="row">
        <div class="col-md-3">
          <div class="card border-0 shadow-sm">
            <div class="card-body text-center">
              <div class="text-primary mb-2">
                <i class="fas fa-file-alt fa-2x"></i>
              </div>
              <h3 class="mb-1">{{ stats.totalArticles }}</h3>
              <small class="text-muted">Total Articles</small>
            </div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card border-0 shadow-sm">
            <div class="card-body text-center">
              <div class="text-success mb-2">
                <i class="fas fa-check-circle fa-2x"></i>
              </div>
              <h3 class="mb-1">{{ stats.publishedArticles }}</h3>
              <small class="text-muted">Published</small>
            </div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card border-0 shadow-sm">
            <div class="card-body text-center">
              <div class="text-info mb-2">
                <i class="fas fa-eye fa-2x"></i>
              </div>
              <h3 class="mb-1">{{ formatNumber(stats.totalViews) }}</h3>
              <small class="text-muted">Total Views</small>
            </div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card border-0 shadow-sm">
            <div class="card-body text-center">
              <div class="text-warning mb-2">
                <i class="fas fa-star fa-2x"></i>
              </div>
              <h3 class="mb-1">{{ stats.avgRating }}%</h3>
              <small class="text-muted">Avg Rating</small>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Popular Articles -->
    <div v-if="!selectedCategory && searchResults.length === 0 && stats.popularArticles?.length > 0" class="popular-section mt-4">
      <h5 class="mb-3">Popular Articles</h5>
      <div class="row">
        <div v-for="article in stats.popularArticles.slice(0, 3)" :key="article.id" class="col-md-4 mb-3">
          <div class="card h-100 popular-article-card" @click="viewArticle(article.id)">
            <div class="card-body">
              <h6 class="card-title">{{ article.title }}</h6>
              <p class="card-text text-muted small">{{ truncateText(article.excerpt, 80) }}</p>
              <div class="d-flex justify-content-between align-items-center">
                <span class="badge bg-light text-dark">{{ article.category.name }}</span>
                <small class="text-muted">
                  <i class="fas fa-eye me-1"></i>{{ article.views }}
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Create/Edit Article Modal -->
    <div class="modal fade" :class="{ show: showCreateModal }" :style="{ display: showCreateModal ? 'block' : 'none' }">
      <div class="modal-dialog modal-xl">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ editingArticle ? 'Edit Article' : 'Create New Article' }}</h5>
            <button type="button" class="btn-close" @click="closeCreateModal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="saveArticle">
              <div class="row">
                <div class="col-md-8">
                  <div class="mb-3">
                    <label class="form-label">Title *</label>
                    <input
                      v-model="articleForm.title"
                      type="text"
                      class="form-control"
                      required
                      placeholder="Enter article title"
                    >
                  </div>
                </div>
                <div class="col-md-4">
                  <div class="mb-3">
                    <label class="form-label">Category *</label>
                    <select v-model="articleForm.categoryId" class="form-select" required>
                      <option value="">Select Category</option>
                      <option v-for="category in categories" :key="category.id" :value="category.id">
                        {{ category.name }}
                      </option>
                    </select>
                  </div>
                </div>
              </div>
              <div class="mb-3">
                <label class="form-label">Excerpt</label>
                <textarea
                  v-model="articleForm.excerpt"
                  class="form-control"
                  rows="2"
                  placeholder="Brief summary of the article"
                ></textarea>
              </div>
              <div class="mb-3">
                <label class="form-label">Content *</label>
                <textarea
                  v-model="articleForm.content"
                  class="form-control"
                  rows="10"
                  required
                  placeholder="Write your article content here..."
                ></textarea>
              </div>
              <div class="row">
                <div class="col-md-4">
                  <div class="mb-3">
                    <label class="form-label">Status</label>
                    <select v-model="articleForm.status" class="form-select">
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                    </select>
                  </div>
                </div>
                <div class="col-md-4">
                  <div class="mb-3">
                    <label class="form-label">Visibility</label>
                    <select v-model="articleForm.visibility" class="form-select">
                      <option value="public">Public</option>
                      <option value="private">Private</option>
                      <option value="internal">Internal</option>
                    </select>
                  </div>
                </div>
                <div class="col-md-4">
                  <div class="mb-3">
                    <label class="form-label">Tags</label>
                    <input
                      v-model="tagInput"
                      type="text"
                      class="form-control"
                      placeholder="Add tags (comma separated)"
                      @keyup.enter="addTag"
                    >
                  </div>
                </div>
              </div>
              <div v-if="articleForm.tags.length > 0" class="mb-3">
                <span
                  v-for="tag in articleForm.tags"
                  :key="tag"
                  class="badge bg-secondary me-1"
                >
                  {{ tag }}
                  <button type="button" class="btn-close btn-close-white ms-1" @click="removeTag(tag)"></button>
                </span>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="closeCreateModal">Cancel</button>
            <button type="button" class="btn btn-primary" @click="saveArticle" :disabled="saving">
              <span v-if="saving" class="spinner-border spinner-border-sm me-2"></span>
              {{ editingArticle ? 'Update' : 'Create' }} Article
            </button>
          </div>
        </div>
      </div>
    </div>
    <div v-if="showCreateModal" class="modal-backdrop fade show"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useKnowledgeBase } from '@/services/knowledgeBaseService'
import type { Article, ArticleCategory, SearchResult, KnowledgeBaseStats } from '@/services/knowledgeBaseService'
import { useNotificationStore } from '@/stores/notifications'

// Composables
const router = useRouter()
const {
  knowledgeBaseService,
  getStatusColor,
  formatReadingTime,
  highlightSearchTerms
} = useKnowledgeBase()
const notificationStore = useNotificationStore()

// Reactive data
const loading = ref(false)
const searching = ref(false)
const loadingArticles = ref(false)
const saving = ref(false)
const showCreateModal = ref(false)
const showCategoryModal = ref(false)
const articlesViewMode = ref<'list' | 'grid'>('list')

const searchQuery = ref('')
const suggestions = ref<string[]>([])
const searchResults = ref<SearchResult[]>([])
const popularSearches = ref<{ query: string; count: number }[]>([])

const categories = ref<ArticleCategory[]>([])
const selectedCategory = ref<ArticleCategory | null>(null)
const articles = ref<Article[]>([])
const editingArticle = ref<Article | null>(null)

const stats = ref<KnowledgeBaseStats>({
  totalArticles: 0,
  publishedArticles: 0,
  draftArticles: 0,
  totalViews: 0,
  totalCategories: 0,
  avgRating: 0,
  popularArticles: [],
  recentArticles: [],
  topCategories: []
})

const articleForm = ref({
  title: '',
  content: '',
  excerpt: '',
  categoryId: '',
  tags: [] as string[],
  status: 'draft',
  visibility: 'public'
})

const tagInput = ref('')

// Methods
const loadCategories = async () => {
  try {
    categories.value = await knowledgeBaseService.getCategories()
  } catch (error) {
    console.error('Failed to load categories:', error)
  }
}

const loadStats = async () => {
  try {
    stats.value = await knowledgeBaseService.getStats()
  } catch (error) {
    console.error('Failed to load stats:', error)
  }
}

const loadPopularSearches = async () => {
  try {
    popularSearches.value = await knowledgeBaseService.getPopularSearches()
  } catch (error) {
    console.error('Failed to load popular searches:', error)
  }
}

const getSuggestions = async () => {
  if (searchQuery.value.length < 2) {
    suggestions.value = []
    return
  }
  
  try {
    suggestions.value = await knowledgeBaseService.getSearchSuggestions(searchQuery.value)
  } catch (error) {
    console.error('Failed to get suggestions:', error)
  }
}

const performSearch = async () => {
  if (!searchQuery.value.trim()) return
  
  searching.value = true
  try {
    searchResults.value = await knowledgeBaseService.search(searchQuery.value, {
      limit: 20,
      includeContent: true
    })
    suggestions.value = []
  } catch (error) {
    notificationStore.error('Failed to perform search')
    console.error('Failed to search:', error)
  } finally {
    searching.value = false
  }
}

const selectCategory = async (category: ArticleCategory) => {
  selectedCategory.value = category
  searchResults.value = []
  searchQuery.value = ''
  
  loadingArticles.value = true
  try {
    const response = await knowledgeBaseService.getArticles(1, 50, {
      categoryId: category.id
    })
    articles.value = response.data
  } catch (error) {
    notificationStore.error('Failed to load articles')
    console.error('Failed to load articles:', error)
  } finally {
    loadingArticles.value = false
  }
}

const viewArticle = (articleId: string) => {
  router.push(`/support/knowledge-base/articles/${articleId}`)
}

const editArticle = (article: Article) => {
  editingArticle.value = article
  articleForm.value = {
    title: article.title,
    content: article.content,
    excerpt: article.excerpt,
    categoryId: article.categoryId,
    tags: [...article.tags],
    status: article.status,
    visibility: article.visibility
  }
  showCreateModal.value = true
}

const saveArticle = async () => {
  saving.value = true
  try {
    if (editingArticle.value) {
      await knowledgeBaseService.updateArticle(editingArticle.value.id, articleForm.value)
      notificationStore.success('Article updated successfully')
    } else {
      await knowledgeBaseService.createArticle(articleForm.value)
      notificationStore.success('Article created successfully')
    }
    closeCreateModal()
    if (selectedCategory.value) {
      selectCategory(selectedCategory.value)
    }
    loadStats()
  } catch (error) {
    notificationStore.error('Failed to save article')
    console.error('Failed to save article:', error)
  } finally {
    saving.value = false
  }
}

const deleteArticle = async (articleId: string) => {
  if (!confirm('Are you sure you want to delete this article?')) return
  
  try {
    await knowledgeBaseService.deleteArticle(articleId)
    articles.value = articles.value.filter(a => a.id !== articleId)
    notificationStore.success('Article deleted successfully')
    loadStats()
  } catch (error) {
    notificationStore.error('Failed to delete article')
    console.error('Failed to delete article:', error)
  }
}

const duplicateArticle = async (articleId: string) => {
  try {
    await knowledgeBaseService.duplicateArticle(articleId)
    notificationStore.success('Article duplicated successfully')
    if (selectedCategory.value) {
      selectCategory(selectedCategory.value)
    }
  } catch (error) {
    notificationStore.error('Failed to duplicate article')
    console.error('Failed to duplicate article:', error)
  }
}

const closeCreateModal = () => {
  showCreateModal.value = false
  editingArticle.value = null
  articleForm.value = {
    title: '',
    content: '',
    excerpt: '',
    categoryId: '',
    tags: [],
    status: 'draft',
    visibility: 'public'
  }
  tagInput.value = ''
}

const addTag = () => {
  if (tagInput.value.trim()) {
    const tags = tagInput.value.split(',').map(tag => tag.trim()).filter(tag => tag)
    articleForm.value.tags.push(...tags.filter(tag => !articleForm.value.tags.includes(tag)))
    tagInput.value = ''
  }
}

const removeTag = (tag: string) => {
  const index = articleForm.value.tags.indexOf(tag)
  if (index > -1) {
    articleForm.value.tags.splice(index, 1)
  }
}

// Utility methods
const formatNumber = (num: number) => {
  return new Intl.NumberFormat().format(num)
}

const truncateText = (text: string, length: number) => {
  return text.length > length ? text.substring(0, length) + '...' : text
}

// Lifecycle
onMounted(() => {
  loadCategories()
  loadStats()
  loadPopularSearches()
})
</script>

<style scoped>
.category-card {
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.category-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.article-card,
.popular-article-card {
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.article-card:hover,
.popular-article-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.search-input-group {
  position: relative;
}

.search-suggestions {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 1px solid #dee2e6;
  border-top: none;
  border-radius: 0 0 0.375rem 0.375rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  z-index: 1000;
}

.suggestion-item {
  padding: 8px 16px;
  cursor: pointer;
  border-bottom: 1px solid #f8f9fa;
}

.suggestion-item:hover {
  background-color: #f8f9fa;
}

.suggestion-item:last-child {
  border-bottom: none;
}

.popular-tags .badge {
  cursor: pointer;
}

.popular-tags .badge:hover {
  opacity: 0.8;
}

.search-result-item:hover,
.article-item:hover {
  background-color: #f8f9fa;
}

.cursor-pointer {
  cursor: pointer;
}

.modal.show {
  display: block !important;
}
</style>


