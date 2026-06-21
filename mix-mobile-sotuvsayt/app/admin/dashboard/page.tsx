import { prisma } from '@/lib/prisma';
import { ShoppingBag, Clock, CheckCircle, Smartphone, TrendingUp, Package, ExternalLink } from 'lucide-react';

export const revalidate = 30;

function formatPrice(n: number) {
  return new Intl.NumberFormat('uz-UZ').format(n) + " so'm";
}

function StatCard({
  label, value, icon: Icon, color, sub,
}: {
  label: string; value: string | number; icon: React.ElementType; color: string; sub?: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500 font-medium mb-1">{label}</p>
          <p className="text-2xl font-bold text-slate-900">{value}</p>
          {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
        </div>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}

export default async function AdminDashboard() {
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

  const revenue = Number(revenueData._sum.totalAmount ?? 0);

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Mix Mobile sayt statistikasi</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard label="Jami buyurtmalar" value={totalOrders} icon={ShoppingBag} color="bg-primary-50 text-primary-600" />
        <StatCard label="Kutilayotgan" value={pendingOrders} icon={Clock} color="bg-amber-50 text-amber-600" sub="Yangi buyurtmalar" />
        <StatCard label="Tasdiqlangan" value={confirmedOrders} icon={CheckCircle} color="bg-emerald-50 text-emerald-600" />
        <StatCard label="Bajarilgan" value={completedOrders} icon={Package} color="bg-violet-50 text-violet-600" />
        <StatCard label="Omborlardagi telefonlar" value={phoneCount} icon={Smartphone} color="bg-sky-50 text-sky-600" sub="Sotuvdagi telefonlar" />
        <StatCard label="Tasdiqlangan buyurtmalar summasi" value={formatPrice(revenue)} icon={TrendingUp} color="bg-rose-50 text-rose-600" />
      </div>

      <div className="mt-8 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h2 className="font-semibold text-slate-900 mb-4">Tezkor havolalar</h2>
        <div className="flex flex-wrap gap-3">
          <a href="/admin/orders" className="px-4 py-2 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700 transition-colors">
            Buyurtmalarni ko&apos;rish →
          </a>
          <a href="/admin/phones" className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-200 transition-colors">
            Telefonlar →
          </a>
          <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-200 transition-colors">
            Saytni ko&apos;rish <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
