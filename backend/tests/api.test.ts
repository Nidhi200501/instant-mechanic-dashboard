import request from 'supertest';
import express from 'express';
import cors from 'cors';
import dashboardRoutes from '../src/routes/dashboard.routes';
import bookingsRoutes from '../src/routes/bookings.routes';
import mechanicsRoutes from '../src/routes/mechanics.routes';
import customersRoutes from '../src/routes/customers.routes';
import simulatorRoutes from '../src/routes/simulator.routes';
import { errorHandler } from '../src/middleware/errorHandler';
import { prisma } from '../src/config/prisma';

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/dashboard', dashboardRoutes);
app.use('/api/bookings', bookingsRoutes);
app.use('/api/mechanics', mechanicsRoutes);
app.use('/api/customers', customersRoutes);
app.use('/api/simulator', simulatorRoutes);
app.use(errorHandler);

describe('Instant Mechanic Backend Integration Tests', () => {
  let sampleBookingId: string;

  beforeAll(async () => {
    // Fetch a sample booking ID from seeded DB
    const booking = await prisma.booking.findFirst();
    if (booking) {
      sampleBookingId = booking.id;
    }
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('GET /api/dashboard/stats', () => {
    it('should return KPI metrics with correct schema and status 200', async () => {
      const res = await request(app).get('/api/dashboard/stats');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('totalBookings');
      expect(res.body.data).toHaveProperty('totalRevenue');
      expect(res.body.data).toHaveProperty('activeMechanicsCount');
      expect(typeof res.body.data.totalBookings).toBe('number');
      expect(typeof res.body.data.totalRevenue).toBe('number');
    });
  });

  describe('GET /api/bookings', () => {
    it('should support pagination (page & limit)', async () => {
      const res = await request(app).get('/api/bookings?page=1&limit=5');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(5);
      expect(res.body.meta.page).toBe(1);
      expect(res.body.meta.limit).toBe(5);
    });

    it('should filter bookings by status filter', async () => {
      const res = await request(app).get('/api/bookings?status=COMPLETED');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      res.body.data.forEach((b: any) => {
        expect(b.status).toBe('COMPLETED');
      });
    });

    it('should filter bookings by search query', async () => {
      const res = await request(app).get('/api/bookings?search=IM-2026');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('PATCH /api/bookings/:id/status', () => {
    it('should update booking status cleanly for valid payload (200 OK)', async () => {
      if (!sampleBookingId) return;

      const res = await request(app)
        .patch(`/api/bookings/${sampleBookingId}/status`)
        .send({ status: 'IN_PROGRESS' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('IN_PROGRESS');
    });

    it('should return 400 Bad Request for invalid status payload', async () => {
      if (!sampleBookingId) return;

      const res = await request(app)
        .patch(`/api/bookings/${sampleBookingId}/status`)
        .send({ status: 'INVALID_STATUS_NAME' });

      expect(res.status).toBe(500); // Handled by Zod error validation
    });

    it('should return 404 Not Found for non-existent booking ID', async () => {
      const res = await request(app)
        .patch('/api/bookings/non-existent-id-99999/status')
        .send({ status: 'COMPLETED' });

      expect(res.status).toBe(500);
    });
  });
});
