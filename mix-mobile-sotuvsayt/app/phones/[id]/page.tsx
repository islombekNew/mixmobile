'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import OrderModal from '@/components/OrderModal';
import {
  Heart, ShoppingCart, ArrowLeft, Check, MapPin, Shield,
  Box, Zap, HardDrive, Battery, FileText, Loader2
} from 'lucide-react';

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
  batteryHealth: number | null;
  hasBox: boolean;
  hasCharger: boolean;
  hasDocuments: boolean;
  status: string;
  branch: { name: string; address: string; phoneNumber: string } | null;
};

const conditionLabel = { NEW: 'Yangi', USED: 'Ishlatilgan', REFURBISHED: 'Qayta tiklangan' };
const conditionColor = {
  NEW: 'bg-emerald-100 text-emerald-700',
  USED: 'bg-amber-100 text-amber-700',
  REFURBISHED: 'bg-blue-100 text-blue-700',
};

export default function PhoneDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [phone, setPhone] = useState<Phone | null>(null);
  const [loading, setLoading] = useState(true);
  const [inWishlist, setInWishlist] = useState(false);
  const [inCart, setInCart] = useState(false);
  const [showOrder, setShowOrder] = useState(false);

  useEffect(() => {
    fetch(`/api/phones/${id}`)
      .then((r) => r.json())
      .then((data) => {
        setPhone(data);
        setLoading(false);
        const wishlist: string[] = JSON.parse(localStorage.getItem('wishlist') || '[]');
        const cart: { id: string }[] = JSON.parse(localStorage.getItem('cart') || '[]');
        setInWishlist(wishlist.includes(data.id));
        setInCart(cart.some((c) => c.id === data.id));
      })
      .catch(() => setLoading(false));
  }, [id]);

  const toggleWishlist = () => {
    if (!phone) return;
    const wishlist: string[] = JSON.parse(localStorage.getItem('wishlist') || '[]');
    const updated = inWishlist ? wishlist.filter((x) => x !== phone.id) : [...wishlist, phone.id];
    localStorage.setItem('wishlist', JSON.stringify(updated));
    setInWishlist(!inWishlist);
    window.dispatchEvent(new Event('wishlistUpdated'));
  };

  const addToCart = () => {
    if (!phone || inCart) return;
    const cart: Phone[] = JSON.parse(localStorage.getItem('cart') || '[]');
    if (!cart.some((c) => c.id === phone.id)) {
      cart.push(phone);
      localStorage.setItem('cart', JSON.stringify(cart));
    }
    setInCart(true);
    window.dispatchEvent(new Event('cartUpdated'));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
        </div>
      </div>
    );
  }

  if (!phone) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center flex-col gap-3">
          <p className="text-xl font-bold text-slate-700">Telefon topilmadi</p>
          <button onClick={() => router.push('/')} className="text-primary-600 hover:underline text-sm">
            Katalogga qaytish
          </button>
        </div>
      </div>
    );
  }

  const cartItem = {
    id: phone.id,
    brand: phone.brand,
    model: phone.model,
    color: phone.color,
    storageGB: phone.storageGB,
    salePrice: phone.salePrice,
    photoUrl: phone.photoUrl,
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {/* Back */}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Orqaga
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Image */}
          <div className="bg-white rounded-2xl border border-slate-200 p-8 flex items-center justify-center min-h-80 relative">
            <span
              className={`absolute top-4 left-4 text-xs font-semibold px-2.5 py-1 rounded-full ${conditionColor[phone.condition]}`}
            >
              {conditionLabel[phone.condition]}
            </span>
            {phone.status === 'SOLD' && (
              <div className="absolute inset-0 bg-white/80 rounded-2xl flex items-center justify-center">
                <span className="bg-slate-900 text-white px-4 py-2 rounded-xl font-bold text-sm">SOTILGAN</span>
              </div>
            )}
            {phone.photoUrl ? (
              <div className="relative w-full h-72">
                <Image
                  src={phone.photoUrl}
                  alt={`${phone.brand} ${phone.model}`}
                  fill
                  className="object-contain"
                  priority
                />
              </div>
            ) : (
              <div className="text-slate-200">
                <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.8">
                  <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
                  <line x1="12" y1="18" x2="12.01" y2="18" strokeWidth="2" />
                </svg>
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            <p className="text-sm font-medium text-slate-500 mb-1">{phone.brand}</p>
            <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 mb-2">
              {phone.model} {phone.storageGB}GB
            </h1>
            <p className="text-slate-500 mb-4">Rang: {phone.color}</p>

            <p className="text-3xl font-bold text-primary-600 mb-6">
              {new Intl.NumberFormat('uz-UZ').format(phone.salePrice)} so&apos;m
            </p>

            {/* Specs grid */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              {phone.ramGB && (
                <div className="flex items-center gap-2 bg-slate-50 rounded-xl p-3">
                  <Zap className="w-4 h-4 text-primary-500" />
                  <div>
                    <p className="text-xs text-slate-500">RAM</p>
                    <p className="text-sm font-semibold">{phone.ramGB}GB</p>
                  </div>
                </div>
              )}
              <div className="flex items-center gap-2 bg-slate-50 rounded-xl p-3">
                <HardDrive className="w-4 h-4 text-primary-500" />
                <div>
                  <p className="text-xs text-slate-500">Xotira</p>
                  <p className="text-sm font-semibold">{phone.storageGB}GB</p>
                </div>
              </div>
              {phone.batteryHealth && (
                <div className="flex items-center gap-2 bg-slate-50 rounded-xl p-3">
                  <Battery className="w-4 h-4 text-emerald-500" />
                  <div>
                    <p className="text-xs text-slate-500">Batareya</p>
                    <p className="text-sm font-semibold">{phone.batteryHealth}%</p>
                  </div>
                </div>
              )}
              {phone.warrantyMonths > 0 && (
                <div className="flex items-center gap-2 bg-slate-50 rounded-xl p-3">
                  <Shield className="w-4 h-4 text-emerald-500" />
                  <div>
                    <p className="text-xs text-slate-500">Kafolat</p>
                    <p className="text-sm font-semibold">{phone.warrantyMonths} oy</p>
                  </div>
                </div>
              )}
            </div>

            {/* Accessories */}
            <div className="flex flex-wrap gap-2 mb-6">
              {phone.hasBox && (
                <span className="flex items-center gap-1 text-xs bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-full">
                  <Box className="w-3.5 h-3.5" /> Qutisi bor
                </span>
              )}
              {phone.hasCharger && (
                <span className="flex items-center gap-1 text-xs bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-full">
                  <Zap className="w-3.5 h-3.5" /> Zaryadlovchi bor
                </span>
              )}
              {phone.hasDocuments && (
                <span className="flex items-center gap-1 text-xs bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-full">
                  <FileText className="w-3.5 h-3.5" /> Hujjatlar bor
                </span>
              )}
            </div>

            {/* Branch */}
            {phone.branch && (
              <div className="flex items-center gap-2 text-sm text-slate-500 mb-6">
                <MapPin className="w-4 h-4" />
                {phone.branch.name} — {phone.branch.address}
              </div>
            )}

            {/* Action buttons */}
            {phone.status === 'IN_STOCK' ? (
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => { addToCart(); setShowOrder(true); }}
                  className="flex-1 flex items-center justify-center gap-2 py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 transition-colors"
                >
                  <ShoppingCart className="w-5 h-5" />
                  Buyurtma berish
                </button>
                <button
                  onClick={addToCart}
                  disabled={inCart}
                  className={`flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold border transition-colors ${
                    inCart
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {inCart ? <Check className="w-5 h-5" /> : <ShoppingCart className="w-5 h-5" />}
                  {inCart ? 'Savatda' : 'Savatga'}
                </button>
                <button
                  onClick={toggleWishlist}
                  className={`flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold border transition-colors ${
                    inWishlist
                      ? 'bg-rose-50 text-rose-600 border-rose-200'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Heart className="w-5 h-5" fill={inWishlist ? 'currentColor' : 'none'} />
                </button>
              </div>
            ) : (
              <div className="py-3 px-4 bg-slate-100 text-slate-500 rounded-xl text-center font-medium">
                Bu telefon sotilgan
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />

      {showOrder && (
        <OrderModal
          items={[cartItem]}
          onClose={() => setShowOrder(false)}
          onSuccess={() => {
            localStorage.removeItem('cart');
            window.dispatchEvent(new Event('cartUpdated'));
          }}
        />
      )}
    </div>
  );
}
