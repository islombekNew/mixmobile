import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const phone = await prisma.phone.findFirst({
    where: { id, deletedAt: null },
    include: { branch: { select: { name: true, address: true, phoneNumber: true } } },
  });

  if (!phone) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  return NextResponse.json({
    ...phone,
    costPrice: Number(phone.costPrice),
    salePrice: Number(phone.salePrice),
  });
}
