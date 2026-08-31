import { Router } from 'express';
import { prisma } from '../config/prisma';

const router = Router();

// GET /api/customers
router.get('/', async (req, res, next) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        include: {
          _count: { select: { bookings: true } }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.customer.count()
    ]);

    res.json({
      success: true,
      data: customers,
      meta: { total, page, limit }
    });
  } catch (err) {
    next(err);
  }
});

export default router;
