import { useApi } from '@/plugins/api'
import type { ApiResponse, PaginatedResponse } from '@/types/api'

// Types
export interface Article {
  id: string
  title: string
  slug: string
  content: string
  excerpt: string
  categoryId: string
  category: ArticleCategory
  tags: string[]
  status: 'draft' | 'published' | 'archived'
  visibility: 'public' | 'private' | 'internal'
  authorId: string
  author: {
    id: string
    name: string
    email: string
    avatar?: string
  }
  views: number
  likes: number
  dislikes: number
  helpful: number
  notHelpful: number
  attachments: ArticleAttachment[]
  relatedArticles: string[]
  seoMetadata: {
    metaTitle?: string
    metaDescription?: string
    keywords?: string[]
  }
  publishedAt?: string
  createdAt: string
  updatedAt: string
}

export interface ArticleCategory {
  id: string
  name: string
  slug: string
  description: string
  icon?: string
  color?: string
  parentId?: string
  children?: ArticleCategory[]
  articlesCount: number
  isVisible: boolean
  sortOrder: number
  createdAt: string
}

export interface ArticleAttachment {
  id: string
  filename: string
  originalName: string
  mimeType: string
  size: number
  url: string
  thumbnailUrl?: string
  uploadedBy: string
  createdAt: string
}

export interface ArticleFeedback {
  id: string
  articleId: string
  userId?: string
  type: 'helpful' | 'not_helpful' | 'like' | 'dislike'
  comment?: string
  email?: string
  createdAt: string
}

export interface SearchResult {
  id: string
  title: string
  excerpt: string
  content: string
  category: string
  url: string
  score: number
  highlights: {
    title?: string[]
    content?: string[]
  }
}

export interface ArticleFilter {
  categoryId?: string
  status?: string[]
  visibility?: string[]
  authorId?: string
  tags?: string[]
  dateRange?: {
    start: string
    end: string
  }
  search?: string
}

export interface KnowledgeBaseStats {
  totalArticles: number
  publishedArticles: number
  draftArticles: number
  totalViews: number
  totalCategories: number
  avgRating: number
  popularArticles: Article[]
  recentArticles: Article[]
  topCategories: ArticleCategory[]
}

class KnowledgeBaseService {
  private api = useApi()

  // Article Management
  async getArticles(
    page: number = 1,
    limit: number = 20,
    filter?: ArticleFilter
  ): Promise<PaginatedResponse<Article>> {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString()
    })

    if (filter) {
      if (filter.categoryId) params.append('categoryId', filter.categoryId)
      if (filter.status?.length) params.append('status', filter.status.join(','))
      if (filter.visibility?.length) params.append('visibility', filter.visibility.join(','))
      if (filter.authorId) params.append('authorId', filter.authorId)
      if (filter.tags?.length) params.append('tags', filter.tags.join(','))
      if (filter.search) params.append('search', filter.search)
      if (filter.dateRange) {
        params.append('startDate', filter.dateRange.start)
        params.append('endDate', filter.dateRange.end)
      }
    }

    return this.api.get<PaginatedResponse<Article>>(`/api/v1/knowledge-base/articles?${params}`)
  }

  async getArticle(id: string): Promise<Article> {
    const article = await this.api.get<Article>(`/api/v1/knowledge-base/articles/${id}`)
    // Track view
    this.trackView(id)
    return article
  }

  async getArticleBySlug(slug: string): Promise<Article> {
    const article = await this.api.get<Article>(`/api/v1/knowledge-base/articles/slug/${slug}`)
    // Track view
    this.trackView(article.id)
    return article
  }

  async createArticle(data: {
    title: string
    content: string
    excerpt?: string
    categoryId: string
    tags?: string[]
    status?: string
    visibility?: string
    seoMetadata?: any
    attachments?: File[]
  }): Promise<Article> {
    const formData = new FormData()
    formData.append('title', data.title)
    formData.append('content', data.content)
    formData.append('categoryId', data.categoryId)
    
    if (data.excerpt) formData.append('excerpt', data.excerpt)
    if (data.status) formData.append('status', data.status)
    if (data.visibility) formData.append('visibility', data.visibility)
    if (data.tags?.length) formData.append('tags', JSON.stringify(data.tags))
    if (data.seoMetadata) formData.append('seoMetadata', JSON.stringify(data.seoMetadata))

    if (data.attachments?.length) {
      data.attachments.forEach((file, index) => {
        formData.append(`attachments[${index}]`, file)
      })
    }

    return this.api.post<Article>('/api/v1/knowledge-base/articles', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  }

  async updateArticle(id: string, data: Partial<Article>): Promise<Article> {
    return this.api.patch<Article>(`/api/v1/knowledge-base/articles/${id}`, data)
  }

  async deleteArticle(id: string): Promise<void> {
    await this.api.delete(`/api/v1/knowledge-base/articles/${id}`)
  }

  async publishArticle(id: string): Promise<Article> {
    return this.api.patch<Article>(`/api/v1/knowledge-base/articles/${id}/publish`)
  }

  async unpublishArticle(id: string): Promise<Article> {
    return this.api.patch<Article>(`/api/v1/knowledge-base/articles/${id}/unpublish`)
  }

  async duplicateArticle(id: string): Promise<Article> {
    return this.api.post<Article>(`/api/v1/knowledge-base/articles/${id}/duplicate`)
  }

  // Category Management
  async getCategories(): Promise<ArticleCategory[]> {
    return this.api.get<ArticleCategory[]>('/api/v1/knowledge-base/categories')
  }

  async getCategory(id: string): Promise<ArticleCategory> {
    return this.api.get<ArticleCategory>(`/api/v1/knowledge-base/categories/${id}`)
  }

  async createCategory(data: {
    name: string
    description: string
    icon?: string
    color?: string
    parentId?: string
  }): Promise<ArticleCategory> {
    return this.api.post<ArticleCategory>('/api/v1/knowledge-base/categories', data)
  }

  async updateCategory(id: string, data: Partial<ArticleCategory>): Promise<ArticleCategory> {
    return this.api.patch<ArticleCategory>(`/api/v1/knowledge-base/categories/${id}`, data)
  }

  async deleteCategory(id: string): Promise<void> {
    await this.api.delete(`/api/v1/knowledge-base/categories/${id}`)
  }

  async reorderCategories(categoryIds: string[]): Promise<void> {
    await this.api.patch('/api/v1/knowledge-base/categories/reorder', { categoryIds })
  }

  // Search
  async search(query: string, options?: {
    categoryId?: string
    limit?: number
    includeContent?: boolean
  }): Promise<SearchResult[]> {
    const params = new URLSearchParams({ q: query })
    
    if (options?.categoryId) params.append('categoryId', options.categoryId)
    if (options?.limit) params.append('limit', options.limit.toString())
    if (options?.includeContent) params.append('includeContent', 'true')

    return this.api.get<SearchResult[]>(`/api/v1/knowledge-base/search?${params}`)
  }

  async getSearchSuggestions(query: string): Promise<string[]> {
    return this.api.get<string[]>(`/api/v1/knowledge-base/search/suggestions?q=${query}`)
  }

  async getPopularSearches(limit: number = 10): Promise<{ query: string; count: number }[]> {
    return this.api.get(`/api/v1/knowledge-base/search/popular?limit=${limit}`)
  }

  // Feedback
  async submitFeedback(articleId: string, data: {
    type: 'helpful' | 'not_helpful' | 'like' | 'dislike'
    comment?: string
    email?: string
  }): Promise<void> {
    await this.api.post(`/api/v1/knowledge-base/articles/${articleId}/feedback`, data)
  }

  async getFeedback(articleId: string): Promise<ArticleFeedback[]> {
    return this.api.get<ArticleFeedback[]>(`/api/v1/knowledge-base/articles/${articleId}/feedback`)
  }

  // Analytics
  async trackView(articleId: string): Promise<void> {
    try {
      await this.api.post(`/api/v1/knowledge-base/articles/${articleId}/view`)
    } catch (error) {
      // Silently fail for analytics
      // Failed to track article view
    }
  }

  async getStats(): Promise<KnowledgeBaseStats> {
    return this.api.get<KnowledgeBaseStats>('/api/v1/knowledge-base/stats')
  }

  async getArticleStats(articleId: string): Promise<{
    views: number
    likes: number
    dislikes: number
    helpful: number
    notHelpful: number
    rating: number
    viewsOverTime: { date: string; views: number }[]
  }> {
    return this.api.get(`/api/v1/knowledge-base/articles/${articleId}/stats`)
  }

  // Related Articles
  async getRelatedArticles(articleId: string, limit: number = 5): Promise<Article[]> {
    return this.api.get<Article[]>(`/api/v1/knowledge-base/articles/${articleId}/related?limit=${limit}`)
  }

  async updateRelatedArticles(articleId: string, relatedIds: string[]): Promise<void> {
    await this.api.patch(`/api/v1/knowledge-base/articles/${articleId}/related`, { relatedIds })
  }

  // Attachments
  async uploadAttachment(articleId: string, file: File): Promise<ArticleAttachment> {
    const formData = new FormData()
    formData.append('file', file)

    return this.api.post<ArticleAttachment>(
      `/api/v1/knowledge-base/articles/${articleId}/attachments`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    )
  }

  async deleteAttachment(articleId: string, attachmentId: string): Promise<void> {
    await this.api.delete(`/api/v1/knowledge-base/articles/${articleId}/attachments/${attachmentId}`)
  }

  async downloadAttachment(articleId: string, attachmentId: string): Promise<void> {
    await this.api.download(`/api/v1/knowledge-base/articles/${articleId}/attachments/${attachmentId}/download`)
  }

  // Bulk Operations
  async bulkUpdateArticles(articleIds: string[], updates: {
    status?: string
    categoryId?: string
    visibility?: string
    tags?: string[]
  }): Promise<void> {
    await this.api.patch('/api/v1/knowledge-base/articles/bulk', {
      articleIds,
      updates
    })
  }

  async bulkDeleteArticles(articleIds: string[]): Promise<void> {
    await this.api.delete('/api/v1/knowledge-base/articles/bulk', {
      data: { articleIds }
    })
  }

  // Import/Export
  async exportArticles(filter?: ArticleFilter, format: 'json' | 'csv' | 'pdf' = 'json'): Promise<void> {
    const params = new URLSearchParams({ format })
    
    if (filter) {
      if (filter.categoryId) params.append('categoryId', filter.categoryId)
      if (filter.status?.length) params.append('status', filter.status.join(','))
      if (filter.dateRange) {
        params.append('startDate', filter.dateRange.start)
        params.append('endDate', filter.dateRange.end)
      }
    }

    await this.api.download(`/api/v1/knowledge-base/export?${params}`)
  }

  async importArticles(file: File, options?: {
    categoryId?: string
    status?: string
    overwrite?: boolean
  }): Promise<{ imported: number; errors: string[] }> {
    const formData = new FormData()
    formData.append('file', file)
    
    if (options?.categoryId) formData.append('categoryId', options.categoryId)
    if (options?.status) formData.append('status', options.status)
    if (options?.overwrite) formData.append('overwrite', options.overwrite.toString())

    return this.api.post('/api/v1/knowledge-base/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  }

  // Templates
  async getTemplates(): Promise<{ id: string; name: string; content: string }[]> {
    return this.api.get('/api/v1/knowledge-base/templates')
  }

  async createTemplate(data: { name: string; content: string }): Promise<void> {
    await this.api.post('/api/v1/knowledge-base/templates', data)
  }

  // Utility Methods
  generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim()
  }

  getStatusColor(status: string): string {
    const colors = {
      draft: 'secondary',
      published: 'success',
      archived: 'warning'
    }
    return colors[status as keyof typeof colors] || 'secondary'
  }

  getVisibilityIcon(visibility: string): string {
    const icons = {
      public: 'fas fa-globe',
      private: 'fas fa-lock',
      internal: 'fas fa-users'
    }
    return icons[visibility as keyof typeof icons] || 'fas fa-eye'
  }

  formatReadingTime(content: string): string {
    const wordsPerMinute = 200
    const wordCount = content.split(/\s+/).length
    const minutes = Math.ceil(wordCount / wordsPerMinute)
    return `${minutes} min read`
  }

  extractExcerpt(content: string, length: number = 160): string {
    // Remove HTML tags and extract plain text
    const plainText = content.replace(/<[^>]*>/g, '').trim()
    return plainText.length > length ? plainText.substring(0, length) + '...' : plainText
  }

  highlightSearchTerms(text: string, query: string): string {
    if (!query) return text
    
    const regex = new RegExp(`(${query})`, 'gi')
    return text.replace(regex, '<mark>$1</mark>')
  }

  calculateRating(helpful: number, notHelpful: number): number {
    const total = helpful + notHelpful
    return total > 0 ? Math.round((helpful / total) * 100) : 0
  }

  buildBreadcrumb(category: ArticleCategory, categories: ArticleCategory[]): ArticleCategory[] {
    const breadcrumb: ArticleCategory[] = []
    let current = category
    
    while (current) {
      breadcrumb.unshift(current)
      current = categories.find(c => c.id === current.parentId) as ArticleCategory
    }
    
    return breadcrumb
  }
}

// Singleton instance
export const knowledgeBaseService = new KnowledgeBaseService()

// Composable for Vue components
export function useKnowledgeBase() {
  return {
    knowledgeBaseService,
    generateSlug: knowledgeBaseService.generateSlug,
    getStatusColor: knowledgeBaseService.getStatusColor,
    getVisibilityIcon: knowledgeBaseService.getVisibilityIcon,
    formatReadingTime: knowledgeBaseService.formatReadingTime,
    extractExcerpt: knowledgeBaseService.extractExcerpt,
    highlightSearchTerms: knowledgeBaseService.highlightSearchTerms,
    calculateRating: knowledgeBaseService.calculateRating,
    buildBreadcrumb: knowledgeBaseService.buildBreadcrumb
  }
}

export default knowledgeBaseService


