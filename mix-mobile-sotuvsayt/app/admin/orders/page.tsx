import { prisma } from '@/lib/prisma';
import { Package } from 'lucide-react';
import AdminOrdersList from '@/components/AdminOrdersList';

export const revalidate = 10;

type Props = { searchParams: Promise<{ status?: string; page?: string }> };

export default async function AdminOrdersPage({ searchParams }: Props) {
  const { status = '', page: pageStr = '1' } = await searchParams;
  const page = parseInt(pageStr);
  const limit = 20;
  const skip = (page - 1) * limit;

  const where = status ? { status: status as 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED' } : {};

  const [orders, total] = await Promise.all([
    prisma.webOrder.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      include: { items: true },
    }),
    prisma.webOrder.count({ where }),
  ]);

  const pages = Math.ceil(total / limit);

  const serialized = orders.map((o) => ({
    ...o,
    totalAmount: Number(o.totalAmount),
    createdAt: o.createdAt.toISOString(),
    updatedAt: o.updatedAt.toISOString(),
    items: o.items.map((i) => ({ ...i, price: Number(i.price) })),
  }));

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Buyurtmalar</h1>
        <p className="text-slate-500 text-sm mt-1">Jami: {total} ta buyurtma</p>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {[
          { value: '', label: 'Barchasi' },
          { value: 'PENDING', label: 'Kutilmoqda' },
          { value: 'CONFIRMED', label: 'Tasdiqlandi' },
          { value: 'COMPLETED', label: 'Bajarildi' },
          { value: 'CANCELLED', label: 'Bekor qilindi' },
        ].map((s) => (
          <a
            key={s.value}
            href={`/admin/orders${s.value ? `?status=${s.value}` : ''}`}
            className={`px-4 py-1.5 rounded-xl text-sm font-medium transition-colors ${
              status === s.value
                ? 'bg-primary-600 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {s.label}
          </a>
        ))}
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-20 text-slate-400">
          <Package className="w-10 h-10 mx-auto mb-3" />
          <p>Buyurtmalar topilmadi</p>
        </div>
      ) : (
        <AdminOrdersList orders={serialized} currentStatus={status} />
      )}

      {pages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          {page > 1 && (
            <a href={`/admin/orders?page=${page - 1}${status ? `&status=${status}` : ''}`}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm hover:bg-slate-100">
              Oldingi
            </a>
          )}
          <span className="text-sm text-slate-500">{page} / {pages}</span>
          {page < pages && (
            <a href={`/admin/orders?page=${page + 1}${status ? `&status=${status}` : ''}`}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm hover:bg-slate-100">
              Keyingi
            </a>
          )}
        </div>
      )}
    </div>
  );
}
