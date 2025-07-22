import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'
import { visualizer } from 'rollup-plugin-visualizer'
import { splitVendorChunkPlugin } from 'vite'

/**
 * Optimized Vite Configuration for Performance
 * Implements code splitting, bundle optimization, and asset optimization
 */
export default defineConfig({
  plugins: [
    vue(),
    splitVendorChunkPlugin(),
    // Bundle analyzer - generates stats.html
    visualizer({
      filename: 'dist/stats.html',
      open: true,
      gzipSize: true,
      brotliSize: true,
    }),
  ],

  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },

  // Build optimizations
  build: {
    // Enable source maps for production debugging
    sourcemap: true,
    
    // Optimize chunk size
    chunkSizeWarningLimit: 1000,
    
    // Advanced rollup options
    rollupOptions: {
      // Manual chunk splitting for better caching
      output: {
        manualChunks: {
          // Vendor chunks
          'vendor-vue': ['vue', 'vue-router', 'pinia'],
          'vendor-ui': ['bootstrap', '@popperjs/core'],
          'vendor-utils': ['axios', 'lodash-es', 'date-fns'],
          'vendor-icons': ['@fortawesome/fontawesome-free'],
          'vendor-charts': ['chart.js', 'vue-chartjs'],
          
          // Feature-based chunks
          'auth': [
            './src/views/auth/Login.vue',
            './src/views/auth/Register.vue',
            './src/views/auth/ForgotPassword.vue',
            './src/views/auth/ResetPassword.vue',
            './src/views/auth/TwoFactorAuth.vue',
            './src/views/auth/VerifyEmail.vue',
          ],
          
          'campaigns': [
            './src/views/campaigns/CampaignDashboard.vue',
            './src/views/campaigns/CampaignAnalytics.vue',
            './src/views/campaigns/ABTestingDashboard.vue',
            './src/components/campaigns/CampaignCard.vue',
            './src/components/campaigns/CreateCampaignModal.vue',
          ],
          
          'leads': [
            './src/views/leads/LeadDashboard.vue',
            './src/views/leads/LeadDetail.vue',
            './src/views/leads/LeadFormBuilder.vue',
            './src/views/leads/LeadQualificationEngine.vue',
            './src/views/leads/CRMIntegration.vue',
          ],
          
          'analytics': [
            './src/views/analytics/AnalyticsDashboard.vue',
            './src/views/analytics/AdvancedDashboard.vue',
            './src/views/analytics/ReportBuilder.vue',
          ],
          
          'support': [
            './src/views/support/SupportTickets.vue',
            './src/views/support/TicketDetails.vue',
            './src/views/support/KnowledgeBase.vue',
            './src/views/support/ArticleView.vue',
            './src/views/support/LiveChatWidget.vue',
            './src/views/support/ChatManagement.vue',
            './src/views/support/MessageHistory.vue',
            './src/views/support/AdminTickets.vue',
            './src/views/support/SupportAnalytics.vue',
            './src/views/support/AgentPerformance.vue',
            './src/views/support/SLAManagement.vue',
            './src/views/support/SupportIntegrations.vue',
            './src/views/support/SupportSettings.vue',
          ],
          
          'billing': [
            './src/views/billing/PaymentManagement.vue',
            './src/views/billing/WalletSystem.vue',
            './src/views/billing/FinancialReporting.vue',
          ],
          
          'profile': [
            './src/views/profile/ProfileView.vue',
            './src/components/profile/ProfileGeneral.vue',
            './src/components/profile/ProfileSecurity.vue',
            './src/components/profile/ProfileNotifications.vue',
            './src/components/profile/ProfilePreferences.vue',
            './src/components/profile/ProfileSessions.vue',
            './src/components/profile/ProfileDangerZone.vue',
          ],
          
          'integrations': [
            './src/views/integrations/SocialMediaIntegrations.vue',
          ],
        },
        
        // Optimize chunk naming
        chunkFileNames: (chunkInfo) => {
          const facadeModuleId = chunkInfo.facadeModuleId
          if (facadeModuleId) {
            if (facadeModuleId.includes('node_modules')) {
              return 'vendor/[name]-[hash].js'
            }
            if (facadeModuleId.includes('views')) {
              return 'views/[name]-[hash].js'
            }
            if (facadeModuleId.includes('components')) {
              return 'components/[name]-[hash].js'
            }
          }
          return 'chunks/[name]-[hash].js'
        },
        
        // Optimize asset naming
        assetFileNames: (assetInfo) => {
          const info = assetInfo.name?.split('.') || []
          const ext = info[info.length - 1]
          
          if (/png|jpe?g|svg|gif|tiff|bmp|ico/i.test(ext)) {
            return 'assets/images/[name]-[hash].[ext]'
          }
          if (/woff2?|eot|ttf|otf/i.test(ext)) {
            return 'assets/fonts/[name]-[hash].[ext]'
          }
          return 'assets/[name]-[hash].[ext]'
        },
      },
      
      // External dependencies (CDN)
      external: [
        // Uncomment to use CDN versions
        // 'vue',
        // 'vue-router',
        // 'axios',
      ],
    },
    
    // Minification options
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
        pure_funcs: ['console.log', 'console.info', 'console.debug'],
      },
      format: {
        comments: false,
      },
    },
    
    // CSS code splitting
    cssCodeSplit: true,
    
    // Asset inlining threshold
    assetsInlineLimit: 4096, // 4KB
  },

  // Development server optimizations
  server: {
    // Enable HTTP/2
    https: false,
    
    // Optimize HMR
    hmr: {
      overlay: true,
    },
    
    // Pre-bundle dependencies
    force: false,
  },

  // Dependency optimization
  optimizeDeps: {
    // Include dependencies that should be pre-bundled
    include: [
      'vue',
      'vue-router',
      'pinia',
      'axios',
      'bootstrap',
      '@popperjs/core',
      'chart.js',
      'vue-chartjs',
      'date-fns',
      'lodash-es',
    ],
    
    // Exclude dependencies from pre-bundling
    exclude: [
      // Large dependencies that benefit from lazy loading
    ],
  },

  // CSS optimizations
  css: {
    // Enable CSS modules
    modules: {
      localsConvention: 'camelCase',
    },
    
    // PostCSS configuration
    postcss: {
      plugins: [
        // Add autoprefixer and other PostCSS plugins
      ],
    },
    
    // CSS preprocessing options
    preprocessorOptions: {
      scss: {
        additionalData: `
          @import "@/assets/scss/variables.scss";
          @import "@/assets/scss/mixins.scss";
        `,
      },
    },
  },

  // Enable experimental features
  experimental: {
    // Enable build optimizations
    renderBuiltUrl: (filename, { hostType }) => {
      if (hostType === 'js') {
        return { js: `/${filename}` }
      } else {
        return { css: `/${filename}` }
      }
    },
  },

  // Environment variables
  define: {
    __VUE_OPTIONS_API__: true,
    __VUE_PROD_DEVTOOLS__: false,
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: false,
  },

  // Worker optimizations
  worker: {
    format: 'es',
    plugins: [
      // Add worker-specific plugins
    ],
  },

  // Preview server configuration
  preview: {
    port: 4173,
    strictPort: true,
    cors: true,
  },
})
