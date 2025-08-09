import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tsconfigPaths from "vite-tsconfig-paths";
import { traeBadgePlugin } from 'vite-plugin-trae-solo-badge';
import { visualizer } from 'rollup-plugin-visualizer';
import { resolve } from 'path';

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  // Load env file based on `mode` in the current working directory.
  const env = loadEnv(mode, process.cwd(), '')
  
  const isProduction = mode === 'production'
  const isDevelopment = mode === 'development'
  
  return {
    plugins: [
      react({
        // Enable React Fast Refresh in development
        fastRefresh: isDevelopment,
        // Optimize JSX in production
        jsxRuntime: 'automatic',
      }),
      traeBadgePlugin({
        variant: 'dark',
        position: 'bottom-right',
        prodOnly: true,
        clickable: true,
        clickUrl: 'https://www.trae.ai/solo?showJoin=1',
        autoTheme: true,
        autoThemeTarget: '#root'
      }), 
      tsconfigPaths(),
      // Bundle analyzer - only in production build
      isProduction && visualizer({
        filename: 'dist/bundle-analysis.html',
        open: false,
        gzipSize: true,
        brotliSize: true,
        template: 'treemap', // or 'sunburst', 'network'
      }),
    ].filter(Boolean),
    
    // Build optimizations
    build: {
      // Target modern browsers for smaller bundles
      target: 'es2020',
      
      // Enable minification
      minify: isProduction ? 'terser' : false,
      
      // Terser options for better compression
      terserOptions: isProduction ? {
        compress: {
          drop_console: true, // Remove console.log in production
          drop_debugger: true,
          pure_funcs: ['console.log', 'console.info', 'console.debug'],
        },
        mangle: {
          safari10: true,
        },
        format: {
          comments: false,
        },
      } : undefined,
      
      // Rollup options for advanced bundling
      rollupOptions: {
        // Code splitting configuration
        output: {
          // Manual chunk splitting for better caching
          manualChunks: {
            // Vendor chunks
            'react-vendor': ['react', 'react-dom'],
            'mui-vendor': ['@mui/material', '@mui/icons-material', '@mui/lab'],
            'query-vendor': ['@tanstack/react-query'],
            'router-vendor': ['react-router-dom'],
            'chart-vendor': ['recharts'],
            'date-vendor': ['date-fns'],
            
            // Feature-based chunks
            'auth': [
              './src/pages/auth/LoginPage',
              './src/pages/auth/ForgotPassword',
              './src/pages/auth/ResetPassword',
              './src/components/auth/ProtectedRoute',
            ],
            'dashboard': [
              './src/pages/Dashboard',
              './src/pages/dashboards/SuperAdminDashboard',
              './src/pages/dashboards/AdminDashboard',
              './src/pages/dashboards/TechSupportDashboard',
              './src/pages/dashboards/AgencyDashboard',
              './src/pages/dashboards/MediaBuyerDashboard',
            ],
            'campaigns': [
              './src/pages/campaigns/CampaignsList',
              './src/pages/campaigns/CampaignDetails',
            ],
            'analytics': [
              './src/pages/analytics/Analytics',
            ],
            'ai': [
              './src/pages/ai/AIAssistant',
              './src/components/ai/AutomationBuilder',
              './src/components/ai/PerformanceOptimization',
            ],
          },
          
          // Chunk file naming
          chunkFileNames: (chunkInfo) => {
            const facadeModuleId = chunkInfo.facadeModuleId
              ? chunkInfo.facadeModuleId.split('/').pop().replace('.tsx', '').replace('.ts', '')
              : 'chunk';
            return `js/[name]-[hash].js`;
          },
          
          // Asset file naming
          assetFileNames: (assetInfo) => {
            const info = assetInfo.name.split('.');
            const ext = info[info.length - 1];
            if (/png|jpe?g|svg|gif|tiff|bmp|ico/i.test(ext)) {
              return `images/[name]-[hash][extname]`;
            }
            if (/css/i.test(ext)) {
              return `css/[name]-[hash][extname]`;
            }
            return `assets/[name]-[hash][extname]`;
          },
          
          // Entry file naming
          entryFileNames: 'js/[name]-[hash].js',
        },
        
        // External dependencies (if any)
        external: [],
      },
      
      // Source map generation
      sourcemap: isDevelopment ? true : 'hidden',
      
      // Chunk size warning limit
      chunkSizeWarningLimit: 1000,
      
      // CSS code splitting
      cssCodeSplit: true,
      
      // Report compressed size
      reportCompressedSize: isProduction,
      
      // Output directory
      outDir: 'dist',
      
      // Assets directory
      assetsDir: 'assets',
      
      // Empty output directory before build
      emptyOutDir: true,
    },
    
    // Development server configuration
    server: {
      port: 5173,
      host: true, // Listen on all addresses
      open: isDevelopment, // Auto-open browser in development
      cors: true,
      proxy: {
        '/api': {
          target: env.VITE_API_URL || 'http://localhost:5000',
          changeOrigin: true,
          secure: false,
          rewrite: (path) => path.replace(/^\/api/, ''),
        }
      },
      // HMR configuration
      hmr: {
        overlay: isDevelopment,
      },
    },
    
    // Preview server configuration (for production builds)
    preview: {
      port: 4173,
      host: true,
      cors: true,
    },
    
    // Dependency optimization
    optimizeDeps: {
      // Include dependencies that should be pre-bundled
      include: [
        'react',
        'react-dom',
        'react-router-dom',
        '@mui/material',
        '@mui/icons-material',
        '@tanstack/react-query',
        'recharts',
        'date-fns',
        'zustand',
        'sonner',
      ],
      // Exclude dependencies from pre-bundling
      exclude: [],
    },
    
    // Environment variables
    define: {
      __APP_VERSION__: JSON.stringify(process.env.npm_package_version || '1.0.0'),
      __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
    },
    
    // CSS configuration
    css: {
      // CSS modules configuration
      modules: {
        localsConvention: 'camelCase',
      },
      // PostCSS configuration
      postcss: {
        plugins: [],
      },
      // CSS preprocessing
      preprocessorOptions: {},
      // Dev source map
      devSourcemap: isDevelopment,
    },
    
    // Resolve configuration
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src'),
        '@components': resolve(__dirname, 'src/components'),
        '@pages': resolve(__dirname, 'src/pages'),
        '@services': resolve(__dirname, 'src/services'),
        '@hooks': resolve(__dirname, 'src/hooks'),
        '@utils': resolve(__dirname, 'src/utils'),
        '@types': resolve(__dirname, 'src/types'),
        '@assets': resolve(__dirname, 'src/assets'),
      },
    },
    
    // ESBuild configuration
    esbuild: {
      // Drop console and debugger in production
      drop: isProduction ? ['console', 'debugger'] : [],
      // Legal comments
      legalComments: 'none',
    },
  }
})
