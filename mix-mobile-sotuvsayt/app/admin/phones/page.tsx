import Image from 'next/image';
import { prisma } from '@/lib/prisma';
import { Smartphone } from 'lucide-react';
import AdminPhonesSearch from '@/components/AdminPhonesSearch';

export const revalidate = 30;

const conditionLabel = { NEW: 'Yangi', USED: 'Ishlatilgan', REFURBISHED: 'Qayta tiklangan' };
const conditionColor = {
  NEW: 'bg-emerald-100 text-emerald-700',
  USED: 'bg-amber-100 text-amber-700',
  REFURBISHED: 'bg-blue-100 text-blue-700',
};

function formatPrice(n: number) {
  return new Intl.NumberFormat('uz-UZ').format(n) + " so'm";
}

type Props = { searchParams: Promise<{ search?: string; page?: string }> };

export default async function AdminPhonesPage({ searchParams }: Props) {
  const { search = '', page: pageStr = '1' } = await searchParams;
  const page = parseInt(pageStr);
  const limit = 20;
  const skip = (page - 1) * limit;

  const where = search
    ? {
        status: 'IN_STOCK' as const,
        deletedAt: null,
        OR: [
          { model: { contains: search, mode: 'insensitive' as const } },
          { brand: { contains: search, mode: 'insensitive' as const } },
        ],
      }
    : { status: 'IN_STOCK' as const, deletedAt: null };

  const [phones, total] = await Promise.all([
    prisma.phone.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      select: {
        id: true, model: true, brand: true, color: true,
        storageGB: true, ramGB: true, condition: true,
        salePrice: true, costPrice: true, status: true,
        photoUrl: true, warrantyMonths: true,
        branch: { select: { name: true } },
      },
    }),
    prisma.phone.count({ where }),
  ]);

  const pages = Math.ceil(total / limit);

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Telefonlar</h1>
        <p className="text-slate-500 text-sm mt-1">Ombordagi telefonlar: {total} ta</p>
      </div>

      <AdminPhonesSearch defaultValue={search} />

      {phones.length === 0 ? (
        <div className="text-center py-20 text-slate-400">
          <Smartphone className="w-10 h-10 mx-auto mb-3" />
          <p>Telefon topilmadi</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {phones.map((phone) => (
            <div key={phone.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="relative aspect-[4/3] bg-slate-100">
                {phone.photoUrl ? (
                  <Image src={phone.photoUrl} alt={phone.model} fill className="object-contain p-3" sizes="300px" />
                ) : (
                  <div className="flex items-center justify-center h-full text-slate-300">
                    <Smartphone className="w-10 h-10" />
                  </div>
                )}
                <span className={`absolute top-2 left-2 text-xs font-semibold px-2 py-0.5 rounded-full ${conditionColor[phone.condition]}`}>
                  {conditionLabel[phone.condition]}
                </span>
              </div>
              <div className="p-3">
                <p className="text-xs text-slate-500">{phone.brand}</p>
                <p className="font-semibold text-sm text-slate-900 mt-0.5 line-clamp-1">
                  {phone.model} {phone.storageGB}GB
                </p>
                <p className="text-xs text-slate-400 mb-2">{phone.color} · {phone.branch.name}</p>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-primary-600 text-sm">{formatPrice(Number(phone.salePrice))}</p>
                    <p className="text-xs text-slate-400">Narx: {formatPrice(Number(phone.costPrice))}</p>
                  </div>
                  {phone.warrantyMonths > 0 && (
                    <span className="text-xs text-emerald-600 font-medium">{phone.warrantyMonths}oy</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {pages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          {page > 1 && (
            <a href={`/admin/phones?page=${page - 1}${search ? `&search=${search}` : ''}`}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm hover:bg-slate-100">
              Oldingi
            </a>
          )}
          <span className="text-sm text-slate-500">{page} / {pages}</span>
          {page < pages && (
            <a href={`/admin/phones?page=${page + 1}${search ? `&search=${search}` : ''}`}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm hover:bg-slate-100">
              Keyingi
            </a>
          )}
        </div>
      )}
    </div>
  );
}
