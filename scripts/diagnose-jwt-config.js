/**
 * JWT Configuration Diagnostic Script
 * Check for environment variable mismatches causing JWT verification failures
 */

const dotenv = require('dotenv');
const { config } = require('../src/config/index.ts');

// Load environment variables
dotenv.config();

console.log('🔍 JWT CONFIGURATION DIAGNOSIS\n');
console.log('=' .repeat(60));

console.log('\n📋 ENVIRONMENT VARIABLES');
console.log('-'.repeat(30));
console.log(`NODE_ENV: ${process.env.NODE_ENV || 'undefined'}`);
console.log(`JWT_SECRET: ${process.env.JWT_SECRET ? '[SET]' : '[NOT SET - using default]'}`);
console.log(`JWT_REFRESH_SECRET: ${process.env.JWT_REFRESH_SECRET ? '[SET]' : '[NOT SET - using default]'}`);
console.log(`APP_NAME: ${process.env.APP_NAME || '[NOT SET - using default]'}`);
console.log(`APP_URL: ${process.env.APP_URL || '[NOT SET - using default]'}`);

console.log('\n⚙️  RESOLVED CONFIGURATION');
console.log('-'.repeat(30));
console.log(`JWT Secret: ${config.jwt.secret === 'your-super-secret-jwt-key' ? '[USING DEFAULT]' : '[CUSTOM SET]'}`);
console.log(`JWT Refresh Secret: ${config.jwt.refreshSecret === 'your-refresh-token-secret' ? '[USING DEFAULT]' : '[CUSTOM SET]'}`);
console.log(`App Name (Issuer): ${config.app.name}`);
console.log(`App URL (Audience): ${config.app.url}`);

console.log('\n🚨 POTENTIAL ISSUES');
console.log('-'.repeat(30));

let issuesFound = 0;

if (config.jwt.secret === 'your-super-secret-jwt-key') {
  console.log('⚠️  Using default JWT secret - this could cause issues if tokens were generated with a different secret');
  issuesFound++;
}

if (config.app.url === 'http://localhost:3000' && process.env.APP_URL) {
  console.log('⚠️  APP_URL environment variable set but config shows default - check config loading');
  issuesFound++;
}

if (!process.env.JWT_SECRET) {
  console.log('⚠️  JWT_SECRET not set in environment - using default fallback');
  issuesFound++;
}

console.log('\n🔧 RECOMMENDATIONS');
console.log('-'.repeat(30));

if (issuesFound === 0) {
  console.log('✅ No obvious configuration issues found');
  console.log('   The 401 errors may be due to:');
  console.log('   1. Token generated with different settings');
  console.log('   2. Server restart needed to load new config');
  console.log('   3. Frontend/backend JWT secret mismatch');
} else {
  console.log('🔧 To fix JWT issues:');
  console.log('   1. Set JWT_SECRET in your .env file');
  console.log('   2. Ensure APP_NAME and APP_URL match token generation');
  console.log('   3. Restart server after config changes');
  console.log('   4. Clear browser tokens and re-login');
}

console.log('\n💡 NEXT STEPS');
console.log('-'.repeat(30));
console.log('1. Check server logs for specific JWT verification errors');
console.log('2. Compare token generation vs verification settings');
console.log('3. Verify .env file is being loaded correctly');
console.log('4. Test with a fresh login to generate new tokens');

console.log('\n🔍 DEBUGGING TIPS');
console.log('-'.repeat(30));
console.log('If still getting 401 errors:');
console.log('• Check server console for JWT verification error messages');
console.log('• Verify the Authorization header format: "Bearer <token>"');
console.log('• Ensure token hasn\'t expired (2h in development)');
console.log('• Try logging out and back in to get fresh tokens');
