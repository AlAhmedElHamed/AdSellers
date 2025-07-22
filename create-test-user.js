import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { JWTService } from './src/utils/jwt.js';

const prisma = new PrismaClient();

async function createTestUser() {
  try {
    // Check if test user already exists
    let user = await prisma.user.findUnique({
      where: { email: 'test@example.com' }
    });

    if (!user) {
      // Create test user
      const hashedPassword = await bcrypt.hash('testpassword123', 12);
      
      user = await prisma.user.create({
        data: {
          email: 'test@example.com',
          password: hashedPassword,
          name: 'Test User',
          emailVerified: new Date()
        }
      });
      
      console.log('Test user created:', user.id);
    } else {
      console.log('Test user already exists:', user.id);
    }

    // Generate token for this user
    const token = JWTService.generateAccessToken({
      userId: user.id,
      email: user.email,
      roles: ['user']
    });

    console.log('\nTest JWT Token:');
    console.log(token);
    
    await prisma.$disconnect();
  } catch (error) {
    console.error('Error creating test user:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

createTestUser();