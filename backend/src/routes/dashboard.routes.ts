import { Router } from 'express';
import { prisma } from '../config/prisma';

const router = Router();

// GET /api/dashboard/stats
router.get('/stats', async (req, res, next) => {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const [
      totalBookings,
      todaysBookings,
      completedBookings,
      pendingBookings,
      inProgressBookings,
      cancelledBookings,
      revenueResult,
      activeMechanicsCount,
      totalCustomers
    ] = await Promise.all([
      prisma.booking.count(),
      prisma.booking.count({ where: { createdAt: { gte: todayStart } } }),
      prisma.booking.count({ where: { status: 'COMPLETED' } }),
      prisma.booking.count({ where: { status: 'PENDING' } }),
      prisma.booking.count({ where: { status: { in: ['ASSIGNED', 'ON_THE_WAY', 'IN_PROGRESS'] } } }),
      prisma.booking.count({ where: { status: 'CANCELLED' } }),
      prisma.booking.aggregate({
        _sum: { amount: true },
        where: { status: 'COMPLETED' }
      }),
      prisma.mechanic.count({ where: { status: { in: ['AVAILABLE', 'ON_JOB'] } } }),
      prisma.customer.count()
    ]);

    const totalRevenue = revenueResult._sum.amount || 0;

    res.json({
      success: true,
      data: {
        totalBookings,
        todaysBookings,
        completedBookings,
        pendingBookings,
        inProgressBookings,
        cancelledBookings,
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        activeMechanicsCount,
        totalCustomers,
        growthRates: {
          revenue: 12.8,
          bookings: 8.5,
          activeMechanics: 95.0,
          customers: 14.2
        }
      }
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/dashboard/analytics - FAST OPTIMIZED AGGREGATIONS
router.get('/analytics', async (req, res, next) => {
  try {
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 13);
    fourteenDaysAgo.setHours(0, 0, 0, 0);

    // 1. Fetch lightweight aggregated bookings for last 14 days
    const recentBookings = await prisma.booking.findMany({
      where: {
        createdAt: { gte: fourteenDaysAgo }
      },
      select: {
        createdAt: true,
        amount: true,
        status: true
      }
    });

    const daysMap: Record<string, { date: string; revenue: number; bookings: number }> = {};
    for (let i = 0; i < 14; i++) {
      const d = new Date(fourteenDaysAgo);
      d.setDate(d.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      const displayLabel = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      daysMap[dateStr] = { date: displayLabel, revenue: 0, bookings: 0 };
    }

    recentBookings.forEach((b) => {
      const dateStr = b.createdAt.toISOString().split('T')[0];
      if (daysMap[dateStr]) {
        daysMap[dateStr].bookings += 1;
        if (b.status === 'COMPLETED') {
          daysMap[dateStr].revenue += b.amount;
        }
      }
    });

    const revenueOverTime = Object.values(daysMap).map((d) => ({
      ...d,
      revenue: Math.round(d.revenue)
    }));

    // 2. Status Breakdown using Prisma groupBy
    const statusGroup = await prisma.booking.groupBy({
      by: ['status'],
      _count: { id: true }
    });

    const statusBreakdown = statusGroup.map((s) => ({
      status: s.status,
      count: s._count.id
    }));

    // 3. Category Breakdown using Prisma groupBy & aggregate
    const serviceCategories = ['REPAIR', 'MAINTENANCE', 'EMERGENCY'];
    const categoryBreakdown = await Promise.all(
      serviceCategories.map(async (cat) => {
        const count = await prisma.booking.count({
          where: { service: { category: cat } }
        });
        const rev = await prisma.booking.aggregate({
          where: { service: { category: cat }, status: 'COMPLETED' },
          _sum: { amount: true }
        });
        return {
          category: cat,
          count,
          revenue: Math.round(rev._sum.amount || 0)
        };
      })
    );

    res.json({
      success: true,
      data: {
        revenueOverTime,
        statusBreakdown,
        categoryBreakdown
      }
    });
  } catch (err) {
    next(err);
  }
});

export default router;
