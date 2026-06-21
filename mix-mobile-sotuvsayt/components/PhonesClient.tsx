'use client';

import { useEffect, useState, useCallback, useTransition } from 'react';
import PhoneCard from '@/components/PhoneCard';
import FilterBar from '@/components/FilterBar';
import { PhoneSkeletonGrid } from '@/components/PhoneSkeleton';
import { PackageSearch } from 'lucide-react';

type Phone = {
  id: string;
  model: string;
  brand: string;
  color: string;
  storageGB: number;
  ramGB: number | null;
  condition: 'NEW' | 'USED' | 'REFURBISHED';
  salePrice: number;
  photoUrl: string | null;
  warrantyMonths: number;
  branch: { name: string } | null;
};

type Props = {
  initialPhones: Phone[];
  initialBrands: string[];
  initialTotal: number;
};

export default function PhonesClient({ initialPhones, initialBrands, initialTotal }: Props) {
  const [phones, setPhones] = useState<Phone[]>(initialPhones);
  const [brands, setBrands] = useState<string[]>(initialBrands);
  const [total, setTotal] = useState(initialTotal);
  const [pages, setPages] = useState(Math.ceil(initialTotal / 24));
  const [page, setPage] = useState(1);
  const [isPending, startTransition] = useTransition();

  const [search, setSearch] = useState('');
  const [brand, setBrand] = useState('');
  const [condition, setCondition] = useState('');
  const [sort, setSort] = useState('');

  const isFiltered = search || brand || condition || sort || page > 1;

  const fetchPhones = useCallback(async () => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (brand) params.set('brand', brand);
    if (condition) params.set('condition', condition);
    if (sort) params.set('sort', sort);
    params.set('page', String(page));

    const res = await fetch(`/api/phones?${params}`);
    const data = await res.json();
    setPhones(data.phones);
    setTotal(data.total);
    setPages(data.pages);
    setBrands(data.brands);
  }, [search, brand, condition, sort, page]);

  useEffect(() => {
    setPage(1);
  }, [search, brand, condition, sort]);

  useEffect(() => {
    if (!isFiltered) return;
    startTransition(() => {
      fetchPhones();
    });
  }, [fetchPhones, isFiltered]);

  return (
    <>
      <FilterBar
        search={search}
        setSearch={setSearch}
        brand={brand}
        setBrand={setBrand}
        condition={condition}
        setCondition={setCondition}
        sort={sort}
        setSort={setSort}
        brands={brands}
      />

      {isPending ? (
        <PhoneSkeletonGrid count={8} />
      ) : phones.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-slate-400">
          <PackageSearch className="w-12 h-12 mb-3" />
          <p className="text-lg font-medium">Telefon topilmadi</p>
          <p className="text-sm">Boshqa qidiruv so&apos;zini sinab ko&apos;ring</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {phones.map((phone) => (
              <PhoneCard key={phone.id} phone={phone} />
            ))}
          </div>

          {total > 0 && (
            <p className="text-center text-sm text-slate-400 mt-6">{total} ta natija</p>
          )}

          {pages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1 || isPending}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium disabled:opacity-40 hover:bg-slate-100 transition-colors"
              >
                Oldingi
              </button>
              {Array.from({ length: Math.min(pages, 7) }, (_, i) => {
                const p = i + 1;
                return (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    disabled={isPending}
                    className={`w-9 h-9 rounded-xl text-sm font-medium transition-colors ${
                      p === page
                        ? 'bg-primary-600 text-white'
                        : 'border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
              <button
                onClick={() => setPage(Math.min(pages, page + 1))}
                disabled={page === pages || isPending}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium disabled:opacity-40 hover:bg-slate-100 transition-colors"
              >
                Keyingi
              </button>
            </div>
          )}
        </>
      )}
    </>
  );
}
