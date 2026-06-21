import { PhoneSkeletonGrid } from '@/components/PhoneSkeleton';
import Navbar from '@/components/Navbar';

export default function Loading() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="h-8 w-48 bg-slate-200 rounded-lg animate-pulse mb-2" />
          <div className="h-4 w-32 bg-slate-100 rounded animate-pulse" />
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-6 h-24 animate-pulse" />
        <PhoneSkeletonGrid count={12} />
      </main>
    </div>
  );
}
