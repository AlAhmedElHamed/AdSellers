import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function checkUser() {
  try {
    // Find the superadmin user
    const user = await prisma.user.findUnique({
      where: { email: 'superadmin@adsellers.com' }
    });

    if (!user) {
      console.log('User not found');
      return;
    }

    console.log('User found:', {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      isActive: user.isActive,
      emailVerified: user.emailVerified,
      hasPassword: !!user.password
    });

    // Test password verification
    if (user.password) {
      const isValidPassword = await bcrypt.compare('password123', user.password);
      console.log('Password verification result:', isValidPassword);
      
      if (!isValidPassword) {
        console.log('Password does not match. Updating password...');
        const newHashedPassword = await bcrypt.hash('password123', 12);
        
        await prisma.user.update({
          where: { id: user.id },
          data: { password: newHashedPassword }
        });
        
        console.log('Password updated successfully');
      }
    } else {
      console.log('User has no password set');
    }

  } catch (error) {
    console.error('Error checking user:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUser();