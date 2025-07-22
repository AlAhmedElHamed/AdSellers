import { JWTService } from './src/utils/jwt.js';
import { config } from './src/config/index.js';

// Generate a test token for API testing
const testPayload = {
  userId: 'test-user-id',
  email: 'test@example.com',
  roles: ['user']
};

const token = JWTService.generateAccessToken(testPayload);
console.log('Test JWT Token:');
console.log(token);