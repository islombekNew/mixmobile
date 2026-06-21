export default function PhoneSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm animate-pulse">
      <div className="aspect-[4/3] bg-slate-100" />
      <div className="p-4 space-y-2">
        <div className="h-3 w-14 bg-slate-200 rounded" />
        <div className="h-4 w-3/4 bg-slate-200 rounded" />
        <div className="h-3 w-1/2 bg-slate-100 rounded" />
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
          <div className="h-5 w-24 bg-slate-200 rounded" />
          <div className="h-7 w-16 bg-slate-100 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function PhoneSkeletonGrid({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <PhoneSkeleton key={i} />
      ))}
    </div>
  );
}
