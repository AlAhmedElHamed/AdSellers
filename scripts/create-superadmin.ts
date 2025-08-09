import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function createSuperAdmin() {
  try {
    // Check if superadmin already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: 'superadmin@adsellers.com' }
    });

    if (existingUser) {
      console.log('Superadmin user already exists');
      return;
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash('password123', 12);

    // Create the superadmin user
    const superAdmin = await prisma.user.create({
      data: {
        email: 'superadmin@adsellers.com',
        password: hashedPassword,
        name: 'Super Admin',
        role: 'ADMIN',
        isActive: true,
        emailVerified: true,
        emailVerifiedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });

    console.log('Superadmin user created successfully:', {
      id: superAdmin.id,
      email: superAdmin.email,
      name: superAdmin.name,
      role: superAdmin.role
    });

  } catch (error) {
    console.error('Error creating superadmin user:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createSuperAdmin();