<template>
  <div class="knowledge-base">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <h1>Knowledge Base</h1>
        <p class="subtitle">Centralized repository of support information and solutions</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-primary" @click="showCreateArticleModal = true">
          <i class="fas fa-plus"></i> Create Article
        </button>
        <button class="btn btn-outline" @click="exportKnowledgeBase">
          <i class="fas fa-file-export"></i> Export
        </button>
      </div>
    </div>

    <!-- Search and Filters -->
    <div class="search-filters">
      <div class="search-bar">
        <i class="fas fa-search search-icon"></i>
        <input 
          type="text" 
          v-model="searchQuery" 
          placeholder="Search knowledge base..."
          @input="searchArticles"
        />
        <button v-if="searchQuery" @click="clearSearch" class="clear-search">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <div class="filters">
        <div class="filter-group">
          <label for="category-filter">Category</label>
          <select id="category-filter" v-model="filters.category" @change="applyFilters">
            <option value="">All Categories</option>
            <option v-for="category in categories" :key="category.id" :value="category.id">
              {{ category.name }}
            </option>
          </select>
        </div>
        <div class="filter-group">
          <label for="tag-filter">Tag</label>
          <select id="tag-filter" v-model="filters.tag" @change="applyFilters">
            <option value="">All Tags</option>
            <option v-for="tag in tags" :key="tag.id" :value="tag.id">
              {{ tag.name }}
            </option>
          </select>
        </div>
        <div class="filter-group">
          <label for="sort-by">Sort By</label>
          <select id="sort-by" v-model="sortBy" @change="applyFilters">
            <option value="recent">Most Recent</option>
            <option value="views">Most Viewed</option>
            <option value="helpful">Most Helpful</option>
            <option value="alphabetical">Alphabetical</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Active Filters -->
    <div v-if="hasActiveFilters" class="active-filters">
      <div class="active-filters-label">Active Filters:</div>
      <div v-if="filters.category" class="filter-tag">
        Category: {{ getCategoryName(filters.category) }}
        <button @click="removeFilter('category')" class="remove-filter">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <div v-if="filters.tag" class="filter-tag">
        Tag: {{ getTagName(filters.tag) }}
        <button @click="removeFilter('tag')" class="remove-filter">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <button v-if="hasActiveFilters" @click="clearAllFilters" class="clear-all-filters">
        Clear All
      </button>
    </div>

    <!-- Main Content -->
    <div class="kb-content">
      <!-- Categories Section -->
      <div class="categories-section" v-if="!searchQuery && !hasActiveFilters">
        <h2>Browse by Category</h2>
        <div class="categories-grid">
          <div 
            v-for="category in categories" 
            :key="category.id" 
            class="category-card"
            @click="selectCategory(category.id)"
          >
            <div class="category-icon" :class="category.icon"></div>
            <h3>{{ category.name }}</h3>
            <p>{{ category.description }}</p>
            <div class="category-meta">
              <span>{{ category.articleCount }} articles</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Featured Articles -->
      <div class="featured-articles" v-if="!searchQuery && !hasActiveFilters">
        <h2>Featured Articles</h2>
        <div class="articles-grid">
          <div 
            v-for="article in featuredArticles" 
            :key="article.id" 
            class="article-card featured"
            @click="viewArticle(article.id)"
          >
            <div class="article-badge">Featured</div>
            <h3>{{ article.title }}</h3>
            <p>{{ article.excerpt }}</p>
            <div class="article-meta">
              <span><i class="fas fa-eye"></i> {{ article.views }}</span>
              <span><i class="fas fa-thumbs-up"></i> {{ article.helpfulCount }}</span>
              <span><i class="fas fa-calendar-alt"></i> {{ formatDate(article.updatedAt) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Search Results or Filtered Articles -->
      <div class="search-results" v-if="searchQuery || hasActiveFilters">
        <h2 v-if="searchQuery">
          Search Results for "{{ searchQuery }}" ({{ filteredArticles.length }} results)
        </h2>
        <h2 v-else-if="hasActiveFilters">
          Filtered Articles ({{ filteredArticles.length }} results)
        </h2>

        <div v-if="filteredArticles.length === 0" class="no-results">
          <i class="fas fa-search"></i>
          <h3>No articles found</h3>
          <p>Try adjusting your search or filters to find what you're looking for.</p>
          <button @click="clearAllFilters" class="btn btn-outline">Clear All Filters</button>
        </div>

        <div v-else class="articles-list">
          <div 
            v-for="article in filteredArticles" 
            :key="article.id" 
            class="article-list-item"
            @click="viewArticle(article.id)"
          >
            <div class="article-content">
              <h3>{{ article.title }}</h3>
              <p>{{ article.excerpt }}</p>
              <div class="article-tags">
                <span class="category-tag">{{ getCategoryName(article.categoryId) }}</span>
                <span 
                  v-for="tagId in article.tagIds" 
                  :key="tagId" 
                  class="tag"
                >
                  {{ getTagName(tagId) }}
                </span>
              </div>
            </div>
            <div class="article-meta">
              <span><i class="fas fa-eye"></i> {{ article.views }}</span>
              <span><i class="fas fa-thumbs-up"></i> {{ article.helpfulCount }}</span>
              <span><i class="fas fa-calendar-alt"></i> {{ formatDate(article.updatedAt) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Articles -->
      <div class="recent-articles" v-if="!searchQuery && !hasActiveFilters">
        <div class="section-header">
          <h2>Recent Articles</h2>
          <button @click="viewAllArticles" class="view-all">View All</button>
        </div>
        <div class="articles-list">
          <div 
            v-for="article in recentArticles" 
            :key="article.id" 
            class="article-list-item"
            @click="viewArticle(article.id)"
          >
            <div class="article-content">
              <h3>{{ article.title }}</h3>
              <p>{{ article.excerpt }}</p>
              <div class="article-tags">
                <span class="category-tag">{{ getCategoryName(article.categoryId) }}</span>
                <span 
                  v-for="tagId in article.tagIds" 
                  :key="tagId" 
                  class="tag"
                >
                  {{ getTagName(tagId) }}
                </span>
              </div>
            </div>
            <div class="article-meta">
              <span><i class="fas fa-eye"></i> {{ article.views }}</span>
              <span><i class="fas fa-thumbs-up"></i> {{ article.helpfulCount }}</span>
              <span><i class="fas fa-calendar-alt"></i> {{ formatDate(article.updatedAt) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Popular Tags -->
      <div class="popular-tags" v-if="!searchQuery && !hasActiveFilters">
        <h2>Popular Tags</h2>
        <div class="tags-cloud">
          <span 
            v-for="tag in popularTags" 
            :key="tag.id" 
            class="tag-cloud-item"
            :class="{ 'tag-lg': tag.size === 'large', 'tag-md': tag.size === 'medium', 'tag-sm': tag.size === 'small' }"
            @click="selectTag(tag.id)"
          >
            {{ tag.name }}
          </span>
        </div>
      </div>
    </div>

    <!-- Article View Modal -->
    <div v-if="showArticleModal" class="modal-overlay" @click.self="closeArticleModal">
      <div class="modal-container article-modal">
        <div class="modal-header">
          <div class="article-breadcrumbs">
            <span @click="closeArticleModal">Knowledge Base</span>
            <i class="fas fa-chevron-right"></i>
            <span>{{ getCategoryName(currentArticle.categoryId) }}</span>
            <i class="fas fa-chevron-right"></i>
            <span>{{ currentArticle.title }}</span>
          </div>
          <div class="modal-actions">
            <button v-if="isAdmin" @click="editArticle" class="btn-icon">
              <i class="fas fa-edit"></i>
            </button>
            <button @click="printArticle" class="btn-icon">
              <i class="fas fa-print"></i>
            </button>
            <button @click="closeArticleModal" class="btn-icon">
              <i class="fas fa-times"></i>
            </button>
          </div>
        </div>
        <div class="modal-body">
          <div class="article-header">
            <h1>{{ currentArticle.title }}</h1>
            <div class="article-meta-full">
              <div class="meta-item">
                <i class="fas fa-user"></i>
                <span>{{ currentArticle.author }}</span>
              </div>
              <div class="meta-item">
                <i class="fas fa-calendar-alt"></i>
                <span>Updated {{ formatDate(currentArticle.updatedAt) }}</span>
              </div>
              <div class="meta-item">
                <i class="fas fa-eye"></i>
                <span>{{ currentArticle.views }} views</span>
              </div>
            </div>
            <div class="article-tags">
              <span class="category-tag">{{ getCategoryName(currentArticle.categoryId) }}</span>
              <span 
                v-for="tagId in currentArticle.tagIds" 
                :key="tagId" 
                class="tag"
              >
                {{ getTagName(tagId) }}
              </span>
            </div>
          </div>
          
          <div class="article-content-full" v-html="currentArticle.content"></div>
          
          <div class="article-attachments" v-if="currentArticle.attachments && currentArticle.attachments.length > 0">
            <h3>Attachments</h3>
            <div class="attachments-list">
              <div 
                v-for="attachment in currentArticle.attachments" 
                :key="attachment.id" 
                class="attachment-item"
              >
                <i :class="getAttachmentIcon(attachment.type)"></i>
                <span class="attachment-name">{{ attachment.name }}</span>
                <span class="attachment-size">{{ formatFileSize(attachment.size) }}</span>
                <button @click="downloadAttachment(attachment)" class="btn-icon">
                  <i class="fas fa-download"></i>
                </button>
              </div>
            </div>
          </div>
          
          <div class="article-related" v-if="currentArticle.relatedArticles && currentArticle.relatedArticles.length > 0">
            <h3>Related Articles</h3>
            <div class="related-articles-list">
              <div 
                v-for="article in currentArticle.relatedArticles" 
                :key="article.id" 
                class="related-article-item"
                @click="viewArticle(article.id)"
              >
                <i class="fas fa-file-alt"></i>
                <span>{{ article.title }}</span>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <div class="article-feedback">
            <p>Was this article helpful?</p>
            <div class="feedback-buttons">
              <button @click="rateArticle(true)" :class="{ 'active': articleFeedback === true }">
                <i class="fas fa-thumbs-up"></i> Yes
              </button>
              <button @click="rateArticle(false)" :class="{ 'active': articleFeedback === false }">
                <i class="fas fa-thumbs-down"></i> No
              </button>
            </div>
          </div>
          <div class="article-actions">
            <button @click="createTicketFromArticle" class="btn btn-outline">
              <i class="fas fa-ticket-alt"></i> Create Ticket
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Create/Edit Article Modal -->
    <div v-if="showCreateArticleModal" class="modal-overlay" @click.self="closeCreateArticleModal">
      <div class="modal-container create-article-modal">
        <div class="modal-header">
          <h2 class="modal-title">{{ isEditMode ? 'Edit Article' : 'Create New Article' }}</h2>
          <button @click="closeCreateArticleModal" class="btn-icon">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="saveArticle" class="article-form">
            <div class="form-group">
              <label for="article-title">Title</label>
              <input 
                type="text" 
                id="article-title" 
                v-model="articleForm.title" 
                placeholder="Enter article title"
                required
              />
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label for="article-category">Category</label>
                <select id="article-category" v-model="articleForm.categoryId" required>
                  <option value="" disabled>Select a category</option>
                  <option v-for="category in categories" :key="category.id" :value="category.id">
                    {{ category.name }}
                  </option>
                </select>
              </div>
              
              <div class="form-group">
                <label for="article-tags">Tags</label>
                <div class="tags-input">
                  <div class="selected-tags">
                    <span 
                      v-for="tagId in articleForm.tagIds" 
                      :key="tagId" 
                      class="selected-tag"
                    >
                      {{ getTagName(tagId) }}
                      <button type="button" @click="removeTagFromArticle(tagId)" class="remove-tag">
                        <i class="fas fa-times"></i>
                      </button>
                    </span>
                  </div>
                  <select 
                    id="article-tags" 
                    v-model="selectedTag"
                    @change="addTagToArticle"
                  >
                    <option value="">Add a tag</option>
                    <option 
                      v-for="tag in availableTags" 
                      :key="tag.id" 
                      :value="tag.id"
                    >
                      {{ tag.name }}
                    </option>
                  </select>
                </div>
              </div>
            </div>
            
            <div class="form-group">
              <label for="article-excerpt">Excerpt</label>
              <textarea 
                id="article-excerpt" 
                v-model="articleForm.excerpt" 
                placeholder="Brief summary of the article"
                rows="2"
                required
              ></textarea>
            </div>
            
            <div class="form-group">
              <label for="article-content">Content</label>
              <div class="rich-text-editor">
                <div class="editor-toolbar">
                  <button type="button" @click="applyFormatting('bold')" class="toolbar-btn">
                    <i class="fas fa-bold"></i>
                  </button>
                  <button type="button" @click="applyFormatting('italic')" class="toolbar-btn">
                    <i class="fas fa-italic"></i>
                  </button>
                  <button type="button" @click="applyFormatting('underline')" class="toolbar-btn">
                    <i class="fas fa-underline"></i>
                  </button>
                  <div class="toolbar-divider"></div>
                  <button type="button" @click="applyFormatting('h2')" class="toolbar-btn">
                    <i class="fas fa-heading"></i>2
                  </button>
                  <button type="button" @click="applyFormatting('h3')" class="toolbar-btn">
                    <i class="fas fa-heading"></i>3
                  </button>
                  <div class="toolbar-divider"></div>
                  <button type="button" @click="applyFormatting('ul')" class="toolbar-btn">
                    <i class="fas fa-list-ul"></i>
                  </button>
                  <button type="button" @click="applyFormatting('ol')" class="toolbar-btn">
                    <i class="fas fa-list-ol"></i>
                  </button>
                  <div class="toolbar-divider"></div>
                  <button type="button" @click="applyFormatting('link')" class="toolbar-btn">
                    <i class="fas fa-link"></i>
                  </button>
                  <button type="button" @click="applyFormatting('image')" class="toolbar-btn">
                    <i class="fas fa-image"></i>
                  </button>
                  <button type="button" @click="applyFormatting('code')" class="toolbar-btn">
                    <i class="fas fa-code"></i>
                  </button>
                </div>
                <textarea 
                  id="article-content" 
                  v-model="articleForm.content" 
                  placeholder="Write your article content here..."
                  rows="12"
                  required
                ></textarea>
              </div>
            </div>
            
            <div class="form-group">
              <label>Attachments</label>
              <div class="attachments-input">
                <div class="current-attachments" v-if="articleForm.attachments.length > 0">
                  <div 
                    v-for="(attachment, index) in articleForm.attachments" 
                    :key="index" 
                    class="attachment-item"
                  >
                    <i :class="getAttachmentIcon(attachment.type)"></i>
                    <span class="attachment-name">{{ attachment.name }}</span>
                    <span class="attachment-size">{{ formatFileSize(attachment.size) }}</span>
                    <button type="button" @click="removeAttachment(index)" class="btn-icon">
                      <i class="fas fa-times"></i>
                    </button>
                  </div>
                </div>
                <div class="attachment-upload">
                  <label for="file-upload" class="file-upload-label">
                    <i class="fas fa-cloud-upload-alt"></i>
                    <span>Upload Files</span>
                  </label>
                  <input 
                    type="file" 
                    id="file-upload" 
                    multiple 
                    @change="handleFileUpload"
                    class="file-upload-input"
                  />
                </div>
              </div>
            </div>
            
            <div class="form-group">
              <label>Related Articles</label>
              <div class="related-articles-input">
                <div class="selected-related-articles" v-if="articleForm.relatedArticleIds.length > 0">
                  <div 
                    v-for="articleId in articleForm.relatedArticleIds" 
                    :key="articleId" 
                    class="related-article-item"
                  >
                    <i class="fas fa-file-alt"></i>
                    <span>{{ getArticleTitle(articleId) }}</span>
                    <button type="button" @click="removeRelatedArticle(articleId)" class="btn-icon">
                      <i class="fas fa-times"></i>
                    </button>
                  </div>
                </div>
                <select 
                  v-model="selectedRelatedArticle"
                  @change="addRelatedArticle"
                >
                  <option value="">Add related article</option>
                  <option 
                    v-for="article in availableRelatedArticles" 
                    :key="article.id" 
                    :value="article.id"
                  >
                    {{ article.title }}
                  </option>
                </select>
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group checkbox-group">
                <label class="checkbox-label">
                  <input type="checkbox" v-model="articleForm.isFeatured" />
                  <span>Featured Article</span>
                </label>
              </div>
              
              <div class="form-group checkbox-group">
                <label class="checkbox-label">
                  <input type="checkbox" v-model="articleForm.isPublished" />
                  <span>Published</span>
                </label>
              </div>
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button @click="closeCreateArticleModal" class="btn btn-secondary">
            Cancel
          </button>
          <button @click="saveArticle" class="btn btn-primary">
            {{ isEditMode ? 'Update Article' : 'Create Article' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue';

export default {
  name: 'KnowledgeBase',
  setup() {
    // State
    const searchQuery = ref('');
    const filters = reactive({
      category: '',
      tag: ''
    });
    const sortBy = ref('recent');
    const showArticleModal = ref(false);
    const showCreateArticleModal = ref(false);
    const currentArticle = ref({});
    const articleFeedback = ref(null);
    const isEditMode = ref(false);
    const isAdmin = ref(true); // Mock admin status
    const selectedTag = ref('');
    const selectedRelatedArticle = ref('');
    
    const articleForm = reactive({
      id: null,
      title: '',
      categoryId: '',
      tagIds: [],
      excerpt: '',
      content: '',
      attachments: [],
      relatedArticleIds: [],
      isFeatured: false,
      isPublished: true,
      author: 'John Doe', // Mock author
      createdAt: null,
      updatedAt: null
    });

    // Mock data
    const categories = ref([
      { 
        id: 'cat1', 
        name: 'Getting Started', 
        description: 'Basic guides for new users', 
        icon: 'fas fa-rocket',
        articleCount: 12
      },
      { 
        id: 'cat2', 
        name: 'Troubleshooting', 
        description: 'Solutions to common problems', 
        icon: 'fas fa-wrench',
        articleCount: 28
      },
      { 
        id: 'cat3', 
        name: 'Account Management', 
        description: 'User accounts and permissions', 
        icon: 'fas fa-user-cog',
        articleCount: 15
      },
      { 
        id: 'cat4', 
        name: 'Billing & Payments', 
        description: 'Subscription and payment information', 
        icon: 'fas fa-credit-card',
        articleCount: 9
      },
      { 
        id: 'cat5', 
        name: 'API Documentation', 
        description: 'Developer guides and API references', 
        icon: 'fas fa-code',
        articleCount: 22
      },
      { 
        id: 'cat6', 
        name: 'Security', 
        description: 'Security best practices and guides', 
        icon: 'fas fa-shield-alt',
        articleCount: 7
      }
    ]);

    const tags = ref([
      { id: 'tag1', name: 'Setup' },
      { id: 'tag2', name: 'Configuration' },
      { id: 'tag3', name: 'Error' },
      { id: 'tag4', name: 'Password' },
      { id: 'tag5', name: 'Billing' },
      { id: 'tag6', name: 'API' },
      { id: 'tag7', name: 'Integration' },
      { id: 'tag8', name: 'Performance' },
      { id: 'tag9', name: 'Mobile' },
      { id: 'tag10', name: 'Desktop' },
      { id: 'tag11', name: 'Authentication' },
      { id: 'tag12', name: 'Permissions' }
    ]);

    const popularTags = ref([
      { id: 'tag3', name: 'Error', size: 'large' },
      { id: 'tag1', name: 'Setup', size: 'medium' },
      { id: 'tag6', name: 'API', size: 'large' },
      { id: 'tag5', name: 'Billing', size: 'medium' },
      { id: 'tag11', name: 'Authentication', size: 'large' },
      { id: 'tag2', name: 'Configuration', size: 'small' },
      { id: 'tag7', name: 'Integration', size: 'medium' },
      { id: 'tag4', name: 'Password', size: 'small' },
      { id: 'tag8', name: 'Performance', size: 'medium' },
      { id: 'tag12', name: 'Permissions', size: 'small' },
      { id: 'tag9', name: 'Mobile', size: 'small' },
      { id: 'tag10', name: 'Desktop', size: 'small' }
    ]);

    // Mock articles data
    const articles = ref([
      {
        id: 'art1',
        title: 'Getting Started with AdSellers Platform',
        categoryId: 'cat1',
        tagIds: ['tag1', 'tag2'],
        excerpt: 'Learn how to set up your account and start using the AdSellers platform effectively.',
        content: `
          <h2>Welcome to AdSellers!</h2>
          <p>This guide will help you get started with our platform and show you how to make the most of our features.</p>
          
          <h3>Setting Up Your Account</h3>
          <p>After signing up, the first thing you should do is complete your profile:</p>
          <ul>
            <li>Upload a profile picture</li>
            <li>Add your company information</li>
            <li>Set your preferences</li>
            <li>Connect your social media accounts</li>
          </ul>
          
          <h3>Creating Your First Campaign</h3>
          <p>To create your first advertising campaign:</p>
          <ol>
            <li>Go to the Campaigns section</li>
            <li>Click on "Create New Campaign"</li>
            <li>Select your target audience</li>
            <li>Set your budget and timeline</li>
            <li>Upload your creative assets</li>
            <li>Review and launch!</li>
          </ol>
          
          <h3>Tracking Performance</h3>
          <p>Once your campaign is live, you can track its performance in real-time through the Analytics dashboard.</p>
          
          <h3>Getting Help</h3>
          <p>If you need assistance at any point, you can:</p>
          <ul>
            <li>Chat with our support team</li>
            <li>Schedule a call with your account manager</li>
            <li>Browse more articles in this Knowledge Base</li>
          </ul>
        `,
        views: 1245,
        helpfulCount: 892,
        author: 'Sarah Johnson',
        isFeatured: true,
        isPublished: true,
        createdAt: '2023-05-15T10:30:00Z',
        updatedAt: '2023-06-02T14:45:00Z',
        attachments: [
          { id: 'att1', name: 'Quick Start Guide.pdf', type: 'pdf', size: 2500000 },
          { id: 'att2', name: 'Account Setup Checklist.docx', type: 'docx', size: 350000 }
        ],
        relatedArticles: [
          { id: 'art2', title: 'Understanding the Dashboard' },
          { id: 'art5', title: 'Campaign Best Practices' }
        ]
      },
      {
        id: 'art2',
        title: 'Understanding the Dashboard',
        categoryId: 'cat1',
        tagIds: ['tag1', 'tag8'],
        excerpt: 'A comprehensive guide to navigating and using the AdSellers dashboard effectively.',
        content: `
          <h2>Dashboard Overview</h2>
          <p>The dashboard is your command center for managing all aspects of your advertising campaigns.</p>
          
          <h3>Key Sections</h3>
          <ul>
            <li><strong>Performance Summary:</strong> Quick overview of your campaign metrics</li>
            <li><strong>Active Campaigns:</strong> Status of all your running campaigns</li>
            <li><strong>Budget Tracker:</strong> Monitor your spending across campaigns</li>
            <li><strong>Audience Insights:</strong> Data about who is engaging with your ads</li>
          </ul>
          
          <h3>Customizing Your Dashboard</h3>
          <p>You can personalize your dashboard by:</p>
          <ol>
            <li>Clicking the "Customize" button in the top-right corner</li>
            <li>Dragging and dropping widgets to rearrange them</li>
            <li>Adding or removing widgets based on your preferences</li>
            <li>Setting up custom date ranges for your data</li>
          </ol>
          
          <h3>Saving and Sharing Reports</h3>
          <p>To save or share your dashboard data:</p>
          <ul>
            <li>Click the "Export" button to download as PDF or CSV</li>
            <li>Use the "Share" button to email a report to team members</li>
            <li>Set up scheduled reports to be delivered automatically</li>
          </ul>
        `,
        views: 987,
        helpfulCount: 756,
        author: 'Michael Chen',
        isFeatured: false,
        isPublished: true,
        createdAt: '2023-05-18T09:15:00Z',
        updatedAt: '2023-05-30T11:20:00Z',
        attachments: [
          { id: 'att3', name: 'Dashboard Walkthrough.mp4', type: 'video', size: 15000000 }
        ],
        relatedArticles: [
          { id: 'art1', title: 'Getting Started with AdSellers Platform' },
          { id: 'art3', title: 'Troubleshooting Login Issues' }
        ]
      },
      {
        id: 'art3',
        title: 'Troubleshooting Login Issues',
        categoryId: 'cat2',
        tagIds: ['tag3', 'tag4', 'tag11'],
        excerpt: 'Solutions for common login problems and account access issues.',
        content: `
          <h2>Common Login Problems</h2>
          <p>If you're having trouble accessing your account, here are some common issues and their solutions.</p>
          
          <h3>Forgotten Password</h3>
          <p>If you can't remember your password:</p>
          <ol>
            <li>Click the "Forgot Password" link on the login page</li>
            <li>Enter the email address associated with your account</li>
            <li>Check your email for password reset instructions</li>
            <li>Follow the link to create a new password</li>
          </ol>
          
          <h3>Account Locked</h3>
          <p>Your account may be locked after multiple failed login attempts. To unlock:</p>
          <ul>
            <li>Wait 30 minutes and try again</li>
            <li>Use the "Forgot Password" option to reset your credentials</li>
            <li>Contact support if the issue persists</li>
          </ul>
          
          <h3>Browser Issues</h3>
          <p>Sometimes login problems are related to your browser:</p>
          <ul>
            <li>Clear your browser cache and cookies</li>
            <li>Try using a different browser</li>
            <li>Ensure JavaScript is enabled</li>
            <li>Disable any ad-blockers or privacy extensions temporarily</li>
          </ul>
          
          <h3>Two-Factor Authentication Problems</h3>
          <p>If you're having trouble with 2FA:</p>
          <ul>
            <li>Ensure your device's time and date are set correctly</li>
            <li>Use your backup codes if you can't access your authentication app</li>
            <li>Contact support to verify your identity and reset 2FA</li>
          </ul>
        `,
        views: 1532,
        helpfulCount: 1203,
        author: 'Alex Rodriguez',
        isFeatured: true,
        isPublished: true,
        createdAt: '2023-04-10T13:45:00Z',
        updatedAt: '2023-06-05T09:30:00Z',
        attachments: [],
        relatedArticles: [
          { id: 'art6', title: 'Securing Your Account' },
          { id: 'art7', title: 'Managing User Permissions' }
        ]
      },
      {
        id: 'art4',
        title: 'Understanding Billing Cycles',
        categoryId: 'cat4',
        tagIds: ['tag5'],
        excerpt: 'Learn about how billing works, when you\'ll be charged, and how to manage your payment methods.',
        content: `
          <h2>Billing Cycles Explained</h2>
          <p>Understanding when and how you're billed is important for managing your AdSellers account.</p>
          
          <h3>Monthly Billing</h3>
          <p>For monthly subscriptions:</p>
          <ul>
            <li>You're billed on the same date each month</li>
            <li>The billing date is based on when you first subscribed</li>
            <li>You'll receive an invoice by email 3 days before billing</li>
          </ul>
          
          <h3>Annual Billing</h3>
          <p>For annual subscriptions:</p>
          <ul>
            <li>You're billed once per year</li>
            <li>Annual plans include a 15% discount compared to monthly billing</li>
            <li>You'll receive a renewal notice 14 days before your billing date</li>
          </ul>
          
          <h3>Campaign Spending</h3>
          <p>For pay-as-you-go campaign spending:</p>
          <ul>
            <li>Your payment method is charged when you reach your billing threshold</li>
            <li>The default threshold is $500, but you can adjust this in settings</li>
            <li>You can set daily or monthly spending caps to control costs</li>
          </ul>
          
          <h3>Managing Payment Methods</h3>
          <p>To update your payment information:</p>
          <ol>
            <li>Go to Account Settings</li>
            <li>Select the Billing tab</li>
            <li>Click "Manage Payment Methods"</li>
            <li>Add, edit, or remove payment methods</li>
          </ol>
        `,
        views: 876,
        helpfulCount: 712,
        author: 'Emily Watson',
        isFeatured: false,
        isPublished: true,
        createdAt: '2023-05-22T16:20:00Z',
        updatedAt: '2023-06-01T10:15:00Z',
        attachments: [
          { id: 'att4', name: 'Billing FAQ.pdf', type: 'pdf', size: 1200000 }
        ],
        relatedArticles: [
          { id: 'art8', title: 'Updating Payment Information' },
          { id: 'art9', title: 'Understanding Your Invoice' }
        ]
      },
      {
        id: 'art5',
        title: 'Campaign Best Practices',
        categoryId: 'cat1',
        tagIds: ['tag2', 'tag8'],
        excerpt: 'Tips and strategies for creating effective advertising campaigns that deliver results.',
        content: `
          <h2>Creating Effective Campaigns</h2>
          <p>Follow these best practices to maximize the performance of your advertising campaigns.</p>
          
          <h3>Defining Clear Objectives</h3>
          <p>Before creating a campaign, clearly define what you want to achieve:</p>
          <ul>
            <li>Brand awareness</li>
            <li>Lead generation</li>
            <li>Sales conversion</li>
            <li>Customer retention</li>
          </ul>
          
          <h3>Audience Targeting</h3>
          <p>Precise targeting is crucial for campaign success:</p>
          <ul>
            <li>Use demographic filters (age, location, income)</li>
            <li>Apply behavioral targeting based on past interactions</li>
            <li>Create custom audiences from your existing customer data</li>
            <li>Test lookalike audiences to find new potential customers</li>
          </ul>
          
          <h3>Creative Best Practices</h3>
          <p>Your ad creative significantly impacts performance:</p>
          <ul>
            <li>Use high-quality images or videos</li>
            <li>Keep text concise and compelling</li>
            <li>Include a clear call-to-action</li>
            <li>Ensure your branding is consistent</li>
            <li>A/B test different creative elements</li>
          </ul>
          
          <h3>Budget Optimization</h3>
          <p>Manage your campaign budget effectively:</p>
          <ul>
            <li>Start with smaller budgets to test performance</li>
            <li>Allocate more budget to top-performing campaigns</li>
            <li>Use automatic budget optimization when possible</li>
            <li>Set appropriate bid strategies based on your objectives</li>
          </ul>
        `,
        views: 1345,
        helpfulCount: 1089,
        author: 'David Park',
        isFeatured: true,
        isPublished: true,
        createdAt: '2023-05-05T11:30:00Z',
        updatedAt: '2023-06-03T15:45:00Z',
        attachments: [
          { id: 'att5', name: 'Campaign Checklist.pdf', type: 'pdf', size: 850000 },
          { id: 'att6', name: 'Creative Examples.zip', type: 'zip', size: 7500000 }
        ],
        relatedArticles: [
          { id: 'art1', title: 'Getting Started with AdSellers Platform' },
          { id: 'art10', title: 'Analyzing Campaign Performance' }
        ]
      },
      {
        id: 'art6',
        title: 'Securing Your Account',
        categoryId: 'cat6',
        tagIds: ['tag4', 'tag11', 'tag12'],
        excerpt: 'Best practices for keeping your AdSellers account secure and preventing unauthorized access.',
        content: `
          <h2>Account Security Best Practices</h2>
          <p>Protecting your account is essential to safeguard your advertising campaigns and sensitive information.</p>
          
          <h3>Strong Password Guidelines</h3>
          <p>Create a secure password by following these guidelines:</p>
          <ul>
            <li>Use at least 12 characters</li>
            <li>Include uppercase and lowercase letters</li>
            <li>Add numbers and special characters</li>
            <li>Avoid common words or phrases</li>
            <li>Don't reuse passwords from other services</li>
          </ul>
          
          <h3>Enabling Two-Factor Authentication</h3>
          <p>Two-factor authentication adds an extra layer of security:</p>
          <ol>
            <li>Go to Account Settings > Security</li>
            <li>Click "Enable Two-Factor Authentication"</li>
            <li>Choose your preferred method (app, SMS, or email)</li>
            <li>Follow the setup instructions</li>
            <li>Save your backup codes in a secure location</li>
          </ol>
          
          <h3>Monitoring Account Activity</h3>
          <p>Regularly check for suspicious activity:</p>
          <ul>
            <li>Review the login history in your account settings</li>
            <li>Enable login notifications</li>
            <li>Check for unfamiliar devices or locations</li>
            <li>Report any suspicious activity immediately</li>
          </ul>
          
          <h3>Managing Team Access</h3>
          <p>If you have team members with access to your account:</p>
          <ul>
            <li>Only grant necessary permissions</li>
            <li>Regularly review user access</li>
            <li>Remove access for former team members promptly</li>
            <li>Require team members to follow security best practices</li>
          </ul>
        `,
        views: 932,
        helpfulCount: 845,
        author: 'Sophia Martinez',
        isFeatured: false,
        isPublished: true,
        createdAt: '2023-04-28T14:10:00Z',
        updatedAt: '2023-05-25T09:45:00Z',
        attachments: [
          { id: 'att7', name: 'Security Checklist.pdf', type: 'pdf', size: 950000 }
        ],
        relatedArticles: [
          { id: 'art3', title: 'Troubleshooting Login Issues' },
          { id: 'art7', title: 'Managing User Permissions' }
        ]
      },
      {
        id: 'art7',
        title: 'Managing User Permissions',
        categoryId: 'cat3',
        tagIds: ['tag11', 'tag12'],
        excerpt: 'Learn how to set up and manage user roles and permissions for your team members.',
        content: `
          <h2>User Roles and Permissions</h2>
          <p>Properly managing user permissions ensures team members have appropriate access to your AdSellers account.</p>
          
          <h3>Available User Roles</h3>
          <p>AdSellers offers several predefined roles:</p>
          <ul>
            <li><strong>Admin:</strong> Full access to all account features and settings</li>
            <li><strong>Manager:</strong> Can create and manage campaigns, but cannot change billing or account settings</li>
            <li><strong>Analyst:</strong> View-only access to campaigns and reports</li>
            <li><strong>Creative:</strong> Can upload and manage creative assets only</li>
            <li><strong>Billing:</strong> Access to invoices and payment methods only</li>
          </ul>
          
          <h3>Adding New Users</h3>
          <p>To add a team member to your account:</p>
          <ol>
            <li>Go to Account Settings > Team</li>
            <li>Click "Add User"</li>
            <li>Enter their email address</li>
            <li>Select the appropriate role</li>
            <li>Customize permissions if needed</li>
            <li>Click "Send Invitation"</li>
          </ol>
          
          <h3>Custom Permissions</h3>
          <p>For more granular control, you can create custom permission sets:</p>
          <ol>
            <li>Go to Account Settings > Team > Custom Roles</li>
            <li>Click "Create Custom Role"</li>
            <li>Name the role</li>
            <li>Select specific permissions</li>
            <li>Save the custom role</li>
            <li>Assign it to users as needed</li>
          </ol>
          
          <h3>Auditing User Access</h3>
          <p>Regularly review who has access to your account:</p>
          <ul>
            <li>Check the Team page for all active users</li>
            <li>Review each user's role and permissions</li>
            <li>Remove or adjust access as needed</li>
            <li>Enable the access log to track user activities</li>
          </ul>
        `,
        views: 765,
        helpfulCount: 689,
        author: 'James Wilson',
        isFeatured: false,
        isPublished: true,
        createdAt: '2023-05-12T10:20:00Z',
        updatedAt: '2023-05-28T13:15:00Z',
        attachments: [],
        relatedArticles: [
          { id: 'art6', title: 'Securing Your Account' },
          { id: 'art11', title: 'Team Collaboration Features' }
        ]
      },
      {
        id: 'art8',
        title: 'API Integration Guide',
        categoryId: 'cat5',
        tagIds: ['tag6', 'tag7'],
        excerpt: 'Technical guide for developers on how to integrate with the AdSellers API.',
        content: `
          <h2>AdSellers API Overview</h2>
          <p>Our API allows you to programmatically access and manage your advertising campaigns.</p>
          
          <h3>Getting Started</h3>
          <p>To begin using the API:</p>
          <ol>
            <li>Generate an API key in your account settings</li>
            <li>Review our API documentation</li>
            <li>Set up authentication using OAuth 2.0</li>
            <li>Make your first API call</li>
          </ol>
          
          <h3>Authentication</h3>
          <p>All API requests require authentication:</p>
          <pre><code>curl -X GET "https://api.adsellers.com/v1/campaigns" \
-H "Authorization: Bearer YOUR_API_KEY" \
-H "Content-Type: application/json"</code></pre>
          
          <h3>Common Endpoints</h3>
          <p>Here are some frequently used endpoints:</p>
          <ul>
            <li><code>GET /campaigns</code> - List all campaigns</li>
            <li><code>POST /campaigns</code> - Create a new campaign</li>
            <li><code>GET /campaigns/{id}</code> - Get campaign details</li>
            <li><code>PUT /campaigns/{id}</code> - Update a campaign</li>
            <li><code>GET /reports</code> - Generate performance reports</li>
          </ul>
          
          <h3>Rate Limits</h3>
          <p>Be aware of the following rate limits:</p>
          <ul>
            <li>Standard tier: 100 requests per minute</li>
            <li>Premium tier: 500 requests per minute</li>
            <li>Enterprise tier: Custom limits</li>
          </ul>
          <p>Rate limit headers are included in all API responses.</p>
          
          <h3>Webhooks</h3>
          <p>Set up webhooks to receive real-time notifications:</p>
          <ol>
            <li>Go to API Settings > Webhooks</li>
            <li>Click "Add Webhook"</li>
            <li>Enter your endpoint URL</li>
            <li>Select the events you want to subscribe to</li>
            <li>Set up a secret key for verification</li>
          </ol>
        `,
        views: 1245,
        helpfulCount: 1102,
        author: 'Ryan Thompson',
        isFeatured: true,
        isPublished: true,
        createdAt: '2023-04-15T09:30:00Z',
        updatedAt: '2023-06-04T11:20:00Z',
        attachments: [
          { id: 'att8', name: 'API Reference.pdf', type: 'pdf', size: 3200000 },
          { id: 'att9', name: 'Sample Code.zip', type: 'zip', size: 1800000 }
        ],
        relatedArticles: [
          { id: 'art12', title: 'Webhook Implementation Examples' },
          { id: 'art13', title: 'API Troubleshooting' }
        ]
      },
      {
        id: 'art9',
        title: 'Mobile App Features',
        categoryId: 'cat1',
        tagIds: ['tag9'],
        excerpt: 'Explore the features available in the AdSellers mobile app for iOS and Android.',
        content: `
          <h2>AdSellers Mobile App</h2>
          <p>Our mobile app allows you to manage your advertising campaigns on the go.</p>
          
          <h3>Key Features</h3>
          <p>The mobile app includes these essential features:</p>
          <ul>
            <li>Real-time campaign performance dashboard</li>
            <li>Push notifications for important alerts</li>
            <li>Quick budget adjustments</li>
            <li>Campaign pause/resume controls</li>
            <li>Performance reports and charts</li>
            <li>Creative asset previews</li>
          </ul>
          
          <h3>Getting Started</h3>
          <p>To start using the mobile app:</p>
          <ol>
            <li>Download from the App Store or Google Play</li>
            <li>Log in with your AdSellers credentials</li>
            <li>Set up biometric authentication (optional)</li>
            <li>Configure notification preferences</li>
          </ol>
          
          <h3>Offline Capabilities</h3>
          <p>The app offers several offline features:</p>
          <ul>
            <li>Cached reports for offline viewing</li>
            <li>Draft campaign creation</li>
            <li>Queued actions that sync when back online</li>
            <li>Downloadable reports for offline analysis</li>
          </ul>
          
          <h3>Device Compatibility</h3>
          <p>The app is compatible with:</p>
          <ul>
            <li>iOS 12.0 or later (iPhone and iPad)</li>
            <li>Android 8.0 or later</li>
          </ul>
        `,
        views: 856,
        helpfulCount: 723,
        author: 'Lisa Chen',
        isFeatured: false,
        isPublished: true,
        createdAt: '2023-05-20T15:45:00Z',
        updatedAt: '2023-06-01T12:30:00Z',
        attachments: [
          { id: 'att10', name: 'Mobile App Guide.pdf', type: 'pdf', size: 1500000 }
        ],
        relatedArticles: [
          { id: 'art1', title: 'Getting Started with AdSellers Platform' },
          { id: 'art14', title: 'Push Notification Settings' }
        ]
      },
      {
        id: 'art10',
        title: 'Data Privacy Compliance',
        categoryId: 'cat6',
        tagIds: ['tag12'],
        excerpt: 'Understanding how AdSellers helps you comply with data privacy regulations like GDPR and CCPA.',
        content: `
          <h2>Data Privacy Compliance</h2>
          <p>AdSellers provides tools and features to help you comply with various data privacy regulations.</p>
          
          <h3>GDPR Compliance</h3>
          <p>For European Union data subjects:</p>
          <ul>
            <li>Consent management tools for collecting user consent</li>
            <li>Data subject access request handling</li>
            <li>Right to be forgotten implementation</li>
            <li>Data portability options</li>
            <li>Data processing agreements</li>
          </ul>
          
          <h3>CCPA Compliance</h3>
          <p>For California consumers:</p>
          <ul>
            <li>"Do Not Sell My Personal Information" link implementation</li>
            <li>Consumer request handling tools</li>
            <li>Data inventory and mapping features</li>
            <li>Opt-out preference signal detection</li>
          </ul>
          
          <h3>Consent Management</h3>
          <p>Our platform includes a customizable consent management system:</p>
          <ol>
            <li>Go to Settings > Privacy</li>
            <li>Configure your consent banner</li>
            <li>Set up granular consent options</li>
            <li>Implement consent logging</li>
            <li>Set up consent expiration rules</li>
          </ol>
          
          <h3>Data Retention</h3>
          <p>Control how long data is stored in your account:</p>
          <ul>
            <li>Configure data retention periods</li>
            <li>Set up automatic data deletion</li>
            <li>Archive data for compliance purposes</li>
            <li>Generate data retention audit logs</li>
          </ul>
        `,
        views: 687,
        helpfulCount: 612,
        author: 'Maria Garcia',
        isFeatured: false,
        isPublished: true,
        createdAt: '2023-05-08T11:15:00Z',
        updatedAt: '2023-05-27T10:30:00Z',
        attachments: [
          { id: 'att11', name: 'Privacy Compliance Checklist.pdf', type: 'pdf', size: 1100000 }
        ],
        relatedArticles: [
          { id: 'art6', title: 'Securing Your Account' },
          { id: 'art15', title: 'Data Processing Agreement' }
        ]
      }
    ]);

    // Computed properties
    const hasActiveFilters = computed(() => {
      return filters.category !== '' || filters.tag !== '';
    });

    const featuredArticles = computed(() => {
      return articles.value
        .filter(article => article.isFeatured && article.isPublished)
        .slice(0, 3);
    });

    const recentArticles = computed(() => {
      return articles.value
        .filter(article => article.isPublished)
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
        .slice(0, 5);
    });

    const filteredArticles = computed(() => {
      let result = articles.value.filter(article => article.isPublished);
      
      // Apply search query
      if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase();
        result = result.filter(article => {
          return (
            article.title.toLowerCase().includes(query) ||
            article.excerpt.toLowerCase().includes(query) ||
            article.content.toLowerCase().includes(query)
          );
        });
      }
      
      // Apply category filter
      if (filters.category) {
        result = result.filter(article => article.categoryId === filters.category);
      }
      
      // Apply tag filter
      if (filters.tag) {
        result = result.filter(article => article.tagIds.includes(filters.tag));
      }
      
      // Apply sorting
      switch (sortBy.value) {
        case 'recent':
          result.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
          break;
        case 'views':
          result.sort((a, b) => b.views - a.views);
          break;
        case 'helpful':
          result.sort((a, b) => b.helpfulCount - a.helpfulCount);
          break;
        case 'alphabetical':
          result.sort((a, b) => a.title.localeCompare(b.title));
          break;
      }
      
      return result;
    });

    const availableTags = computed(() => {
      return tags.value.filter(tag => !articleForm.tagIds.includes(tag.id));
    });

    const availableRelatedArticles = computed(() => {
      return articles.value.filter(article => 
        article.id !== articleForm.id && 
        !articleForm.relatedArticleIds.includes(article.id) &&
        article.isPublished
      );
    });

    // Methods
    const searchArticles = () => {
      // In a real app, this might debounce and call an API
      console.log('Searching for:', searchQuery.value);
    };

    const clearSearch = () => {
      searchQuery.value = '';
    };

    const applyFilters = () => {
      // In a real app, this might call an API
      console.log('Filters applied:', filters);
    };

    const removeFilter = (filterType) => {
      filters[filterType] = '';
      applyFilters();
    };

    const clearAllFilters = () => {
      filters.category = '';
      filters.tag = '';
      searchQuery.value = '';
      sortBy.value = 'recent';
    };

    const selectCategory = (categoryId) => {
      filters.category = categoryId;
      applyFilters();
    };

    const selectTag = (tagId) => {
      filters.tag = tagId;
      applyFilters();
    };

    const viewAllArticles = () => {
      // In a real app, this might navigate to a full article listing page
      console.log('View all articles');
    };

    const viewArticle = (articleId) => {
      const article = articles.value.find(a => a.id === articleId);
      if (article) {
        currentArticle.value = article;
        showArticleModal.value = true;
        // In a real app, this would increment the view count
        console.log('Viewing article:', article.title);
      }
    };

    const closeArticleModal = () => {
      showArticleModal.value = false;
      articleFeedback.value = null;
    };

    const rateArticle = (isHelpful) => {
      articleFeedback.value = isHelpful;
      // In a real app, this would send the feedback to the server
      console.log('Article rated:', isHelpful ? 'Helpful' : 'Not helpful');
    };

    const printArticle = () => {
      // In a real app, this would format and print the article
      console.log('Printing article:', currentArticle.value.title);
    };

    const createTicketFromArticle = () => {
      // In a real app, this would open a ticket creation form pre-filled with article info
      console.log('Creating ticket from article:', currentArticle.value.title);
    };

    const editArticle = () => {
      // Set up form for editing
      articleForm.id = currentArticle.value.id;
      articleForm.title = currentArticle.value.title;
      articleForm.categoryId = currentArticle.value.categoryId;
      articleForm.tagIds = [...currentArticle.value.tagIds];
      articleForm.excerpt = currentArticle.value.excerpt;
      articleForm.content = currentArticle.value.content;
      articleForm.attachments = currentArticle.value.attachments ? [...currentArticle.value.attachments] : [];
      articleForm.relatedArticleIds = currentArticle.value.relatedArticles ? 
        currentArticle.value.relatedArticles.map(a => a.id) : [];
      articleForm.isFeatured = currentArticle.value.isFeatured;
      articleForm.isPublished = currentArticle.value.isPublished;
      
      // Show edit modal
      isEditMode.value = true;
      showArticleModal.value = false;
      showCreateArticleModal.value = true;
    };

    const closeCreateArticleModal = () => {
      showCreateArticleModal.value = false;
      resetArticleForm();
    };

    const resetArticleForm = () => {
      articleForm.id = null;
      articleForm.title = '';
      articleForm.categoryId = '';
      articleForm.tagIds = [];
      articleForm.excerpt = '';
      articleForm.content = '';
      articleForm.attachments = [];
      articleForm.relatedArticleIds = [];
      articleForm.isFeatured = false;
      articleForm.isPublished = true;
      isEditMode.value = false;
      selectedTag.value = '';
      selectedRelatedArticle.value = '';
    };

    const saveArticle = () => {
      // In a real app, this would save to the server
      const now = new Date().toISOString();
      
      if (isEditMode.value) {
        // Update existing article
        const index = articles.value.findIndex(a => a.id === articleForm.id);
        if (index !== -1) {
          // Prepare related articles in the format expected by the article object
          const relatedArticles = articleForm.relatedArticleIds.map(id => {
            const article = articles.value.find(a => a.id === id);
            return { id, title: article ? article.title : 'Unknown Article' };
          });
          
          // Update the article
          articles.value[index] = {
            ...articles.value[index],
            title: articleForm.title,
            categoryId: articleForm.categoryId,
            tagIds: [...articleForm.tagIds],
            excerpt: articleForm.excerpt,
            content: articleForm.content,
            attachments: [...articleForm.attachments],
            relatedArticles,
            isFeatured: articleForm.isFeatured,
            isPublished: articleForm.isPublished,
            updatedAt: now
          };
          
          console.log('Article updated:', articleForm.title);
        }
      } else {
        // Create new article
        const newArticle = {
          id: 'art' + (articles.value.length + 1),
          title: articleForm.title,
          categoryId: articleForm.categoryId,
          tagIds: [...articleForm.tagIds],
          excerpt: articleForm.excerpt,
          content: articleForm.content,
          views: 0,
          helpfulCount: 0,
          author: articleForm.author,
          isFeatured: articleForm.isFeatured,
          isPublished: articleForm.isPublished,
          createdAt: now,
          updatedAt: now,
          attachments: [...articleForm.attachments],
          relatedArticles: articleForm.relatedArticleIds.map(id => {
            const article = articles.value.find(a => a.id === id);
            return { id, title: article ? article.title : 'Unknown Article' };
          })
        };
        
        articles.value.push(newArticle);
        console.log('New article created:', newArticle.title);
      }
      
      // Close modal and reset form
      closeCreateArticleModal();
    };

    const addTagToArticle = () => {
      if (selectedTag.value && !articleForm.tagIds.includes(selectedTag.value)) {
        articleForm.tagIds.push(selectedTag.value);
        selectedTag.value = '';
      }
    };

    const removeTagFromArticle = (tagId) => {
      const index = articleForm.tagIds.indexOf(tagId);
      if (index !== -1) {
        articleForm.tagIds.splice(index, 1);
      }
    };

    const addRelatedArticle = () => {
      if (selectedRelatedArticle.value && !articleForm.relatedArticleIds.includes(selectedRelatedArticle.value)) {
        articleForm.relatedArticleIds.push(selectedRelatedArticle.value);
        selectedRelatedArticle.value = '';
      }
    };

    const removeRelatedArticle = (articleId) => {
      const index = articleForm.relatedArticleIds.indexOf(articleId);
      if (index !== -1) {
        articleForm.relatedArticleIds.splice(index, 1);
      }
    };

    const handleFileUpload = (event) => {
      const files = event.target.files;
      if (!files.length) return;
      
      // In a real app, this would upload files to a server
      // Here we're just creating mock attachment objects
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const fileExt = file.name.split('.').pop().toLowerCase();
        
        const attachment = {
          id: 'att' + (Date.now() + i), // Generate a unique ID
          name: file.name,
          type: fileExt,
          size: file.size
        };
        
        articleForm.attachments.push(attachment);
      }
      
      // Reset the input
      event.target.value = '';
    };

    const removeAttachment = (index) => {
      articleForm.attachments.splice(index, 1);
    };

    const downloadAttachment = (attachment) => {
      // In a real app, this would download the file
      console.log('Downloading attachment:', attachment.name);
    };

    const applyFormatting = (format) => {
      // In a real app, this would apply formatting to the rich text editor
      console.log('Applying format:', format);
    };

    const exportKnowledgeBase = () => {
      // In a real app, this would export articles to PDF or other format
      console.log('Exporting knowledge base');
    };

    // Helper functions
    const getCategoryName = (categoryId) => {
      const category = categories.value.find(c => c.id === categoryId);
      return category ? category.name : 'Uncategorized';
    };

    const getTagName = (tagId) => {
      const tag = tags.value.find(t => t.id === tagId);
      return tag ? tag.name : '';
    };

    const getArticleTitle = (articleId) => {
      const article = articles.value.find(a => a.id === articleId);
      return article ? article.title : 'Unknown Article';
    };

    const getAttachmentIcon = (type) => {
      switch (type.toLowerCase()) {
        case 'pdf':
          return 'fas fa-file-pdf';
        case 'doc':
        case 'docx':
          return 'fas fa-file-word';
        case 'xls':
        case 'xlsx':
          return 'fas fa-file-excel';
        case 'ppt':
        case 'pptx':
          return 'fas fa-file-powerpoint';
        case 'zip':
        case 'rar':
          return 'fas fa-file-archive';
        case 'jpg':
        case 'jpeg':
        case 'png':
        case 'gif':
          return 'fas fa-file-image';
        case 'mp4':
        case 'avi':
        case 'mov':
          return 'fas fa-file-video';
        case 'mp3':
        case 'wav':
          return 'fas fa-file-audio';
        default:
          return 'fas fa-file';
      }
    };

    const formatDate = (dateString) => {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    };

    const formatFileSize = (bytes) => {
      if (bytes === 0) return '0 Bytes';
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    // Lifecycle hooks
    onMounted(() => {
      // In a real app, this would fetch data from an API
      console.log('Knowledge Base component mounted');
    });

    return {
      // State
      searchQuery,
      filters,
      sortBy,
      showArticleModal,
      showCreateArticleModal,
      currentArticle,
      articleFeedback,
      isEditMode,
      isAdmin,
      selectedTag,
      selectedRelatedArticle,
      articleForm,

      // Data
      categories,
      tags,
      popularTags,
      articles,

      // Computed
      hasActiveFilters,
      featuredArticles,
      recentArticles,
      filteredArticles,
      availableTags,
      availableRelatedArticles,

      // Methods
      searchArticles,
      clearSearch,
      applyFilters,
      removeFilter,
      clearAllFilters,
      selectCategory,
      selectTag,
      viewAllArticles,
      viewArticle,
      closeArticleModal,
      rateArticle,
      printArticle,
      createTicketFromArticle,
      editArticle,
      closeCreateArticleModal,
      saveArticle,
      addTagToArticle,
      removeTagFromArticle,
      addRelatedArticle,
      removeRelatedArticle,
      handleFileUpload,
      removeAttachment,
      downloadAttachment,
      applyFormatting,
      exportKnowledgeBase,

      // Helper functions
      getCategoryName,
      getTagName,
      getArticleTitle,
      getAttachmentIcon,
      formatDate,
      formatFileSize
    };
  }
};
</script>

<style scoped>
.knowledge-base {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

/* Page Header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e0e0e0;
}

.header-content h1 {
  font-size: 28px;
  margin: 0 0 8px 0;
  color: #333;
}

.subtitle {
  color: #666;
  font-size: 16px;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
}

/* Search and Filters */
.search-filters {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 24px;
  background-color: #f9f9f9;
  padding: 16px;
  border-radius: 8px;
}

.search-bar {
  position: relative;
  width: 100%;
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #666;
}

.search-bar input {
  width: 100%;
  padding: 12px 40px 12px 36px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 16px;
}

.clear-search {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #666;
  cursor: pointer;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.filter-group {
  flex: 1;
  min-width: 200px;
}

.filter-group label {
  display: block;
  margin-bottom: 6px;
  font-weight: 500;
  color: #555;
}

.filter-group select {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background-color: white;
}

/* Active Filters */
.active-filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
  padding: 12px 16px;
  background-color: #f0f7ff;
  border-radius: 6px;
}

.active-filters-label {
  font-weight: 500;
  color: #555;
}

.filter-tag {
  display: flex;
  align-items: center;
  background-color: #e6f0ff;
  padding: 6px 12px;
  border-radius: 16px;
  font-size: 14px;
  color: #0066cc;
}

.remove-filter {
  background: none;
  border: none;
  color: #0066cc;
  margin-left: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.clear-all-filters {
  background: none;
  border: none;
  color: #0066cc;
  font-weight: 500;
  cursor: pointer;
  margin-left: auto;
  text-decoration: underline;
}

/* Categories Section */
.categories-section {
  margin-bottom: 40px;
}

.categories-section h2 {
  font-size: 22px;
  margin-bottom: 20px;
  color: #333;
}

.categories-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.category-card {
  background-color: white;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 20px;
  transition: transform 0.2s, box-shadow 0.2s;
  cursor: pointer;
}

.category-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.1);
}

.category-icon {
  font-size: 24px;
  color: #0066cc;
  margin-bottom: 16px;
  width: 48px;
  height: 48px;
  background-color: #e6f0ff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.category-card h3 {
  font-size: 18px;
  margin: 0 0 8px 0;
  color: #333;
}

.category-card p {
  color: #666;
  margin: 0 0 16px 0;
  font-size: 14px;
}

.category-meta {
  font-size: 14px;
  color: #888;
}

/* Featured Articles */
.featured-articles {
  margin-bottom: 40px;
}

.featured-articles h2 {
  font-size: 22px;
  margin-bottom: 20px;
  color: #333;
}

.articles-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 20px;
}

.article-card {
  background-color: white;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 20px;
  position: relative;
  transition: transform 0.2s, box-shadow 0.2s;
  cursor: pointer;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.article-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.1);
}

.article-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  background-color: #ffab00;
  color: white;
  font-size: 12px;
  font-weight: 500;
  padding: 4px 8px;
  border-radius: 4px;
}

.article-card h3 {
  font-size: 18px;
  margin: 0 0 12px 0;
  color: #333;
}

.article-card p {
  color: #666;
  margin: 0 0 16px 0;
  font-size: 14px;
  flex-grow: 1;
}

.article-meta {
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: #888;
}

.article-meta span {
  display: flex;
  align-items: center;
  gap: 4px;
}

/* Recent Articles */
.recent-articles {
  margin-bottom: 40px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h2 {
  font-size: 22px;
  margin: 0;
  color: #333;
}

.view-all {
  background: none;
  border: none;
  color: #0066cc;
  font-weight: 500;
  cursor: pointer;
  text-decoration: underline;
}

.articles-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.article-list-item {
  background-color: white;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 16px;
  display: flex;
  justify-content: space-between;
  gap: 20px;
  transition: transform 0.2s, box-shadow 0.2s;
  cursor: pointer;
}

.article-list-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.08);
}

.article-content {
  flex: 1;
}

.article-list-item h3 {
  font-size: 16px;
  margin: 0 0 8px 0;
  color: #333;
}

.article-list-item p {
  color: #666;
  margin: 0 0 12px 0;
  font-size: 14px;
}

.article-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.category-tag {
  background-color: #e6f0ff;
  color: #0066cc;
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 4px;
}

.tag {
  background-color: #f0f0f0;
  color: #666;
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 4px;
}

/* Popular Tags */
.popular-tags {
  margin-bottom: 40px;
}

.popular-tags h2 {
  font-size: 22px;
  margin-bottom: 20px;
  color: #333;
}

.tags-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.tag-cloud-item {
  background-color: #f0f0f0;
  color: #666;
  padding: 6px 12px;
  border-radius: 16px;
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s;
}

.tag-cloud-item:hover {
  background-color: #e0e0e0;
}

.tag-lg {
  font-size: 18px;
  font-weight: 500;
}

.tag-md {
  font-size: 16px;
}

.tag-sm {
  font-size: 14px;
}

/* Search Results */
.search-results h2 {
  font-size: 22px;
  margin-bottom: 20px;
  color: #333;
}

.no-results {
  text-align: center;
  padding: 40px 20px;
  background-color: #f9f9f9;
  border-radius: 8px;
}

.no-results i {
  font-size: 48px;
  color: #ccc;
  margin-bottom: 16px;
}

.no-results h3 {
  font-size: 20px;
  margin: 0 0 12px 0;
  color: #555;
}

.no-results p {
  color: #777;
  margin: 0 0 20px 0;
}

/* Article Modal */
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
  overflow-y: auto;
  padding: 20px;
}

.modal-container {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  width: 100%;
  max-width: 900px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  border-bottom: 1px solid #e0e0e0;
}

.article-breadcrumbs {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.article-breadcrumbs span {
  color: #0066cc;
  cursor: pointer;
}

.article-breadcrumbs span:last-child {
  color: #333;
  cursor: default;
}

.article-breadcrumbs i {
  font-size: 12px;
  color: #999;
}

.modal-actions {
  display: flex;
  gap: 8px;
}

.btn-icon {
  background: none;
  border: none;
  color: #666;
  width: 32px;
  height: 32px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-icon:hover {
  background-color: #f0f0f0;
  color: #333;
}

.modal-body {
  padding: 24px;
  overflow-y: auto;
  flex: 1;
}

.article-header {
  margin-bottom: 24px;
}

.article-header h1 {
  font-size: 28px;
  margin: 0 0 16px 0;
  color: #333;
}

.article-meta-full {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 16px;
  color: #666;
  font-size: 14px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.article-content-full {
  font-size: 16px;
  line-height: 1.6;
  color: #333;
}

.article-content-full h2 {
  font-size: 24px;
  margin: 32px 0 16px;
  color: #333;
}

.article-content-full h3 {
  font-size: 20px;
  margin: 24px 0 12px;
  color: #333;
}

.article-content-full p {
  margin: 0 0 16px;
}

.article-content-full ul,
.article-content-full ol {
  margin: 0 0 16px 24px;
  padding: 0;
}

.article-content-full li {
  margin-bottom: 8px;
}

.article-content-full pre {
  background-color: #f5f5f5;
  padding: 16px;
  border-radius: 4px;
  overflow-x: auto;
  margin: 0 0 16px;
}

.article-content-full code {
  font-family: monospace;
  background-color: #f5f5f5;
  padding: 2px 4px;
  border-radius: 4px;
}

.article-attachments,
.article-related {
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid #e0e0e0;
}

.article-attachments h3,
.article-related h3 {
  font-size: 18px;
  margin: 0 0 16px;
  color: #333;
}

.attachments-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.attachment-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background-color: #f9f9f9;
  border-radius: 6px;
}

.attachment-item i {
  font-size: 20px;
  color: #0066cc;
}

.attachment-name {
  flex: 1;
  font-weight: 500;
}

.attachment-size {
  color: #888;
  font-size: 14px;
}

.related-articles-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.related-article-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.related-article-item:hover {
  background-color: #f0f0f0;
}

.related-article-item i {
  color: #0066cc;
}

.modal-footer {
  padding: 16px 24px;
  border-top: 1px solid #e0e0e0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.article-feedback {
  display: flex;
  align-items: center;
  gap: 16px;
}

.article-feedback p {
  margin: 0;
  font-weight: 500;
  color: #555;
}

.feedback-buttons {
  display: flex;
  gap: 8px;
}

.feedback-buttons button {
  background-color: #f0f0f0;
  border: none;
  padding: 8px 12px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s;
}

.feedback-buttons button:hover {
  background-color: #e0e0e0;
}

.feedback-buttons button.active {
  background-color: #e6f0ff;
  color: #0066cc;
}

.article-actions {
  display: flex;
  gap: 12px;
}

/* Create/Edit Article Modal */
.create-article-modal {
  max-width: 1000px;
}

.modal-title {
  font-size: 20px;
  margin: 0;
  color: #333;
}

.article-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group label {
  font-weight: 500;
  color: #555;
}

.form-group input,
.form-group select,
.form-group textarea {
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.form-row {
  display: flex;
  gap: 20px;
}

.form-row .form-group {
  flex: 1;
}

.tags-input {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.selected-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  min-height: 42px;
}

.selected-tag {
  display: flex;
  align-items: center;
  gap: 6px;
  background-color: #e6f0ff;
  color: #0066cc;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 14px;
}

.remove-tag {
  background: none;
  border: none;
  color: #0066cc;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.rich-text-editor {
  display: flex;
  flex-direction: column;
  border: 1px solid #ddd;
  border-radius: 4px;
  overflow: hidden;
}

.editor-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 8px;
  background-color: #f5f5f5;
  border-bottom: 1px solid #ddd;
}

.toolbar-btn {
  background: none;
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #555;
  transition: background-color 0.2s;
}

.toolbar-btn:hover {
  background-color: #e0e0e0;
  color: #333;
}

.toolbar-divider {
  width: 1px;
  height: 24px;
  background-color: #ddd;
  margin: 0 4px;
}

.rich-text-editor textarea {
  border: none;
  padding: 12px;
  font-size: 14px;
  resize: vertical;
}

.attachments-input {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.current-attachments {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.attachment-upload {
  display: flex;
  align-items: center;
  justify-content: center;
}

.file-upload-label {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  background-color: #f0f0f0;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.file-upload-label:hover {
  background-color: #e0e0e0;
}

.file-upload-input {
  display: none;
}

.related-articles-input {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.selected-related-articles {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.checkbox-group {
  flex-direction: row;
  align-items: center;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

/* Buttons */
.btn {
  padding: 10px 16px;
  border-radius: 4px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s, border-color 0.2s;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.btn-primary {
  background-color: #0066cc;
  color: white;
  border: none;
}

.btn-primary:hover {
  background-color: #0055aa;
}

.btn-secondary {
  background-color: #f0f0f0;
  color: #333;
  border: none;
}

.btn-secondary:hover {
  background-color: #e0e0e0;
}

.btn-outline {
  background-color: transparent;
  color: #0066cc;
  border: 1px solid #0066cc;
}

.btn-outline:hover {
  background-color: #e6f0ff;
}

/* Responsive Adjustments */
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .header-actions {
    width: 100%;
  }
  
  .filters {
    flex-direction: column;
  }
  
  .filter-group {
    width: 100%;
  }
  
  .categories-grid,
  .articles-grid {
    grid-template-columns: 1fr;
  }
  
  .article-list-item {
    flex-direction: column;
  }
  
  .article-meta {
    justify-content: space-between;
  }
  
  .modal-footer {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }
  
  .form-row {
    flex-direction: column;
  }
}
</style>


