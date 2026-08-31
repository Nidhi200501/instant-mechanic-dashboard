import { Router } from 'express';
import { prisma } from '../config/prisma';

const router = Router();

// GET /api/mechanics
router.get('/', async (req, res, next) => {
  try {
    const mechanics = await prisma.mechanic.findMany({
      include: {
        bookings: {
          where: {
            status: { in: ['ASSIGNED', 'ON_THE_WAY', 'IN_PROGRESS'] }
          },
          select: {
            id: true,
            bookingCode: true,
            status: true,
            vehicleMake: true,
            vehicleModel: true,
            service: { select: { name: true } }
          },
          take: 1
        }
      },
      orderBy: { name: 'asc' }
    });

    const formattedMechanics = mechanics.map((m) => ({
      ...m,
      activeBooking: m.bookings.length > 0 ? m.bookings[0] : null
    }));

    res.json({
      success: true,
      data: formattedMechanics
    });
  } catch (err) {
    next(err);
  }
});

export default router;
