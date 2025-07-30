import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    AutoImport({
      imports: [
        'vue',
        'vue-router',
        'pinia',
        '@vueuse/core',
        '@vueuse/head'
      ],
      dts: true,
      eslintrc: {
        enabled: true
      }
    }),
    Components({
      dts: true
    })
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@assets': resolve(__dirname, 'src/assets'),
      '@components': resolve(__dirname, 'src/components'),
      '@views': resolve(__dirname, 'src/views'),
      '@stores': resolve(__dirname, 'src/stores'),
      '@utils': resolve(__dirname, 'src/utils'),
      '@services': resolve(__dirname, 'src/services'),
      '@types': resolve(__dirname, 'src/types'),
      '@layouts': resolve(__dirname, 'src/layouts'),
      '@plugins': resolve(__dirname, 'src/plugins'),
      // Removed Vuxy alias - migrating to CoreUI
    }
  },
  css: {
    postcss: './postcss.config.js',
    preprocessorOptions: {
      scss: {
        silenceDeprecations: ['legacy-js-api', 'import']
      }
    }
  },
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false
      },
      '/socket.io': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        ws: true
      }
    }
  },
  build: {
    outDir: 'dist',
    sourcemap: process.env.NODE_ENV !== 'production',
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: process.env.NODE_ENV === 'production',
        drop_debugger: process.env.NODE_ENV === 'production',
        pure_funcs: process.env.NODE_ENV === 'production' ? ['console.log', 'console.info', 'console.debug'] : [],
        passes: 2
      },
      mangle: {
        safari10: true
      },
      format: {
        comments: false
      }
    },
    rollupOptions: {
      output: {
        manualChunks: {
          // Core Vue ecosystem
          'vue-vendor': ['vue', 'vue-router', 'pinia'],
          
          // UI Framework
          'ui-framework': ['bootstrap', '@popperjs/core', 'perfect-scrollbar'],
          
          // Charts and visualization
          'charts': ['apexcharts', 'vue3-apexcharts', 'chart.js', 'vue-chartjs'],
          
          // Utilities and helpers
          'utils': ['axios', '@vueuse/core', 'moment', 'sweetalert2'],
          
          // Campaign management components
          'campaign-modules': [
            './src/views/campaigns/Campaigns.vue',
            './src/views/campaigns/CampaignCreate.vue',
            './src/views/campaigns/CampaignEdit.vue',
            './src/views/campaigns/CampaignAnalytics.vue',
            './src/views/campaigns/ABTestingDashboard.vue'
          ],
          
          // Lead management components
          'lead-modules': [
            './src/views/leads/Leads.vue',
            './src/views/leads/LeadView.vue',
            './src/views/leads/LeadFormBuilder.vue',
            './src/views/leads/LeadQualificationEngine.vue',
            './src/views/leads/CRMIntegration.vue'
          ],
          
          // Social media and integrations
          'integration-modules': [
            './src/views/integrations/SocialMediaIntegrations.vue',
            './src/services/socialMediaService.ts',
            './src/services/leadCaptureService.ts'
          ],
          
          // Admin and team management
          'admin-modules': [
            './src/views/admin/Dashboard.vue',
            './src/views/admin/Users.vue',
            './src/views/admin/Teams.vue',
            './src/views/team/Team.vue',
            './src/views/team/TeamSettings.vue'
          ]
        },
        
        // Optimize chunk file names
        chunkFileNames: (chunkInfo) => {
          const facadeModuleId = chunkInfo.facadeModuleId
          if (facadeModuleId) {
            return `js/[name]-[hash].js`
          }
          return `js/chunk-[hash].js`
        },
        
        // Optimize asset file names
        assetFileNames: (assetInfo) => {
          if (!assetInfo.name) return `assets/[name]-[hash][extname]`
          
          const info = assetInfo.name.split('.')
          const ext = info[info.length - 1]
          if (/png|jpe?g|svg|gif|tiff|bmp|ico/i.test(ext)) {
            return `img/[name]-[hash][extname]`
          }
          if (/css/i.test(ext)) {
            return `css/[name]-[hash][extname]`
          }
          return `assets/[name]-[hash][extname]`
        }
      }
    },
    
    // Chunk size warnings
    chunkSizeWarningLimit: 1000,
    
    // Enable CSS code splitting for better caching
    cssCodeSplit: true,
    
    // CommonJS options
    commonjsOptions: {
      include: [/node_modules/],
      transformMixedEsModules: true
    },
    
    // Target modern browsers for smaller bundles
    target: 'esnext',
    modulePreload: {
      polyfill: false
    },
    
    // Inline small assets
    assetsInlineLimit: 4096,
    
    // Additional optimizations for production
    reportCompressedSize: false, // Faster builds
    emptyOutDir: true,
    
    // Experimental features
    experimental: {
      renderBuiltUrl(filename, { hostType }) {
        if (hostType === 'js') {
          return { js: `/${filename}` }
        } else {
          return { relative: true }
        }
      }
    }
  },
  define: {
    __VUE_OPTIONS_API__: true,
    __VUE_PROD_DEVTOOLS__: false
  }
})
