<template>
  <div class="knowledge-base-wrapper">
    <!-- Dashboard Header -->
    <div class="dashboard-header mb-4">
      <div class="d-flex justify-content-between align-items-center">
        <div>
          <h1 class="h2 mb-2 text-heading fw-bold">Knowledge Base</h1>
          <p class="text-body mb-0">Manage support articles and documentation</p>
        </div>
        <div class="d-flex gap-2">
          <button class="btn btn-outline-secondary btn-sm" @click="exportData">
            <i class="ti ti-download me-1"></i>
            Export
          </button>
          <button class="btn btn-primary btn-sm" @click="refreshData">
            <i class="ti ti-refresh me-1"></i>
            Refresh
          </button>
          <button class="btn btn-success btn-sm" @click="showCreateModal = true">
            <i class="ti ti-plus me-1"></i>
            New Article
          </button>
        </div>
      </div>
    </div>
    
    <!-- Knowledge Base Stats Cards -->
    <div class="row g-4 mb-4">
      <div class="col-xl-3 col-md-6">
        <div class="card stats-card">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="stats-icon bg-primary-subtle">
                <i class="ti ti-book text-primary"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">{{ kbMetrics.totalArticles }}</div>
                <div class="stats-label">Total Articles</div>
                <div class="stats-change text-success">
                  <i class="ti ti-arrow-up"></i>
                  +{{ kbMetrics.articlesGrowth }}% this month
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-xl-3 col-md-6">
        <div class="card stats-card">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="stats-icon bg-info-subtle">
                <i class="ti ti-eye text-info"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">{{ kbMetrics.totalViews.toLocaleString() }}</div>
                <div class="stats-label">Total Views</div>
                <div class="stats-change text-success">
                  <i class="ti ti-arrow-up"></i>
                  +{{ kbMetrics.viewsGrowth }}% this week
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-xl-3 col-md-6">
        <div class="card stats-card">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="stats-icon bg-success-subtle">
                <i class="ti ti-thumb-up text-success"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">{{ kbMetrics.helpfulVotes }}</div>
                <div class="stats-label">Helpful Votes</div>
                <div class="stats-change text-success">
                  <i class="ti ti-arrow-up"></i>
                  +{{ kbMetrics.votesGrowth }}% this week
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-xl-3 col-md-6">
        <div class="card stats-card">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="stats-icon bg-warning-subtle">
                <i class="ti ti-clock text-warning"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">{{ kbMetrics.pendingReview }}</div>
                <div class="stats-label">Pending Review</div>
                <div class="stats-change text-warning">
                  <i class="ti ti-clock"></i>
                  {{ kbMetrics.avgReviewTime }} avg review time
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Search and Filters -->
    <div class="row g-4 mb-4">
      <div class="col-lg-8">
        <div class="card">
          <div class="card-body">
            <div class="row g-3">
              <div class="col-md-6">
                <div class="input-group">
                  <span class="input-group-text">
                    <i class="ti ti-search"></i>
                  </span>
                  <input 
                    type="text" 
                    class="form-control" 
                    placeholder="Search articles..."
                    v-model="searchQuery"
                    @input="searchArticles"
                  >
                </div>
              </div>
              <div class="col-md-3">
                <select class="form-select" v-model="selectedCategory" @change="filterByCategory">
                  <option value="">All Categories</option>
                  <option v-for="category in categories" :key="category.id" :value="category.id">
                    {{ category.name }}
                  </option>
                </select>
              </div>
              <div class="col-md-3">
                <select class="form-select" v-model="sortBy" @change="sortArticles">
                  <option value="recent">Most Recent</option>
                  <option value="popular">Most Popular</option>
                  <option value="helpful">Most Helpful</option>
                  <option value="title">Title A-Z</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-lg-4">
        <div class="card">
          <div class="card-body">
            <div class="d-flex align-items-center justify-content-between">
              <div>
                <h6 class="card-title mb-1">Quick Actions</h6>
                <small class="text-muted">Manage knowledge base</small>
              </div>
              <div class="dropdown">
                <button class="btn btn-outline-secondary btn-sm dropdown-toggle" data-bs-toggle="dropdown">
                  <i class="ti ti-dots-vertical"></i>
                </button>
                <ul class="dropdown-menu">
                  <li><a class="dropdown-item" href="#" @click="bulkImport"><i class="ti ti-upload me-2"></i>Bulk Import</a></li>
                  <li><a class="dropdown-item" href="#" @click="exportData"><i class="ti ti-download me-2"></i>Export All</a></li>
                  <li><hr class="dropdown-divider"></li>
                  <li><a class="dropdown-item" href="#" @click="manageCategories"><i class="ti ti-category me-2"></i>Manage Categories</a></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

// Component state
const articles = ref([])
const categories = ref([])
const loading = ref(false)
const searchQuery = ref('')
const selectedCategory = ref('all')

// Lifecycle
onMounted(() => {
  // Initialize component
  console.log('Knowledge Base component mounted')
})

// Methods
const createArticle = () => {
  console.log('Create article clicked')
}

const editArticle = (id: string) => {
  console.log('Edit article:', id)
}

const viewArticle = (id: string) => {
  console.log('View article:', id)
}

const deleteArticle = (id: string) => {
  console.log('Delete article:', id)
}

const searchArticles = () => {
  console.log('Search articles:', searchQuery.value)
}

const filterByCategory = () => {
  console.log('Filter by category:', selectedCategory.value)
}
</script>

<style scoped>
.knowledge-base-container {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 32px;
}

.page-title {
  font-size: 28px;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 8px;
}

.page-description {
  color: #666;
  font-size: 16px;
}

.kb-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
}

.stat-card {
  background: white;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  background: #f0f9ff;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #0ea5e9;
  font-size: 20px;
}

.stat-info h3 {
  font-size: 14px;
  color: #666;
  margin-bottom: 4px;
}

.stat-number {
  font-size: 24px;
  font-weight: 600;
  color: #1a1a1a;
}

.kb-actions {
  background: white;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 32px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
}

.search-section {
  display: flex;
  gap: 16px;
  align-items: center;
}

.search-box {
  position: relative;
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #9ca3af;
  font-size: 14px;
}

.search-input {
  padding: 8px 12px 8px 36px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  width: 300px;
  font-size: 14px;
}

.category-filter {
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background: white;
  color: #374151;
  font-size: 14px;
}

.btn {
  padding: 8px 16px;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.btn-primary {
  background: #3b82f6;
  color: white;
}

.btn-primary:hover {
  background: #2563eb;
}

.kb-categories {
  margin-bottom: 40px;
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
}

.category-card {
  background: white;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.category-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.category-icon {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  background: #f0f9ff;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #0ea5e9;
  font-size: 20px;
  margin-bottom: 16px;
}

.category-card h3 {
  font-size: 18px;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 8px;
}

.category-card p {
  color: #666;
  font-size: 14px;
  margin-bottom: 12px;
}

.article-count {
  color: #0ea5e9;
  font-size: 12px;
  font-weight: 500;
}

.recent-articles {
  background: white;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h2 {
  font-size: 20px;
  font-weight: 600;
  color: #1a1a1a;
}

.view-all-link {
  color: #3b82f6;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
}

.view-all-link:hover {
  text-decoration: underline;
}

.articles-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.article-item {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 20px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
}

.article-content {
  flex: 1;
}

.article-title {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 8px;
}

.article-excerpt {
  color: #666;
  font-size: 14px;
  margin-bottom: 12px;
  line-height: 1.5;
}

.article-meta {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 12px;
}

.category-tag {
  background: #dbeafe;
  color: #1e40af;
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: 500;
}

.category-tag.billing {
  background: #fef3c7;
  color: #d97706;
}

.category-tag.features {
  background: #d1fae5;
  color: #065f46;
}

.article-stats {
  color: #6b7280;
  display: flex;
  align-items: center;
  gap: 4px;
}

.article-date {
  color: #9ca3af;
}

.article-actions {
  display: flex;
  gap: 4px;
}

.btn-icon {
  background: none;
  border: none;
  cursor: pointer;
  padding: 6px;
  color: #6b7280;
  border-radius: 4px;
  font-size: 14px;
}

.btn-icon:hover {
  background: #f3f4f6;
  color: #374151;
}
</style>