// Global teardown for Jest integration tests
module.exports = async function globalTeardown() {
  console.log('Starting global test environment teardown...');
  
  // Add any global teardown logic here
  // For example: database cleanup, server shutdown, etc.
  
  console.log('Global test environment teardown complete.');
};