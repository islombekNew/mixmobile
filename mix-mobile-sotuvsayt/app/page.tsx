import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import PhonesClient from '@/components/PhonesClient';
import { prisma } from '@/lib/prisma';

export const revalidate = 30;

export default async function HomePage() {
  const [initialPhones, brandsRaw, total] = await Promise.all([
    prisma.phone.findMany({
      where: { status: 'IN_STOCK', deletedAt: null },
      orderBy: { createdAt: 'desc' },
      take: 24,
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
    prisma.phone.findMany({
      where: { status: 'IN_STOCK', deletedAt: null },
      select: { brand: true },
      distinct: ['brand'],
      orderBy: { brand: 'asc' },
    }),
    prisma.phone.count({ where: { status: 'IN_STOCK', deletedAt: null } }),
  ]);

  const phones = initialPhones.map((p) => ({ ...p, salePrice: Number(p.salePrice) }));
  const brands = brandsRaw.map((b) => b.brand);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-1">Telefonlar katalogi</h1>
          <p className="text-slate-500">{total} ta telefon mavjud</p>
        </div>
        <PhonesClient initialPhones={phones} initialBrands={brands} initialTotal={total} />
      </main>
      <Footer />
    </div>
  );
}
