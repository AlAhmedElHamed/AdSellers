/**
 * Asset Optimization Utilities for AdSellers Frontend
 * Provides image compression, lazy loading, and asset management
 */

export interface ImageOptimizationOptions {
  quality?: number // 0-1, default: 0.8
  maxWidth?: number // default: 1920
  maxHeight?: number // default: 1080
  format?: 'webp' | 'jpeg' | 'png' | 'auto' // default: 'auto'
  progressive?: boolean // default: true
}

export interface LazyLoadOptions {
  rootMargin?: string // default: '50px'
  threshold?: number // default: 0.1
  placeholder?: string // placeholder image URL
  fadeIn?: boolean // default: true
  retryAttempts?: number // default: 3
}

export class AssetOptimizer {
  private static instance: AssetOptimizer
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private observer: IntersectionObserver | null = null
  private loadedImages = new Set<string>()
  private failedImages = new Set<string>()

  constructor() {
    this.canvas = document.createElement('canvas')
    this.ctx = this.canvas.getContext('2d')!
    this.initializeLazyLoading()
  }

  static getInstance(): AssetOptimizer {
    if (!AssetOptimizer.instance) {
      AssetOptimizer.instance = new AssetOptimizer()
    }
    return AssetOptimizer.instance
  }

  /**
   * Optimize image file
   */
  async optimizeImage(file: File, options: ImageOptimizationOptions = {}): Promise<Blob> {
    const {
      quality = 0.8,
      maxWidth = 1920,
      maxHeight = 1080,
      format = 'auto',
      progressive = true
    } = options

    return new Promise((resolve, reject) => {
      const img = new Image()
      
      img.onload = () => {
        try {
          // Calculate new dimensions
          const { width, height } = this.calculateOptimalDimensions(
            img.width, 
            img.height, 
            maxWidth, 
            maxHeight
          )

          // Set canvas dimensions
          this.canvas.width = width
          this.canvas.height = height

          // Draw and compress image
          this.ctx.drawImage(img, 0, 0, width, height)

          // Determine output format
          const outputFormat = this.determineOutputFormat(file.type, format)
          
          // Convert to blob
          this.canvas.toBlob(
            (blob) => {
              if (blob) {
                console.log(`Image optimized: ${file.name}`)
                console.log(`Original: ${(file.size / 1024).toFixed(2)}KB → Optimized: ${(blob.size / 1024).toFixed(2)}KB`)
                resolve(blob)
              } else {
                reject(new Error('Failed to optimize image'))
              }
            },
            outputFormat,
            quality
          )
        } catch (error) {
          reject(error)
        }
      }

      img.onerror = () => {
        reject(new Error('Failed to load image for optimization'))
      }

      img.src = URL.createObjectURL(file)
    })
  }

  /**
   * Batch optimize multiple images
   */
  async optimizeImages(
    files: File[], 
    options: ImageOptimizationOptions = {},
    onProgress?: (progress: number, current: number, total: number) => void
  ): Promise<Blob[]> {
    const results: Blob[] = []
    
    for (let i = 0; i < files.length; i++) {
      try {
        const optimized = await this.optimizeImage(files[i], options)
        results.push(optimized)
        
        if (onProgress) {
          onProgress(((i + 1) / files.length) * 100, i + 1, files.length)
        }
      } catch (error) {
        console.error(`Failed to optimize image ${files[i].name}:`, error)
        // Add original file as fallback
        results.push(files[i])
      }
    }

    return results
  }

  /**
   * Generate responsive image srcset
   */
  generateSrcSet(baseUrl: string, breakpoints: number[] = [480, 768, 1024, 1440, 1920]): string {
    return breakpoints
      .map(width => `${this.addImageParams(baseUrl, { w: width })} ${width}w`)
      .join(', ')
  }

  /**
   * Generate responsive image sizes attribute
   */
  generateSizes(breakpoints: Array<{ media: string; size: string }>): string {
    const sizeRules = breakpoints.map(bp => `${bp.media} ${bp.size}`)
    sizeRules.push('100vw') // fallback
    return sizeRules.join(', ')
  }

  /**
   * Initialize lazy loading
   */
  private initializeLazyLoading(options: LazyLoadOptions = {}): void {
    const {
      rootMargin = '50px',
      threshold = 0.1
    } = options

    if ('IntersectionObserver' in window) {
      this.observer = new IntersectionObserver(
        this.handleIntersection.bind(this),
        { rootMargin, threshold }
      )
    }
  }

  /**
   * Add lazy loading to image element
   */
  addLazyLoading(img: HTMLImageElement, options: LazyLoadOptions = {}): void {
    const {
      placeholder = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2VlZSIvPjwvc3ZnPg==',
      fadeIn = true,
      retryAttempts = 3
    } = options

    // Store original src
    const originalSrc = img.src || img.dataset.src
    if (!originalSrc) return

    // Set placeholder
    img.src = placeholder
    img.dataset.src = originalSrc
    img.dataset.retryAttempts = retryAttempts.toString()

    // Add fade-in class if enabled
    if (fadeIn) {
      img.classList.add('lazy-fade')
    }

    // Add to observer
    if (this.observer) {
      this.observer.observe(img)
    } else {
      // Fallback for browsers without IntersectionObserver
      this.loadImage(img, options)
    }
  }

  /**
   * Handle intersection observer callback
   */
  private handleIntersection(entries: IntersectionObserverEntry[]): void {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target as HTMLImageElement
        this.loadImage(img)
        this.observer?.unobserve(img)
      }
    })
  }

  /**
   * Load image with retry logic
   */
  private async loadImage(img: HTMLImageElement, options: LazyLoadOptions = {}): Promise<void> {
    const originalSrc = img.dataset.src
    if (!originalSrc || this.loadedImages.has(originalSrc)) return

    const retryAttempts = parseInt(img.dataset.retryAttempts || '3')
    let attempts = 0

    const attemptLoad = (): Promise<void> => {
      return new Promise((resolve, reject) => {
        const tempImg = new Image()
        
        tempImg.onload = () => {
          img.src = originalSrc
          img.classList.add('lazy-loaded')
          this.loadedImages.add(originalSrc)
          
          // Trigger fade-in animation
          if (img.classList.contains('lazy-fade')) {
            img.style.opacity = '1'
          }
          
          resolve()
        }

        tempImg.onerror = () => {
          attempts++
          if (attempts < retryAttempts) {
            // Retry with exponential backoff
            setTimeout(() => {
              attemptLoad().then(resolve).catch(reject)
            }, Math.pow(2, attempts) * 1000)
          } else {
            this.failedImages.add(originalSrc)
            img.classList.add('lazy-error')
            reject(new Error(`Failed to load image after ${retryAttempts} attempts`))
          }
        }

        tempImg.src = originalSrc
      })
    }

    try {
      await attemptLoad()
    } catch (error) {
      console.error('Image loading failed:', originalSrc, error)
    }
  }

  /**
   * Preload critical images
   */
  preloadImages(urls: string[]): Promise<void[]> {
    return Promise.all(
      urls.map(url => this.preloadImage(url))
    )
  }

  /**
   * Preload single image
   */
  preloadImage(url: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.loadedImages.has(url)) {
        resolve()
        return
      }

      const img = new Image()
      img.onload = () => {
        this.loadedImages.add(url)
        resolve()
      }
      img.onerror = reject
      img.src = url
    })
  }

  /**
   * Calculate optimal image dimensions
   */
  private calculateOptimalDimensions(
    originalWidth: number,
    originalHeight: number,
    maxWidth: number,
    maxHeight: number
  ): { width: number; height: number } {
    let { width, height } = { width: originalWidth, height: originalHeight }

    // Calculate scaling factor
    const widthRatio = maxWidth / width
    const heightRatio = maxHeight / height
    const ratio = Math.min(widthRatio, heightRatio, 1) // Don't upscale

    width = Math.round(width * ratio)
    height = Math.round(height * ratio)

    return { width, height }
  }

  /**
   * Determine optimal output format
   */
  private determineOutputFormat(originalType: string, preferredFormat: string): string {
    if (preferredFormat !== 'auto') {
      return `image/${preferredFormat}`
    }

    // Check WebP support
    if (this.supportsWebP()) {
      return 'image/webp'
    }

    // Fallback to original format or JPEG
    return originalType === 'image/png' ? 'image/png' : 'image/jpeg'
  }

  /**
   * Check WebP support
   */
  private supportsWebP(): boolean {
    const canvas = document.createElement('canvas')
    canvas.width = 1
    canvas.height = 1
    return canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0
  }

  /**
   * Add image transformation parameters to URL
   */
  private addImageParams(url: string, params: Record<string, any>): string {
    const urlObj = new URL(url, window.location.origin)
    Object.entries(params).forEach(([key, value]) => {
      urlObj.searchParams.set(key, value.toString())
    })
    return urlObj.toString()
  }

  /**
   * Get optimization statistics
   */
  getStats(): {
    loadedImages: number
    failedImages: number
    cacheHitRate: number
  } {
    const total = this.loadedImages.size + this.failedImages.size
    return {
      loadedImages: this.loadedImages.size,
      failedImages: this.failedImages.size,
      cacheHitRate: total > 0 ? (this.loadedImages.size / total) * 100 : 0
    }
  }

  /**
   * Clear image cache
   */
  clearCache(): void {
    this.loadedImages.clear()
    this.failedImages.clear()
  }
}

// CSS for lazy loading animations
export const lazyLoadingCSS = `
.lazy-fade {
  opacity: 0;
  transition: opacity 0.3s ease-in-out;
}

.lazy-loaded {
  opacity: 1;
}

.lazy-error {
  background-color: #f5f5f5;
  background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23ccc'%3e%3cpath d='M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z'/%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: center;
  background-size: 48px 48px;
}

/* Responsive image utilities */
.img-responsive {
  max-width: 100%;
  height: auto;
}

.img-cover {
  object-fit: cover;
}

.img-contain {
  object-fit: contain;
}
`

// Create singleton instance
export const assetOptimizer = AssetOptimizer.getInstance()

// Utility functions
export const ImageUtils = {
  /**
   * Convert file to base64
   */
  fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
  },

  /**
   * Get image dimensions
   */
  getImageDimensions(file: File): Promise<{ width: number; height: number }> {
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () => {
        resolve({ width: img.width, height: img.height })
        URL.revokeObjectURL(img.src)
      }
      img.onerror = reject
      img.src = URL.createObjectURL(file)
    })
  },

  /**
   * Validate image file
   */
  validateImage(file: File, options: {
    maxSize?: number // in bytes
    allowedTypes?: string[]
    maxDimensions?: { width: number; height: number }
  } = {}): Promise<boolean> {
    const {
      maxSize = 10 * 1024 * 1024, // 10MB
      allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
      maxDimensions
    } = options

    return new Promise(async (resolve, reject) => {
      try {
        // Check file size
        if (file.size > maxSize) {
          reject(new Error(`File size exceeds limit (${(maxSize / 1024 / 1024).toFixed(1)}MB)`))
          return
        }

        // Check file type
        if (!allowedTypes.includes(file.type)) {
          reject(new Error(`File type not allowed. Allowed types: ${allowedTypes.join(', ')}`))
          return
        }

        // Check dimensions if specified
        if (maxDimensions) {
          const dimensions = await this.getImageDimensions(file)
          if (dimensions.width > maxDimensions.width || dimensions.height > maxDimensions.height) {
            reject(new Error(`Image dimensions exceed limit (${maxDimensions.width}x${maxDimensions.height})`))
            return
          }
        }

        resolve(true)
      } catch (error) {
        reject(error)
      }
    })
  },

  /**
   * Generate image thumbnail
   */
  generateThumbnail(file: File, size: number = 150): Promise<Blob> {
    return assetOptimizer.optimizeImage(file, {
      maxWidth: size,
      maxHeight: size,
      quality: 0.8,
      format: 'jpeg'
    })
  }
}

// Auto-inject CSS
if (typeof document !== 'undefined') {
  const style = document.createElement('style')
  style.textContent = lazyLoadingCSS
  document.head.appendChild(style)
}
