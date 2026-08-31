import { PrismaClient } from '@prisma/client';
import { faker } from '@faker-js/faker';

const prisma = new PrismaClient();

const SERVICE_CATALOG = [
  { name: 'Engine Diagnostic & Tune-up', category: 'REPAIR', description: 'Comprehensive computerized engine scan and tune-up', price: 149.99 },
  { name: 'Brake Pad & Rotor Replacement', category: 'REPAIR', description: 'Front/Rear brake pad and rotor servicing', price: 219.50 },
  { name: 'Transmission Fluid Flush', category: 'REPAIR', description: 'Full transmission fluid drain and refill with filter replacement', price: 189.00 },
  { name: 'Suspension & Struts Repair', category: 'REPAIR', description: 'Front strut replacement and wheel alignment', price: 299.99 },
  { name: 'Full Synthetic Oil Change', category: 'MAINTENANCE', description: 'Includes multi-point inspection and filter change', price: 69.99 },
  { name: 'Tire Rotation & Wheel Balancing', category: 'MAINTENANCE', description: '4-wheel rotation, pressure adjustment, and high-speed balance', price: 49.99 },
  { name: 'AC Refrigerant Recharge & Leak Test', category: 'MAINTENANCE', description: 'R134a/R1234yf system vacuum and recharge', price: 119.00 },
  { name: 'Car Battery Replacement', category: 'EMERGENCY', description: 'On-site 12V AGM/Lead-acid battery delivery and installation', price: 159.99 },
  { name: 'Roadside Flat Tire Change', category: 'EMERGENCY', description: 'On-demand spare tire mounting and pressure check', price: 79.99 },
  { name: 'Emergency Fuel Delivery', category: 'EMERGENCY', description: '2 Gallons of emergency gas/diesel delivered anywhere', price: 59.99 },
  { name: 'Jump Start Service', category: 'EMERGENCY', description: 'Instant roadside battery jump start assistance', price: 45.00 },
  { name: 'Lockout & Key Recovery', category: 'EMERGENCY', description: 'Professional non-destructive vehicle door unlocking', price: 89.99 }
];

const VEHICLE_MAKES = ['Toyota', 'Honda', 'Ford', 'Chevrolet', 'BMW', 'Mercedes-Benz', 'Audi', 'Hyundai', 'Kia', 'Nissan', 'Tesla', 'Volkswagen'];
const VEHICLE_MODELS: Record<string, string[]> = {
  Toyota: ['Camry', 'Corolla', 'RAV4', 'Highlander', 'Tacoma'],
  Honda: ['Civic', 'Accord', 'CR-V', 'Pilot', 'Fit'],
  Ford: ['F-150', 'Mustang', 'Explorer', 'Escape', 'Focus'],
  Chevrolet: ['Silverado', 'Malibu', 'Equinox', 'Tahoe', 'Camaro'],
  BMW: ['3 Series', '5 Series', 'X3', 'X5', 'M4'],
  'Mercedes-Benz': ['C-Class', 'E-Class', 'GLC', 'GLE', 'S-Class'],
  Audi: ['A4', 'A6', 'Q5', 'Q7', 'R8'],
  Hyundai: ['Elantra', 'Sonata', 'Tucson', 'Santa Fe'],
  Kia: ['Forte', 'Optima', 'Sportage', 'Sorento'],
  Nissan: ['Altima', 'Sentra', 'Rogue', 'Pathfinder'],
  Tesla: ['Model 3', 'Model Y', 'Model S', 'Model X'],
  Volkswagen: ['Jetta', 'Passat', 'Tiguan', 'Golf']
};

const STATUSES = ['PENDING', 'ASSIGNED', 'ON_THE_WAY', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];

// Center around New York / Metro Area coordinates
const CENTER_LAT = 40.7128;
const CENTER_LNG = -74.0060;

async function main() {
  console.log('🌱 Starting database seed for Instant Mechanic...');

  // Clean existing tables
  await prisma.booking.deleteMany({});
  await prisma.service.deleteMany({});
  await prisma.mechanic.deleteMany({});
  await prisma.customer.deleteMany({});

  console.log('🧹 Cleaned existing database records.');

  // 1. Seed Services
  const createdServices = [];
  for (const item of SERVICE_CATALOG) {
    const s = await prisma.service.create({
      data: item
    });
    createdServices.push(s);
  }
  console.log(`✅ Seeded ${createdServices.length} Services.`);

  // 2. Seed Mechanics (25 mechanics)
  const createdMechanics = [];
  const mechanicStatuses = ['AVAILABLE', 'ON_JOB', 'AVAILABLE', 'ON_JOB', 'OFFLINE'];

  for (let i = 0; i < 25; i++) {
    const name = faker.person.fullName();
    const phone = faker.phone.number();
    const rating = parseFloat(faker.number.float({ min: 4.2, max: 5.0, fractionDigits: 1 }).toFixed(1));
    const completedJobs = faker.number.int({ min: 15, max: 280 });
    const status = mechanicStatuses[i % mechanicStatuses.length];
    
    // Coordinates within ~15km radius
    const latitude = CENTER_LAT + (Math.random() - 0.5) * 0.18;
    const longitude = CENTER_LNG + (Math.random() - 0.5) * 0.18;
    const avatar = `https://images.unsplash.com/photo-${1534528741775 + (i * 1234)}?auto=format&fit=crop&w=200&h=200&q=80`;

    const m = await prisma.mechanic.create({
      data: {
        name,
        phone,
        status,
        rating,
        completedJobs,
        latitude,
        longitude,
        avatar
      }
    });
    createdMechanics.push(m);
  }
  console.log(`✅ Seeded ${createdMechanics.length} Mechanics.`);

  // 3. Seed Customers (60 customers)
  const createdCustomers = [];
  for (let i = 0; i < 60; i++) {
    const name = faker.person.fullName();
    const email = faker.internet.email({ firstName: name.split(' ')[0], lastName: name.split(' ')[1] }).toLowerCase();
    const phone = faker.phone.number();
    const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`;
    const createdAt = faker.date.past({ years: 1 });

    const c = await prisma.customer.create({
      data: {
        name,
        email: `${i}_${email}`, // Guarantee unique
        phone,
        avatar,
        createdAt
      }
    });
    createdCustomers.push(c);
  }
  console.log(`✅ Seeded ${createdCustomers.length} Customers.`);

  // 4. Seed 550+ Bookings
  const totalBookingsToSeed = 560;
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  console.log(`⏳ Generating ${totalBookingsToSeed} bookings across the last 30 days...`);

  for (let i = 1; i <= totalBookingsToSeed; i++) {
    const customer = createdCustomers[Math.floor(Math.random() * createdCustomers.length)];
    const service = createdServices[Math.floor(Math.random() * createdServices.length)];

    // Timestamp between 30 days ago and today
    const createdAt = new Date(
      thirtyDaysAgo.getTime() + Math.random() * (now.getTime() - thirtyDaysAgo.getTime())
    );

    // Is it today's booking?
    const isToday = createdAt.toDateString() === now.toDateString();

    let status: string;
    if (isToday) {
      // Today's bookings have more active statuses
      const activeOptions = ['PENDING', 'ASSIGNED', 'ON_THE_WAY', 'IN_PROGRESS', 'COMPLETED'];
      status = activeOptions[Math.floor(Math.random() * activeOptions.length)];
    } else {
      // Historical bookings: 82% completed, 12% cancelled, 6% other
      const rand = Math.random();
      if (rand < 0.82) status = 'COMPLETED';
      else if (rand < 0.94) status = 'CANCELLED';
      else status = 'IN_PROGRESS';
    }

    // Assign mechanic if not pending
    let mechanicId: string | null = null;
    if (status !== 'PENDING') {
      const mechanic = createdMechanics[Math.floor(Math.random() * createdMechanics.length)];
      mechanicId = mechanic.id;
    }

    const make = VEHICLE_MAKES[Math.floor(Math.random() * VEHICLE_MAKES.length)];
    const models = VEHICLE_MODELS[make];
    const model = models[Math.floor(Math.random() * models.length)];
    const vehicleYear = faker.number.int({ min: 2014, max: 2024 });
    const vehicleRegNo = `${faker.string.alpha({ length: 3, casing: 'upper' })}-${faker.number.int({ min: 1000, max: 9999 })}`;

    // Add random add-on pricing variation around base service price
    const priceVariance = (Math.random() * 30) - 10;
    const amount = Math.max(29.99, parseFloat((service.price + priceVariance).toFixed(2)));

    const bookingCode = `IM-${createdAt.getFullYear()}-${String(i).padStart(4, '0')}`;

    await prisma.booking.create({
      data: {
        bookingCode,
        customerId: customer.id,
        mechanicId,
        serviceId: service.id,
        vehicleMake: make,
        vehicleModel: model,
        vehicleYear,
        vehicleRegNo,
        status,
        amount,
        createdAt,
        updatedAt: new Date(createdAt.getTime() + Math.random() * 3600000)
      }
    });
  }

  console.log(`✅ Seeded ${totalBookingsToSeed} Bookings!`);
  console.log('🎉 Instant Mechanic database seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
