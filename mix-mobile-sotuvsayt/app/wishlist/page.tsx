'use client';

import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import PhoneCard from '@/components/PhoneCard';
import { Heart, Loader2 } from 'lucide-react';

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

export default function WishlistPage() {
  const [phones, setPhones] = useState<Phone[]>([]);
  const [loading, setLoading] = useState(true);

  const loadWishlist = async () => {
    setLoading(true);
    try {
      const ids: string[] = JSON.parse(localStorage.getItem('wishlist') || '[]');
      if (ids.length === 0) {
        setPhones([]);
        setLoading(false);
        return;
      }
      const results = await Promise.all(
        ids.map((id) => fetch(`/api/phones/${id}`).then((r) => (r.ok ? r.json() : null)))
      );
      setPhones(results.filter(Boolean));
    } catch {/* ignore */}
    setLoading(false);
  };

  useEffect(() => {
    loadWishlist();
    window.addEventListener('wishlistUpdated', loadWishlist);
    return () => window.removeEventListener('wishlistUpdated', loadWishlist);
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2 flex items-center gap-2">
            <Heart className="w-7 h-7 text-rose-500" fill="currentColor" />
            Sevimlilar
          </h1>
          <p className="text-slate-500">{phones.length} ta telefon saqlangan</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
          </div>
        ) : phones.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-slate-400">
            <Heart className="w-12 h-12 mb-3" />
            <p className="text-lg font-medium">Sevimlilar ro&apos;yxati bo&apos;sh</p>
            <p className="text-sm">Telefon kartasidagi ♥ tugmasini bosing</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {phones.map((phone) => (
              <PhoneCard key={phone.id} phone={phone} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
