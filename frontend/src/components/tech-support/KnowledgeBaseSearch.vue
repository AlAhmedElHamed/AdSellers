<template>
  <div class="knowledge-base-search">
    <div class="search-header">
      <div class="header-content">
        <div class="header-info">
          <h3 class="search-title">
            <i class="fas fa-search"></i>
            Knowledge Base Search
          </h3>
          <p class="search-subtitle">Find solutions and documentation</p>
        </div>
        <div class="header-actions">
          <button class="action-btn" @click="toggleAdvancedSearch">
            <i class="fas fa-sliders-h"></i>
          </button>
          <button class="action-btn" @click="openKnowledgeBase">
            <i class="fas fa-external-link-alt"></i>
          </button>
        </div>
      </div>
    </div>

    <div class="search-content">
      <!-- Main Search -->
      <div class="main-search">
        <div class="search-box">
          <div class="search-input-wrapper">
            <i class="fas fa-search search-icon"></i>
            <input 
              v-model="searchQuery" 
              type="text" 
              placeholder="Search articles, FAQs, troubleshooting guides..."
              class="search-input"
              @keyup.enter="performSearch"
              @input="onSearchInput"
            />
            <button 
              v-if="searchQuery" 
              class="clear-btn" 
              @click="clearSearch"
            >
              <i class="fas fa-times"></i>
            </button>
          </div>
          <button class="search-btn" @click="performSearch" :disabled="!searchQuery.trim()">
            Search
          </button>
        </div>

        <!-- Quick Filters -->
        <div class="quick-filters">
          <button 
            v-for="filter in quickFilters" 
            :key="filter.id"
            class="filter-btn"
            :class="{ active: selectedFilters.includes(filter.id) }"
            @click="toggleFilter(filter.id)"
          >
            <i :class="filter.icon"></i>
            {{ filter.label }}
          </button>
        </div>
      </div>

      <!-- Advanced Search -->
      <div v-if="showAdvancedSearch" class="advanced-search">
        <div class="advanced-filters">
          <div class="filter-group">
            <label class="filter-label">Category</label>
            <select v-model="advancedFilters.category" class="filter-select">
              <option value="">All Categories</option>
              <option value="troubleshooting">Troubleshooting</option>
              <option value="api">API Documentation</option>
              <option value="billing">Billing & Payments</option>
              <option value="account">Account Management</option>
              <option value="campaigns">Campaign Setup</option>
              <option value="integrations">Integrations</option>
            </select>
          </div>
          
          <div class="filter-group">
            <label class="filter-label">Content Type</label>
            <select v-model="advancedFilters.contentType" class="filter-select">
              <option value="">All Types</option>
              <option value="article">Articles</option>
              <option value="faq">FAQs</option>
              <option value="guide">Guides</option>
              <option value="video">Videos</option>
              <option value="tutorial">Tutorials</option>
            </select>
          </div>
          
          <div class="filter-group">
            <label class="filter-label">Difficulty</label>
            <select v-model="advancedFilters.difficulty" class="filter-select">
              <option value="">All Levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
          
          <div class="filter-group">
            <label class="filter-label">Last Updated</label>
            <select v-model="advancedFilters.lastUpdated" class="filter-select">
              <option value="">Any Time</option>
              <option value="week">Past Week</option>
              <option value="month">Past Month</option>
              <option value="quarter">Past 3 Months</option>
              <option value="year">Past Year</option>
            </select>
          </div>
        </div>
        
        <div class="advanced-actions">
          <button class="reset-btn" @click="resetAdvancedFilters">
            Reset Filters
          </button>
          <button class="apply-btn" @click="applyAdvancedFilters">
            Apply Filters
          </button>
        </div>
      </div>

      <!-- Search Suggestions -->
      <div v-if="showSuggestions && suggestions.length > 0" class="search-suggestions">
        <h4 class="suggestions-title">Suggested Searches</h4>
        <div class="suggestions-list">
          <button 
            v-for="suggestion in suggestions" 
            :key="suggestion.id"
            class="suggestion-item"
            @click="selectSuggestion(suggestion)"
          >
            <i :class="suggestion.icon"></i>
            <span>{{ suggestion.text }}</span>
            <small>{{ suggestion.category }}</small>
          </button>
        </div>
      </div>

      <!-- Search Results -->
      <div v-if="hasSearched" class="search-results">
        <div class="results-header">
          <div class="results-info">
            <h4 class="results-title">
              {{ searchResults.length }} results for "{{ lastSearchQuery }}"
            </h4>
            <p class="results-time">Search completed in {{ searchTime }}ms</p>
          </div>
          
          <div class="results-actions">
            <select v-model="sortBy" class="sort-select" @change="sortResults">
              <option value="relevance">Sort by Relevance</option>
              <option value="date">Sort by Date</option>
              <option value="popularity">Sort by Popularity</option>
              <option value="title">Sort by Title</option>
            </select>
          </div>
        </div>

        <div v-if="loading" class="loading-state">
          <div class="loading-spinner"></div>
          <span>Searching knowledge base...</span>
        </div>

        <div v-else-if="searchResults.length === 0" class="empty-results">
          <i class="fas fa-search"></i>
          <h4>No results found</h4>
          <p>Try adjusting your search terms or filters</p>
          <div class="empty-actions">
            <button class="suggest-btn" @click="suggestContent">
              Suggest New Content
            </button>
            <button class="contact-btn" @click="contactSupport">
              Contact Support
            </button>
          </div>
        </div>

        <div v-else class="results-list">
          <div 
            v-for="result in paginatedResults" 
            :key="result.id"
            class="result-item"
            @click="openResult(result)"
          >
            <div class="result-header">
              <div class="result-type">
                <i :class="getResultIcon(result.type)"></i>
                <span class="type-label">{{ result.type }}</span>
              </div>
              <div class="result-meta">
                <span class="result-category">{{ result.category }}</span>
                <span class="result-date">{{ formatDate(result.updatedAt) }}</span>
              </div>
            </div>
            
            <div class="result-content">
              <h5 class="result-title">{{ result.title }}</h5>
              <p class="result-excerpt">{{ result.excerpt }}</p>
            </div>
            
            <div class="result-footer">
              <div class="result-stats">
                <div class="stat-item">
                  <i class="fas fa-eye"></i>
                  <span>{{ result.views }}</span>
                </div>
                <div class="stat-item">
                  <i class="fas fa-thumbs-up"></i>
                  <span>{{ result.likes }}</span>
                </div>
                <div class="stat-item" v-if="result.difficulty">
                  <i class="fas fa-signal"></i>
                  <span>{{ result.difficulty }}</span>
                </div>
              </div>
              
              <div class="result-actions">
                <button class="action-btn-sm" @click.stop="bookmarkResult(result)">
                  <i class="fas fa-bookmark" :class="{ 'fas': result.bookmarked, 'far': !result.bookmarked }"></i>
                </button>
                <button class="action-btn-sm" @click.stop="shareResult(result)">
                  <i class="fas fa-share"></i>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <div class="pagination" v-if="totalPages > 1">
          <button 
            class="page-btn" 
            @click="currentPage--" 
            :disabled="currentPage === 1"
          >
            <i class="fas fa-chevron-left"></i>
          </button>
          
          <div class="page-numbers">
            <button 
              v-for="page in visiblePages" 
              :key="page"
              class="page-number"
              :class="{ active: page === currentPage }"
              @click="currentPage = page"
            >
              {{ page }}
            </button>
          </div>
          
          <button 
            class="page-btn" 
            @click="currentPage++" 
            :disabled="currentPage === totalPages"
          >
            <i class="fas fa-chevron-right"></i>
          </button>
        </div>
      </div>

      <!-- Popular Articles -->
      <div v-if="!hasSearched" class="popular-articles">
        <h4 class="section-title">
          <i class="fas fa-fire"></i>
          Popular Articles
        </h4>
        
        <div class="articles-grid">
          <div 
            v-for="article in popularArticles" 
            :key="article.id"
            class="article-card"
            @click="openResult(article)"
          >
            <div class="article-header">
              <div class="article-type">
                <i :class="getResultIcon(article.type)"></i>
              </div>
              <div class="article-category">{{ article.category }}</div>
            </div>
            
            <div class="article-content">
              <h5 class="article-title">{{ article.title }}</h5>
              <p class="article-excerpt">{{ article.excerpt }}</p>
            </div>
            
            <div class="article-stats">
              <div class="stat-item">
                <i class="fas fa-eye"></i>
                <span>{{ article.views }}</span>
              </div>
              <div class="stat-item">
                <i class="fas fa-thumbs-up"></i>
                <span>{{ article.likes }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Searches -->
      <div v-if="!hasSearched && recentSearches.length > 0" class="recent-searches">
        <h4 class="section-title">
          <i class="fas fa-history"></i>
          Recent Searches
        </h4>
        
        <div class="recent-list">
          <button 
            v-for="search in recentSearches" 
            :key="search.id"
            class="recent-item"
            @click="selectRecentSearch(search)"
          >
            <i class="fas fa-search"></i>
            <span>{{ search.query }}</span>
            <small>{{ formatDate(search.timestamp) }}</small>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useNotificationStore } from '@/stores/notifications'
import { debounce } from 'lodash-es'

const router = useRouter()
const notificationStore = useNotificationStore()

// Reactive data
const searchQuery = ref('')
const lastSearchQuery = ref('')
const hasSearched = ref(false)
const loading = ref(false)
const searchTime = ref(0)
const showAdvancedSearch = ref(false)
const showSuggestions = ref(false)
const selectedFilters = ref([])
const sortBy = ref('relevance')
const currentPage = ref(1)
const itemsPerPage = 10

// Advanced filters
const advancedFilters = ref({
  category: '',
  contentType: '',
  difficulty: '',
  lastUpdated: ''
})

// Quick filters
const quickFilters = ref([
  { id: 'troubleshooting', label: 'Troubleshooting', icon: 'fas fa-wrench' },
  { id: 'api', label: 'API Docs', icon: 'fas fa-code' },
  { id: 'billing', label: 'Billing', icon: 'fas fa-credit-card' },
  { id: 'campaigns', label: 'Campaigns', icon: 'fas fa-bullhorn' },
  { id: 'integrations', label: 'Integrations', icon: 'fas fa-plug' }
])

// Mock data
const searchResults = ref([])
const suggestions = ref([
  {
    id: 1,
    text: 'How to set up Facebook Ads integration',
    category: 'Integrations',
    icon: 'fab fa-facebook'
  },
  {
    id: 2,
    text: 'Troubleshooting campaign delivery issues',
    category: 'Troubleshooting',
    icon: 'fas fa-exclamation-triangle'
  },
  {
    id: 3,
    text: 'API authentication and rate limits',
    category: 'API Documentation',
    icon: 'fas fa-key'
  },
  {
    id: 4,
    text: 'Understanding billing cycles and invoices',
    category: 'Billing',
    icon: 'fas fa-file-invoice'
  }
])

const popularArticles = ref([
  {
    id: 'art-001',
    title: 'Getting Started with Campaign Management',
    excerpt: 'Learn the basics of creating and managing advertising campaigns on our platform.',
    type: 'guide',
    category: 'Campaigns',
    views: 2847,
    likes: 156,
    difficulty: 'beginner',
    updatedAt: new Date(Date.now() - 86400000) // 1 day ago
  },
  {
    id: 'art-002',
    title: 'API Rate Limiting and Best Practices',
    excerpt: 'Understanding API limits and how to optimize your integration for better performance.',
    type: 'article',
    category: 'API Documentation',
    views: 1923,
    likes: 89,
    difficulty: 'intermediate',
    updatedAt: new Date(Date.now() - 172800000) // 2 days ago
  },
  {
    id: 'art-003',
    title: 'Troubleshooting Common Integration Issues',
    excerpt: 'Step-by-step solutions for the most common problems when integrating with third-party platforms.',
    type: 'tutorial',
    category: 'Troubleshooting',
    views: 1654,
    likes: 124,
    difficulty: 'intermediate',
    updatedAt: new Date(Date.now() - 259200000) // 3 days ago
  },
  {
    id: 'art-004',
    title: 'Understanding Your Monthly Invoice',
    excerpt: 'Detailed breakdown of billing components and how charges are calculated.',
    type: 'faq',
    category: 'Billing',
    views: 1432,
    likes: 67,
    difficulty: 'beginner',
    updatedAt: new Date(Date.now() - 345600000) // 4 days ago
  }
])

const recentSearches = ref([
  {
    id: 1,
    query: 'facebook ads integration',
    timestamp: new Date(Date.now() - 3600000) // 1 hour ago
  },
  {
    id: 2,
    query: 'api authentication',
    timestamp: new Date(Date.now() - 7200000) // 2 hours ago
  },
  {
    id: 3,
    query: 'campaign delivery issues',
    timestamp: new Date(Date.now() - 86400000) // 1 day ago
  }
])

// Computed properties
const totalPages = computed(() => Math.ceil(searchResults.value.length / itemsPerPage))

const paginatedResults = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return searchResults.value.slice(start, end)
})

const visiblePages = computed(() => {
  const pages = []
  const total = totalPages.value
  const current = currentPage.value
  
  if (total <= 7) {
    for (let i = 1; i <= total; i++) {
      pages.push(i)
    }
  } else {
    if (current <= 4) {
      for (let i = 1; i <= 5; i++) pages.push(i)
      pages.push('...', total)
    } else if (current >= total - 3) {
      pages.push(1, '...')
      for (let i = total - 4; i <= total; i++) pages.push(i)
    } else {
      pages.push(1, '...', current - 1, current, current + 1, '...', total)
    }
  }
  
  return pages
})

// Methods
const performSearch = async () => {
  if (!searchQuery.value.trim()) return
  
  loading.value = true
  hasSearched.value = true
  lastSearchQuery.value = searchQuery.value
  showSuggestions.value = false
  currentPage.value = 1
  
  const startTime = Date.now()
  
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800))
    
    // Mock search results
    searchResults.value = [
      {
        id: 'res-001',
        title: 'Facebook Ads Integration Setup Guide',
        excerpt: 'Complete step-by-step guide to integrate Facebook Ads with your account, including authentication, campaign sync, and troubleshooting common issues.',
        type: 'guide',
        category: 'Integrations',
        views: 3421,
        likes: 189,
        difficulty: 'intermediate',
        updatedAt: new Date(Date.now() - 86400000),
        bookmarked: false
      },
      {
        id: 'res-002',
        title: 'API Authentication Methods',
        excerpt: 'Learn about different authentication methods available in our API, including OAuth 2.0, API keys, and JWT tokens.',
        type: 'article',
        category: 'API Documentation',
        views: 2156,
        likes: 98,
        difficulty: 'advanced',
        updatedAt: new Date(Date.now() - 172800000),
        bookmarked: true
      },
      {
        id: 'res-003',
        title: 'Campaign Delivery Troubleshooting',
        excerpt: 'Common issues that affect campaign delivery and how to resolve them quickly to minimize impact on performance.',
        type: 'tutorial',
        category: 'Troubleshooting',
        views: 1876,
        likes: 134,
        difficulty: 'intermediate',
        updatedAt: new Date(Date.now() - 259200000),
        bookmarked: false
      }
    ]
    
    // Add to recent searches
    const existingIndex = recentSearches.value.findIndex(s => s.query === searchQuery.value)
    if (existingIndex > -1) {
      recentSearches.value.splice(existingIndex, 1)
    }
    recentSearches.value.unshift({
      id: Date.now(),
      query: searchQuery.value,
      timestamp: new Date()
    })
    
    // Keep only last 5 searches
    if (recentSearches.value.length > 5) {
      recentSearches.value = recentSearches.value.slice(0, 5)
    }
    
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: 'Search Failed',
      message: 'Unable to perform search. Please try again.'
    })
  } finally {
    loading.value = false
    searchTime.value = Date.now() - startTime
  }
}

const onSearchInput = debounce(() => {
  if (searchQuery.value.length >= 2) {
    showSuggestions.value = true
  } else {
    showSuggestions.value = false
  }
}, 300)

const clearSearch = () => {
  searchQuery.value = ''
  showSuggestions.value = false
  hasSearched.value = false
  searchResults.value = []
}

const toggleAdvancedSearch = () => {
  showAdvancedSearch.value = !showAdvancedSearch.value
}

const toggleFilter = (filterId) => {
  const index = selectedFilters.value.indexOf(filterId)
  if (index > -1) {
    selectedFilters.value.splice(index, 1)
  } else {
    selectedFilters.value.push(filterId)
  }
  
  if (hasSearched.value) {
    performSearch()
  }
}

const resetAdvancedFilters = () => {
  advancedFilters.value = {
    category: '',
    contentType: '',
    difficulty: '',
    lastUpdated: ''
  }
}

const applyAdvancedFilters = () => {
  if (hasSearched.value) {
    performSearch()
  }
  
  notificationStore.addNotification({
    type: 'info',
    title: 'Filters Applied',
    message: 'Advanced filters have been applied to your search'
  })
}

const selectSuggestion = (suggestion) => {
  searchQuery.value = suggestion.text
  showSuggestions.value = false
  performSearch()
}

const selectRecentSearch = (search) => {
  searchQuery.value = search.query
  performSearch()
}

const sortResults = () => {
  // Implement sorting logic based on sortBy value
  notificationStore.addNotification({
    type: 'info',
    title: 'Results Sorted',
    message: `Results sorted by ${sortBy.value}`
  })
}

const openResult = (result) => {
  router.push(`/dashboard/tech-support/knowledge-base/articles/${result.id}`)
}

const bookmarkResult = (result) => {
  result.bookmarked = !result.bookmarked
  
  notificationStore.addNotification({
    type: 'success',
    title: result.bookmarked ? 'Bookmarked' : 'Bookmark Removed',
    message: `Article "${result.title}" ${result.bookmarked ? 'added to' : 'removed from'} bookmarks`
  })
}

const shareResult = (result) => {
  // Copy link to clipboard
  navigator.clipboard.writeText(`${window.location.origin}/kb/${result.id}`)
  
  notificationStore.addNotification({
    type: 'success',
    title: 'Link Copied',
    message: 'Article link copied to clipboard'
  })
}

const getResultIcon = (type) => {
  switch (type) {
    case 'guide': return 'fas fa-book'
    case 'article': return 'fas fa-file-alt'
    case 'tutorial': return 'fas fa-play-circle'
    case 'faq': return 'fas fa-question-circle'
    case 'video': return 'fas fa-video'
    default: return 'fas fa-file'
  }
}

const formatDate = (date) => {
  const now = new Date()
  const diff = now - date
  const days = Math.floor(diff / 86400000)
  
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days} days ago`
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`
  return date.toLocaleDateString()
}

const openKnowledgeBase = () => {
  router.push('/dashboard/tech-support/knowledge-base')
}

const suggestContent = () => {
  router.push('/dashboard/tech-support/knowledge-base/suggest')
}

const contactSupport = () => {
  router.push('/dashboard/tech-support/tickets/new')
}

// Lifecycle
onMounted(() => {
  // Load initial data if needed
})
</script>

<style scoped>
.knowledge-base-search {
  background: white;
  border-radius: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  overflow: hidden;
  height: 100%;
  display: flex;
  flex-direction: column;
}

/* Search Header */
.search-header {
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
  background: #f9fafb;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.header-info {
  flex: 1;
}

.search-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 4px 0;
}

.search-title i {
  color: #3b82f6;
}

.search-subtitle {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  width: 36px;
  height: 36px;
  border: none;
  background: #f3f4f6;
  color: #6b7280;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.action-btn:hover {
  background: #e5e7eb;
  color: #374151;
}

/* Search Content */
.search-content {
  flex: 1;
  padding: 20px 24px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* Main Search */
.main-search {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.search-box {
  display: flex;
  gap: 12px;
  align-items: center;
}

.search-input-wrapper {
  position: relative;
  flex: 1;
}

.search-icon {
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  color: #9ca3af;
}

.search-input {
  width: 100%;
  padding: 12px 16px 12px 44px;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  font-size: 16px;
  background: white;
  transition: all 0.2s;
}

.search-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.clear-btn {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  width: 24px;
  height: 24px;
  border: none;
  background: #f3f4f6;
  color: #6b7280;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.clear-btn:hover {
  background: #e5e7eb;
  color: #374151;
}

.search-btn {
  padding: 12px 24px;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.search-btn:hover:not(:disabled) {
  background: #2563eb;
}

.search-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Quick Filters */
.quick-filters {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.filter-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border: 1px solid #e5e7eb;
  background: white;
  color: #6b7280;
  border-radius: 20px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.filter-btn:hover {
  border-color: #d1d5db;
  background: #f9fafb;
}

.filter-btn.active {
  background: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

/* Advanced Search */
.advanced-search {
  padding: 20px;
  background: #f9fafb;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
}

.advanced-filters {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 16px;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.filter-label {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

.filter-select {
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  background: white;
}

.filter-select:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.advanced-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.reset-btn {
  padding: 8px 16px;
  border: 1px solid #d1d5db;
  background: white;
  color: #6b7280;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.reset-btn:hover {
  background: #f9fafb;
}

.apply-btn {
  padding: 8px 16px;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.apply-btn:hover {
  background: #2563eb;
}

/* Search Suggestions */
.search-suggestions {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
}

.suggestions-title {
  font-size: 14px;
  font-weight: 600;
  color: #374151;
  margin: 0;
  padding: 12px 16px;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}

.suggestions-list {
  display: flex;
  flex-direction: column;
}

.suggestion-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border: none;
  background: white;
  text-align: left;
  cursor: pointer;
  transition: all 0.2s;
  border-bottom: 1px solid #f3f4f6;
}

.suggestion-item:hover {
  background: #f9fafb;
}

.suggestion-item:last-child {
  border-bottom: none;
}

.suggestion-item i {
  color: #6b7280;
  width: 16px;
}

.suggestion-item span {
  flex: 1;
  color: #111827;
}

.suggestion-item small {
  color: #6b7280;
  font-size: 12px;
}

/* Search Results */
.search-results {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.results-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
}

.results-info {
  flex: 1;
}

.results-title {
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 4px 0;
}

.results-time {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
}

.results-actions {
  display: flex;
  align-items: center;
}

.sort-select {
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  background: white;
}

/* Loading State */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  color: #6b7280;
}

.loading-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #f3f4f6;
  border-top: 3px solid #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 12px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Empty Results */
.empty-results {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  text-align: center;
  color: #6b7280;
}

.empty-results i {
  font-size: 48px;
  color: #d1d5db;
  margin-bottom: 16px;
}

.empty-results h4 {
  font-size: 18px;
  font-weight: 600;
  color: #374151;
  margin: 0 0 8px 0;
}

.empty-results p {
  font-size: 14px;
  margin: 0 0 20px 0;
}

.empty-actions {
  display: flex;
  gap: 12px;
}

.suggest-btn,
.contact-btn {
  padding: 8px 16px;
  border: 1px solid #d1d5db;
  background: white;
  color: #374151;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.suggest-btn:hover,
.contact-btn:hover {
  background: #f9fafb;
}

/* Results List */
.results-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.result-item {
  padding: 20px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  transition: all 0.2s;
}

.result-item:hover {
  border-color: #d1d5db;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.result-type {
  display: flex;
  align-items: center;
  gap: 6px;
}

.result-type i {
  color: #6b7280;
}

.type-label {
  font-size: 12px;
  color: #6b7280;
  text-transform: uppercase;
  font-weight: 500;
}

.result-meta {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #6b7280;
}

.result-content {
  margin-bottom: 16px;
}

.result-title {
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 8px 0;
}

.result-excerpt {
  font-size: 14px;
  color: #6b7280;
  line-height: 1.5;
  margin: 0;
}

.result-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.result-stats {
  display: flex;
  gap: 16px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #6b7280;
}

.stat-item i {
  width: 12px;
  color: #9ca3af;
}

.result-actions {
  display: flex;
  gap: 4px;
}

.action-btn-sm {
  width: 28px;
  height: 28px;
  border: none;
  background: #f3f4f6;
  color: #6b7280;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
}

.action-btn-sm:hover {
  background: #e5e7eb;
  color: #374151;
}

/* Pagination */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  margin-top: 20px;
}

.page-btn {
  width: 32px;
  height: 32px;
  border: 1px solid #d1d5db;
  background: white;
  color: #374151;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.page-btn:hover:not(:disabled) {
  background: #f3f4f6;
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-numbers {
  display: flex;
  gap: 4px;
}

.page-number {
  width: 32px;
  height: 32px;
  border: 1px solid #d1d5db;
  background: white;
  color: #374151;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
}

.page-number:hover {
  background: #f3f4f6;
}

.page-number.active {
  background: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

/* Popular Articles */
.popular-articles {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  margin: 0;
  padding: 16px 20px;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}

.section-title i {
  color: #f59e0b;
}

.articles-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1px;
  background: #e5e7eb;
}

.article-card {
  padding: 16px;
  background: white;
  cursor: pointer;
  transition: all 0.2s;
}

.article-card:hover {
  background: #f9fafb;
}

.article-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.article-type {
  display: flex;
  align-items: center;
}

.article-type i {
  color: #6b7280;
}

.article-category {
  font-size: 12px;
  color: #6b7280;
  text-transform: uppercase;
  font-weight: 500;
}

.article-content {
  margin-bottom: 12px;
}

.article-title {
  font-size: 14px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 6px 0;
  line-height: 1.4;
}

.article-excerpt {
  font-size: 12px;
  color: #6b7280;
  line-height: 1.4;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.article-stats {
  display: flex;
  gap: 12px;
}

/* Recent Searches */
.recent-searches {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
}

.recent-list {
  display: flex;
  flex-direction: column;
}

.recent-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border: none;
  background: white;
  text-align: left;
  cursor: pointer;
  transition: all 0.2s;
  border-bottom: 1px solid #f3f4f6;
}

.recent-item:hover {
  background: #f9fafb;
}

.recent-item:last-child {
  border-bottom: none;
}

.recent-item i {
  color: #9ca3af;
  width: 16px;
}

.recent-item span {
  flex: 1;
  color: #111827;
}

.recent-item small {
  color: #6b7280;
  font-size: 12px;
}

/* Responsive Design */
@media (max-width: 768px) {
  .search-box {
    flex-direction: column;
    align-items: stretch;
  }
  
  .results-header {
    flex-direction: column;
    align-items: stretch;
  }
  
  .advanced-filters {
    grid-template-columns: 1fr;
  }
  
  .articles-grid {
    grid-template-columns: 1fr;
  }
  
  .search-header {
    padding: 16px;
  }
  
  .search-content {
    padding: 16px;
  }
}

@media (max-width: 480px) {
  .quick-filters {
    justify-content: center;
  }
  
  .filter-btn {
    font-size: 12px;
    padding: 6px 10px;
  }
  
  .result-footer {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .empty-actions {
    flex-direction: column;
    width: 100%;
  }
}
</style>


