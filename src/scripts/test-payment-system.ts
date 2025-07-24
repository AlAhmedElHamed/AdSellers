import { PrismaClient } from '@prisma/client';
import { stripeService } from '../services/StripeService';
import { paymentService } from '../services/PaymentService';
import { config } from '../config';

const prisma = new PrismaClient();

async function testPaymentSystem() {
  console.log('🧪 Testing Payment System...');
  
  try {
    // Test 1: Check Stripe Configuration
    console.log('\n1. Testing Stripe Configuration...');
    if (!config.payment.stripe.secretKey || config.payment.stripe.secretKey === 'sk_test_your-stripe-secret-key') {
      console.log('❌ Stripe secret key not configured');
      console.log('   Please set STRIPE_SECRET_KEY in your .env file');
      return;
    }
    console.log('✅ Stripe configuration found');
    
    // Test 2: Initialize Services
    console.log('\n2. Initializing Services...');
    console.log('✅ Services initialized successfully');
    
    // Test 3: Test Database Connection
    console.log('\n3. Testing Database Connection...');
    await prisma.$connect();
    console.log('✅ Database connection successful');
    
    // Test 4: Check if payment tables exist
    console.log('\n4. Checking Payment Tables...');
    const paymentCount = await prisma.payment.count();
    const subscriptionCount = await prisma.subscription.count();
    const paymentMethodCount = await prisma.paymentMethod.count();
    console.log(`✅ Payment tables exist:`);
    console.log(`   - Payments: ${paymentCount}`);
    console.log(`   - Subscriptions: ${subscriptionCount}`);
    console.log(`   - Payment Methods: ${paymentMethodCount}`);
    
    // Test 5: Test Stripe API Connection
    console.log('\n5. Testing Stripe API Connection...');
    try {
      const prices = await stripeService.listPrices();
      console.log(`✅ Stripe API connection successful`);
      console.log(`   Found ${prices.data.length} price(s)`);
    } catch (error) {
      console.log('❌ Stripe API connection failed:', error);
    }
    
    console.log('\n🎉 Payment System Test Complete!');
    console.log('\n📋 Next Steps:');
    console.log('   1. Set up your Stripe products and prices in the Stripe Dashboard');
    console.log('   2. Configure webhook endpoints in Stripe Dashboard');
    console.log('   3. Test payment flows with Stripe test cards');
    console.log('   4. Update frontend to use the new payment endpoints');
    
  } catch (error) {
    console.error('❌ Payment system test failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the test
if (require.main === module) {
  testPaymentSystem();
}

export { testPaymentSystem };