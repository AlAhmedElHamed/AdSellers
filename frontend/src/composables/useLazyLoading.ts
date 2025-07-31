/**
 * Lazy Loading Composable
 * Provides utilities for lazy loading components, images, and data
 */

import { ref, onMounted, onUnmounted, type Ref } from 'vue'

// Lazy component loading interface
export interface LazyComponentOptions {
  threshold?: number
  rootMargin?: string
  triggerOnce?: boolean
}

// Lazy data loading interface
export interface LazyDataOptions<T> {
  loader: () => Promise<T>
  dependencies?: Ref<any>[]
  immediate?: boolean
  cache?: boolean
  cacheKey?: string
}

/**
 * Composable for lazy loading components based on viewport visibility
 */
export function useLazyComponent(options: LazyComponentOptions = {}) {
  const {
    threshold = 0.1,
    rootMargin = '50px',
    triggerOnce = true
  } = options

  const isVisible = ref(false)
  const targetRef = ref<HTMLElement>()
  let observer: IntersectionObserver | null = null

  const startObserving = () => {
    if (!targetRef.value || typeof window === 'undefined') return

    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            isVisible.value = true
            
            if (triggerOnce && observer) {
              observer.disconnect()
            }
          } else if (!triggerOnce) {
            isVisible.value = false
          }
        })
      },
      {
        threshold,
        rootMargin
      }
    )

    observer.observe(targetRef.value)
  }

  const stopObserving = () => {
    if (observer) {
      observer.disconnect()
      observer = null
    }
  }

  onMounted(() => {
    startObserving()
  })

  onUnmounted(() => {
    stopObserving()
  })

  return {
    isVisible,
    targetRef,
    startObserving,
    stopObserving
  }
}

/**
 * Composable for lazy loading data
 */
export function useLazyData<T>(options: LazyDataOptions<T>) {
  const {
    loader,
    dependencies = [],
    immediate = false,
    cache = true,
    cacheKey
  } = options

  const data = ref<T>()
  const loading = ref(false)
  const error = ref<Error>()
  const loaded = ref(false)

  // Cache for storing loaded data
  const dataCache = new Map<string, T>()

  const load = async (force = false) => {
    if (loaded.value && !force) return data.value

    const key = cacheKey || loader.toString()
    
    // Check cache first
    if (cache && !force && dataCache.has(key)) {
      data.value = dataCache.get(key)
      loaded.value = true
      return data.value
    }

    loading.value = true
    error.value = undefined

    try {
      const result = await loader()
      data.value = result
      loaded.value = true

      // Cache the result
      if (cache) {
        dataCache.set(key, result)
      }

      return result
    } catch (err) {
      error.value = err as Error
      throw err
    } finally {
      loading.value = false
    }
  }

  const reload = () => load(true)

  const reset = () => {
    data.value = undefined
    loading.value = false
    error.value = undefined
    loaded.value = false
  }

  // Watch dependencies for changes
  if (dependencies.length > 0) {
    import('vue').then(({ watch }) => {
      watch(
        dependencies,
        () => {
          if (loaded.value) {
            reload()
          }
        },
        { deep: true }
      )
    })
  }

  // Load immediately if requested
  if (immediate) {
    load()
  }

  return {
    data,
    loading,
    error,
    loaded,
    load,
    reload,
    reset
  }
}

/**
 * Composable for lazy loading images
 */
export function useLazyImage(src: string, options: LazyComponentOptions = {}) {
  const { isVisible, targetRef } = useLazyComponent(options)
  const imageLoaded = ref(false)
  const imageError = ref(false)
  const imageSrc = ref('')

  // Load image when visible
  import('vue').then(({ watch }) => {
    watch(isVisible, (visible) => {
      if (visible && !imageLoaded.value && !imageError.value) {
        const img = new Image()
        
        img.onload = () => {
          imageSrc.value = src
          imageLoaded.value = true
        }
        
        img.onerror = () => {
          imageError.value = true
        }
        
        img.src = src
      }
    })
  })

  return {
    targetRef,
    imageSrc,
    imageLoaded,
    imageError,
    isVisible
  }
}

/**
 * Composable for lazy loading with intersection observer
 */
export function useIntersectionObserver(
  callback: (entries: IntersectionObserverEntry[]) => void,
  options: IntersectionObserverInit = {}
) {
  const targetRef = ref<HTMLElement>()
  let observer: IntersectionObserver | null = null

  const startObserving = () => {
    if (!targetRef.value || typeof window === 'undefined') return

    observer = new IntersectionObserver(callback, {
      threshold: 0.1,
      rootMargin: '0px',
      ...options
    })

    observer.observe(targetRef.value)
  }

  const stopObserving = () => {
    if (observer) {
      observer.disconnect()
      observer = null
    }
  }

  onMounted(() => {
    startObserving()
  })

  onUnmounted(() => {
    stopObserving()
  })

  return {
    targetRef,
    startObserving,
    stopObserving
  }
}

/**
 * Composable for lazy loading lists with pagination
 */
export function useLazyList<T>(
  loader: (page: number, limit: number) => Promise<{
    items: T[]
    total: number
    hasMore: boolean
  }>,
  options: {
    limit?: number
    threshold?: number
    rootMargin?: string
  } = {}
) {
  const {
    limit = 20,
    threshold = 0.1,
    rootMargin = '100px'
  } = options

  const items = ref<T[]>([])
  const loading = ref(false)
  const error = ref<Error>()
  const hasMore = ref(true)
  const page = ref(1)
  const total = ref(0)

  const loadMore = async () => {
    if (loading.value || !hasMore.value) return

    loading.value = true
    error.value = undefined

    try {
      const result = await loader(page.value, limit)
      
      if (page.value === 1) {
        items.value = result.items
      } else {
        items.value.push(...result.items)
      }
      
      total.value = result.total
      hasMore.value = result.hasMore
      page.value++
    } catch (err) {
      error.value = err as Error
    } finally {
      loading.value = false
    }
  }

  const reset = () => {
    items.value = []
    page.value = 1
    hasMore.value = true
    total.value = 0
    error.value = undefined
  }

  const reload = () => {
    reset()
    loadMore()
  }

  // Intersection observer for infinite scroll
  const { targetRef } = useIntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && hasMore.value && !loading.value) {
          loadMore()
        }
      })
    },
    { threshold, rootMargin }
  )

  // Load initial data
  onMounted(() => {
    loadMore()
  })

  return {
    items,
    loading,
    error,
    hasMore,
    total,
    targetRef,
    loadMore,
    reload,
    reset
  }
}

/**
 * Composable for preloading resources
 */
export function usePreloader() {
  const preloadedResources = new Set<string>()

  const preloadImage = (src: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      if (preloadedResources.has(src)) {
        resolve()
        return
      }

      const img = new Image()
      img.onload = () => {
        preloadedResources.add(src)
        resolve()
      }
      img.onerror = reject
      img.src = src
    })
  }

  const preloadImages = async (srcs: string[]): Promise<void> => {
    await Promise.all(srcs.map(preloadImage))
  }

  const preloadScript = (src: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      if (preloadedResources.has(src)) {
        resolve()
        return
      }

      const script = document.createElement('script')
      script.onload = () => {
        preloadedResources.add(src)
        resolve()
      }
      script.onerror = reject
      script.src = src
      document.head.appendChild(script)
    })
  }

  const preloadStylesheet = (href: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      if (preloadedResources.has(href)) {
        resolve()
        return
      }

      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.onload = () => {
        preloadedResources.add(href)
        resolve()
      }
      link.onerror = reject
      link.href = href
      document.head.appendChild(link)
    })
  }

  const preloadRoute = async (routeName: string) => {
    // This would integrate with Vue Router to preload route components
    try {
      const router = await import('@/router')
      const route = router.default.getRoutes().find(r => r.name === routeName)
      
      if (route && route.component) {
        // Preload the route component
        if (typeof route.component === 'function') {
          await route.component()
        }
      }
    } catch (error) {
      console.warn(`Failed to preload route: ${routeName}`, error)
    }
  }

  return {
    preloadImage,
    preloadImages,
    preloadScript,
    preloadStylesheet,
    preloadRoute,
    preloadedResources: preloadedResources as ReadonlySet<string>
  }
}

/**
 * Composable for lazy loading with retry mechanism
 */
export function useLazyWithRetry<T>(
  loader: () => Promise<T>,
  options: {
    maxRetries?: number
    retryDelay?: number
    exponentialBackoff?: boolean
  } = {}
) {
  const {
    maxRetries = 3,
    retryDelay = 1000,
    exponentialBackoff = true
  } = options

  const data = ref<T>()
  const loading = ref(false)
  const error = ref<Error>()
  const retryCount = ref(0)

  const load = async (): Promise<T | undefined> => {
    loading.value = true
    error.value = undefined

    const attemptLoad = async (attempt: number): Promise<T> => {
      try {
        const result = await loader()
        retryCount.value = 0
        return result
      } catch (err) {
        if (attempt < maxRetries) {
          const delay = exponentialBackoff 
            ? retryDelay * Math.pow(2, attempt)
            : retryDelay
          
          await new Promise(resolve => setTimeout(resolve, delay))
          retryCount.value = attempt + 1
          return attemptLoad(attempt + 1)
        } else {
          throw err
        }
      }
    }

    try {
      const result = await attemptLoad(0)
      data.value = result
      return result
    } catch (err) {
      error.value = err as Error
      throw err
    } finally {
      loading.value = false
    }
  }

  return {
    data,
    loading,
    error,
    retryCount,
    load
  }
}

export default {
  useLazyComponent,
  useLazyData,
  useLazyImage,
  useIntersectionObserver,
  useLazyList,
  usePreloader,
  useLazyWithRetry
}


