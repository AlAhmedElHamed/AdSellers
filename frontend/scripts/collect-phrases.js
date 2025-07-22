#!/usr/bin/env node

/**
 * Phrase Collection Script for i18n
 * Scans all Vue, TypeScript, and JavaScript files to extract hardcoded text phrases
 * that need to be translated.
 */

const fs = require('fs')
const path = require('path')
const glob = require('glob')

// Configuration
const SOURCE_DIR = path.join(__dirname, '../src')
const OUTPUT_FILE = path.join(__dirname, '../src/locales/collected-phrases.json')

// Patterns to match text that should be translated
const TEXT_PATTERNS = [
  // Template literals and strings in templates
  /(?:title|placeholder|label|aria-label|alt)=["']([^"']+)["']/gi,
  // Text content in templates
  />([^<>{}\s][^<>{}]*[^<>{}\s])</gi,
  // String literals in JavaScript/TypeScript
  /(?:title|message|label|placeholder|text|name|description):\s*["']([^"']+)["']/gi,
  // Notification messages
  /(?:success|error|info|warning|message)\s*\(\s*["']([^"']+)["']/gi,
  // Console.log messages (for debugging)
  /console\.(?:log|warn|error)\s*\(\s*["']([^"']+)["']/gi,
  // Alert and confirm messages
  /(?:alert|confirm)\s*\(\s*["']([^"']+)["']/gi,
  // Validation messages
  /(?:required|invalid|error):\s*["']([^"']+)["']/gi
]

// Patterns to ignore (already translated or not user-facing)
const IGNORE_PATTERNS = [
  /^\$t\(/,           // Already using i18n
  /^[a-z_]+$/,        // Variable names
  /^[A-Z_]+$/,        // Constants
  /^\d+$/,            // Numbers only
  /^[#@]/,            // CSS selectors, decorators
  /^http/,            // URLs
  /^\/[^\/]/,         // File paths
  /^[a-f0-9-]{8,}/,   // UUIDs, hashes
  /^[A-Z]{2,}$/,      // Abbreviations
  /^\w+\.\w+/,        // Object properties
  /^fa[s|r|l|b]/,     // FontAwesome classes
  /^btn-|^form-|^card-|^nav-/, // Bootstrap classes
]

// File extensions to scan
const FILE_EXTENSIONS = ['vue', 'ts', 'js']

// Collected phrases storage
const collectedPhrases = new Set()
const phrasesByFile = new Map()

/**
 * Check if a phrase should be ignored
 */
function shouldIgnorePhrase(phrase) {
  if (!phrase || phrase.length < 2) return true
  
  // Trim and clean the phrase
  phrase = phrase.trim()
  if (!phrase) return true
  
  // Check ignore patterns
  return IGNORE_PATTERNS.some(pattern => pattern.test(phrase))
}

/**
 * Extract phrases from file content
 */
function extractPhrasesFromContent(content, filePath) {
  const phrases = new Set()
  
  TEXT_PATTERNS.forEach(pattern => {
    let match
    while ((match = pattern.exec(content)) !== null) {
      const phrase = match[1]
      if (!shouldIgnorePhrase(phrase)) {
        phrases.add(phrase.trim())
      }
    }
  })
  
  return Array.from(phrases)
}

/**
 * Process a single file
 */
function processFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8')
    const phrases = extractPhrasesFromContent(content, filePath)
    
    if (phrases.length > 0) {
      const relativePath = path.relative(SOURCE_DIR, filePath)
      phrasesByFile.set(relativePath, phrases)
      phrases.forEach(phrase => collectedPhrases.add(phrase))
      
      console.log(`📄 ${relativePath}: ${phrases.length} phrases`)
    }
  } catch (error) {
    console.error(`❌ Error processing ${filePath}:`, error.message)
  }
}

/**
 * Scan directory for files
 */
function scanDirectory() {
  console.log('🔍 Scanning for hardcoded phrases...\n')
  
  const patterns = FILE_EXTENSIONS.map(ext => `${SOURCE_DIR}/**/*.${ext}`)
  
  patterns.forEach(pattern => {
    const files = glob.sync(pattern, {
      ignore: [
        '**/node_modules/**',
        '**/dist/**',
        '**/build/**',
        '**/*.d.ts',
        '**/locales/**' // Ignore existing translation files
      ]
    })
    
    files.forEach(processFile)
  })
}

/**
 * Generate translation keys from phrases
 */
function generateTranslationKey(phrase) {
  return phrase
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '') // Remove special characters
    .replace(/\s+/g, '_')        // Replace spaces with underscores
    .substring(0, 50)            // Limit length
}

/**
 * Categorize phrases
 */
function categorizePhrases(phrases) {
  const categories = {
    common: [],
    navigation: [],
    auth: [],
    dashboard: [],
    campaigns: [],
    leads: [],
    support: [],
    settings: [],
    messages: [],
    validation: [],
    actions: []
  }
  
  phrases.forEach(phrase => {
    const lowerPhrase = phrase.toLowerCase()
    
    // Categorize based on content
    if (lowerPhrase.includes('login') || lowerPhrase.includes('password') || lowerPhrase.includes('register')) {
      categories.auth.push(phrase)
    } else if (lowerPhrase.includes('campaign')) {
      categories.campaigns.push(phrase)
    } else if (lowerPhrase.includes('lead')) {
      categories.leads.push(phrase)
    } else if (lowerPhrase.includes('support') || lowerPhrase.includes('ticket') || lowerPhrase.includes('help')) {
      categories.support.push(phrase)
    } else if (lowerPhrase.includes('setting') || lowerPhrase.includes('config') || lowerPhrase.includes('preference')) {
      categories.settings.push(phrase)
    } else if (lowerPhrase.includes('dashboard') || lowerPhrase.includes('overview')) {
      categories.dashboard.push(phrase)
    } else if (lowerPhrase.includes('navigation') || lowerPhrase.includes('menu')) {
      categories.navigation.push(phrase)
    } else if (lowerPhrase.includes('error') || lowerPhrase.includes('success') || lowerPhrase.includes('warning')) {
      categories.messages.push(phrase)
    } else if (lowerPhrase.includes('required') || lowerPhrase.includes('invalid') || lowerPhrase.includes('valid')) {
      categories.validation.push(phrase)
    } else if (['save', 'delete', 'edit', 'create', 'update', 'cancel', 'submit'].some(action => lowerPhrase.includes(action))) {
      categories.actions.push(phrase)
    } else {
      categories.common.push(phrase)
    }
  })
  
  return categories
}

/**
 * Generate translation structure
 */
function generateTranslationStructure() {
  const phrases = Array.from(collectedPhrases)
  const categories = categorizePhrases(phrases)
  
  const translationStructure = {}
  
  Object.entries(categories).forEach(([category, categoryPhrases]) => {
    if (categoryPhrases.length > 0) {
      translationStructure[category] = {}
      categoryPhrases.forEach(phrase => {
        const key = generateTranslationKey(phrase)
        translationStructure[category][key] = phrase
      })
    }
  })
  
  return translationStructure
}

/**
 * Save results to file
 */
function saveResults() {
  const results = {
    metadata: {
      generatedAt: new Date().toISOString(),
      totalPhrases: collectedPhrases.size,
      totalFiles: phrasesByFile.size,
      sourceDirectory: SOURCE_DIR
    },
    translationStructure: generateTranslationStructure(),
    phrasesByFile: Object.fromEntries(phrasesByFile),
    allPhrases: Array.from(collectedPhrases).sort()
  }
  
  // Ensure output directory exists
  const outputDir = path.dirname(OUTPUT_FILE)
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true })
  }
  
  // Write results
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(results, null, 2), 'utf8')
  
  console.log(`\n✅ Results saved to: ${OUTPUT_FILE}`)
  console.log(`📊 Summary:`)
  console.log(`   - Total phrases: ${collectedPhrases.size}`)
  console.log(`   - Files processed: ${phrasesByFile.size}`)
  console.log(`   - Categories: ${Object.keys(results.translationStructure).length}`)
}

/**
 * Main execution
 */
function main() {
  console.log('🌍 AdSellers i18n Phrase Collection Tool\n')
  
  // Check if source directory exists
  if (!fs.existsSync(SOURCE_DIR)) {
    console.error(`❌ Source directory not found: ${SOURCE_DIR}`)
    process.exit(1)
  }
  
  try {
    scanDirectory()
    saveResults()
    
    console.log('\n🎉 Phrase collection completed successfully!')
    console.log('\nNext steps:')
    console.log('1. Review the collected phrases in collected-phrases.json')
    console.log('2. Update en.json and ar.json translation files')
    console.log('3. Replace hardcoded text with $t() calls in components')
    
  } catch (error) {
    console.error('❌ Error during phrase collection:', error)
    process.exit(1)
  }
}

// Run if called directly
if (require.main === module) {
  main()
}

module.exports = {
  extractPhrasesFromContent,
  generateTranslationKey,
  categorizePhrases
}
