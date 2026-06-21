import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const revalidate = 30;

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const search = searchParams.get('search') || '';
  const brand = searchParams.get('brand') || '';
  const condition = searchParams.get('condition') || '';
  const sort = searchParams.get('sort') || '';
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '24');
  const skip = (page - 1) * limit;

  const where: Record<string, unknown> = {
    status: 'IN_STOCK',
    deletedAt: null,
  };

  if (search) {
    where.OR = [
      { model: { contains: search, mode: 'insensitive' } },
      { brand: { contains: search, mode: 'insensitive' } },
    ];
  }
  if (brand) where.brand = brand;
  if (condition) where.condition = condition;

  let orderBy: Record<string, string> = { createdAt: 'desc' };
  if (sort === 'price_asc') orderBy = { salePrice: 'asc' };
  else if (sort === 'price_desc') orderBy = { salePrice: 'desc' };

  const [phones, total] = await Promise.all([
    prisma.phone.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      select: {
        id: true,
        model: true,
        brand: true,
        color: true,
        storageGB: true,
        ramGB: true,
        condition: true,
        salePrice: true,
        photoUrl: true,
        warrantyMonths: true,
        branch: { select: { name: true } },
      },
    }),
    prisma.phone.count({ where }),
  ]);

  const brands = await prisma.phone.findMany({
    where: { status: 'IN_STOCK', deletedAt: null },
    select: { brand: true },
    distinct: ['brand'],
    orderBy: { brand: 'asc' },
  });

  return NextResponse.json({
    phones: phones.map((p) => ({ ...p, salePrice: Number(p.salePrice) })),
    total,
    pages: Math.ceil(total / limit),
    brands: brands.map((b) => b.brand),
  });
}
