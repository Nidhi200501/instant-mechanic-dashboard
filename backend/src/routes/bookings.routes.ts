import { Router } from 'express';
import { prisma } from '../config/prisma';
import { z } from 'zod';
import { broadcastBookingUpdate } from '../services/socket.service';

const router = Router();

const statusUpdateSchema = z.object({
  status: z.enum(['PENDING', 'ASSIGNED', 'ON_THE_WAY', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']),
  mechanicId: z.string().optional()
});

// GET /api/bookings
router.get('/', async (req, res, next) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = (req.query.search as string) || '';
    const status = (req.query.status as string) || '';
    const sortBy = (req.query.sortBy as string) || 'createdAt';
    const sortOrder = (req.query.sortOrder as string) === 'asc' ? 'asc' : 'desc';

    const where: any = {};

    if (status && status !== 'ALL') {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { bookingCode: { contains: search } },
        { customer: { name: { contains: search } } },
        { customer: { phone: { contains: search } } },
        { vehicleMake: { contains: search } },
        { vehicleModel: { contains: search } },
        { vehicleRegNo: { contains: search } },
        { mechanic: { name: { contains: search } } }
      ];
    }

    const skip = (page - 1) * limit;

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        include: {
          customer: true,
          mechanic: true,
          service: true
        },
        orderBy: { [sortBy]: sortOrder },
        skip,
        take: limit
      }),
      prisma.booking.count({ where })
    ]);

    res.json({
      success: true,
      data: bookings,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/bookings/:id
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        customer: true,
        mechanic: true,
        service: true
      }
    });

    if (!booking) {
      return res.status(404).json({ success: false, error: 'Booking not found' });
    }

    res.json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/bookings/:id/status
router.patch('/:id/status', async (req, res, next) => {
  try {
    const { id } = req.params;
    const body = statusUpdateSchema.parse(req.body);

    const dataToUpdate: any = {
      status: body.status,
      updatedAt: new Date()
    };

    if (body.mechanicId) {
      dataToUpdate.mechanicId = body.mechanicId;
    }

    const updatedBooking = await prisma.booking.update({
      where: { id },
      data: dataToUpdate,
      include: {
        customer: true,
        mechanic: true,
        service: true
      }
    });

    // Broadcast WebSocket Event
    broadcastBookingUpdate(updatedBooking);

    res.json({
      success: true,
      message: 'Booking status updated successfully',
      data: updatedBooking
    });
  } catch (err) {
    next(err);
  }
});

export default router;
