'use client';

import { Search, X } from 'lucide-react';

type FilterBarProps = {
  search: string;
  setSearch: (v: string) => void;
  brand: string;
  setBrand: (v: string) => void;
  condition: string;
  setCondition: (v: string) => void;
  sort: string;
  setSort: (v: string) => void;
  brands: string[];
};

export default function FilterBar({
  search,
  setSearch,
  brand,
  setBrand,
  condition,
  setCondition,
  sort,
  setSort,
  brands,
}: FilterBarProps) {
  const hasFilters = search || brand || condition || sort;

  const clearAll = () => {
    setSearch('');
    setBrand('');
    setCondition('');
    setSort('');
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm mb-6">
      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Telefon nomi yoki brend..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-slate-50"
        />
        {search && (
          <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2">
            <X className="w-4 h-4 text-slate-400 hover:text-slate-600" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {/* Brand filter */}
        <select
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          className="flex-1 min-w-[120px] px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-slate-50 text-slate-700"
        >
          <option value="">Barcha brendlar</option>
          {brands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>

        {/* Condition filter */}
        <select
          value={condition}
          onChange={(e) => setCondition(e.target.value)}
          className="flex-1 min-w-[130px] px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-slate-50 text-slate-700"
        >
          <option value="">Barcha holat</option>
          <option value="NEW">Yangi</option>
          <option value="USED">Ishlatilgan</option>
          <option value="REFURBISHED">Qayta tiklangan</option>
        </select>

        {/* Sort */}
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="flex-1 min-w-[130px] px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-slate-50 text-slate-700"
        >
          <option value="">Saralash</option>
          <option value="price_asc">Narx: arzon</option>
          <option value="price_desc">Narx: qimmat</option>
          <option value="newest">Eng yangi</option>
        </select>

        {hasFilters && (
          <button
            onClick={clearAll}
            className="flex items-center gap-1 px-3 py-2 text-sm text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <X className="w-4 h-4" />
            Tozalash
          </button>
        )}
      </div>
    </div>
  );
}
