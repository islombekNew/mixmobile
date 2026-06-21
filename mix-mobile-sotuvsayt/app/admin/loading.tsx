export default function AdminLoading() {
  return (
    <div className="p-6 lg:p-8 animate-pulse">
      <div className="h-7 w-40 bg-slate-200 rounded-lg mb-2" />
      <div className="h-4 w-56 bg-slate-100 rounded mb-8" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 h-28">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <div className="h-3 w-24 bg-slate-200 rounded" />
                <div className="h-7 w-12 bg-slate-200 rounded" />
              </div>
              <div className="w-11 h-11 bg-slate-100 rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
