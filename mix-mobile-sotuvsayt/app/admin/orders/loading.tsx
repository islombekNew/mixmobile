export default function OrdersLoading() {
  return (
    <div className="p-6 lg:p-8 animate-pulse">
      <div className="h-7 w-36 bg-slate-200 rounded-lg mb-2" />
      <div className="h-4 w-40 bg-slate-100 rounded mb-6" />
      <div className="flex gap-2 mb-6">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-8 w-24 bg-slate-200 rounded-xl" />
        ))}
      </div>
      <div className="space-y-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200 h-20" />
        ))}
      </div>
    </div>
  );
}
