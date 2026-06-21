import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const [totalOrders, pendingOrders, confirmedOrders, completedOrders, phoneCount, revenueData] =
    await Promise.all([
      prisma.webOrder.count(),
      prisma.webOrder.count({ where: { status: 'PENDING' } }),
      prisma.webOrder.count({ where: { status: 'CONFIRMED' } }),
      prisma.webOrder.count({ where: { status: 'COMPLETED' } }),
      prisma.phone.count({ where: { status: 'IN_STOCK', deletedAt: null } }),
      prisma.webOrder.aggregate({
        _sum: { totalAmount: true },
        where: { status: { in: ['CONFIRMED', 'COMPLETED'] } },
      }),
    ]);

  return NextResponse.json({
    totalOrders,
    pendingOrders,
    confirmedOrders,
    completedOrders,
    phoneCount,
    revenue: Number(revenueData._sum.totalAmount ?? 0),
  });
}
