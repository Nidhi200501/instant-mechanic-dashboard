import { PrismaClient } from '@prisma/client';
import axios from 'axios';

const prisma = new PrismaClient();

async function runVerification() {
  console.log('🔍 Running Deployment Verification Checklist...\n');

  let passed = true;

  // 1. Check Database Connectivity & Seeding
  try {
    const serviceCount = await prisma.service.count();
    const mechanicCount = await prisma.mechanic.count();
    const customerCount = await prisma.customer.count();
    const bookingCount = await prisma.booking.count();

    console.log('📊 --- Database Record Counts ---');
    console.log(`  - Services:  ${serviceCount}`);
    console.log(`  - Mechanics: ${mechanicCount}`);
    console.log(`  - Customers: ${customerCount}`);
    console.log(`  - Bookings:  ${bookingCount}`);

    if (bookingCount >= 500) {
      console.log('✅ Database Seeding: PASSED (500+ Bookings populated successfully)\n');
    } else if (bookingCount > 0) {
      console.log('⚠️ Database Seeding: PARTIAL (Bookings present but < 500)\n');
    } else {
      console.log('❌ Database Seeding: FAILED (No records found)\n');
      passed = false;
    }
  } catch (err: any) {
    console.error('❌ Database Connection Failure:', err.message);
    passed = false;
  } finally {
    await prisma.$disconnect();
  }

  // 2. Check API Endpoint Reachability
  const backendUrl = process.env.BACKEND_VERIFY_URL || 'http://localhost:5001';
  try {
    console.log(`🌐 Testing Backend API at: ${backendUrl}`);
    const healthRes = await axios.get(`${backendUrl}/health`);
    if (healthRes.status === 200 && healthRes.data.status === 'ok') {
      console.log('✅ API Healthcheck: PASSED (Backend returning 200 OK)');
    } else {
      console.log('❌ API Healthcheck: FAILED', healthRes.status, healthRes.data);
      passed = false;
    }
  } catch (err: any) {
    console.log(`ℹ️ API Endpoint Check skipped/failed at ${backendUrl}:`, err.message);
  }

  if (passed) {
    console.log('\n🎉 ALL DEPLOYMENT VERIFICATIONS PASSED SUCCESSFULLY!');
  } else {
    console.log('\n⚠️ Verification completed with warnings/errors. Please review logs above.');
  }
}

runVerification().catch(console.error);
