'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Heart, ShoppingCart, Check } from 'lucide-react';
import { useState, useEffect } from 'react';

type Phone = {
  id: string;
  model: string;
  brand: string;
  color: string;
  storageGB: number;
  condition: 'NEW' | 'USED' | 'REFURBISHED';
  salePrice: number;
  photoUrl: string | null;
  ramGB: number | null;
  warrantyMonths: number;
  branch?: { name: string } | null;
};

const conditionLabel = {
  NEW: 'Yangi',
  USED: 'Ishlatilgan',
  REFURBISHED: 'Qayta tiklangan',
};

const conditionColor = {
  NEW: 'bg-emerald-100 text-emerald-700',
  USED: 'bg-amber-100 text-amber-700',
  REFURBISHED: 'bg-blue-100 text-blue-700',
};

function formatPrice(n: number) {
  return new Intl.NumberFormat('uz-UZ').format(n) + " so'm";
}

export default function PhoneCard({ phone }: { phone: Phone }) {
  const [inWishlist, setInWishlist] = useState(false);
  const [inCart, setInCart] = useState(false);
  const [cartAdded, setCartAdded] = useState(false);

  useEffect(() => {
    const checkStates = () => {
      try {
        const wishlist: string[] = JSON.parse(localStorage.getItem('wishlist') || '[]');
        const cart: { id: string }[] = JSON.parse(localStorage.getItem('cart') || '[]');
        setInWishlist(wishlist.includes(phone.id));
        setInCart(cart.some((c) => c.id === phone.id));
      } catch {/* ignore */}
    };
    checkStates();
    window.addEventListener('wishlistUpdated', checkStates);
    window.addEventListener('cartUpdated', checkStates);
    return () => {
      window.removeEventListener('wishlistUpdated', checkStates);
      window.removeEventListener('cartUpdated', checkStates);
    };
  }, [phone.id]);

  const toggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const wishlist: string[] = JSON.parse(localStorage.getItem('wishlist') || '[]');
      const updated = inWishlist
        ? wishlist.filter((id) => id !== phone.id)
        : [...wishlist, phone.id];
      localStorage.setItem('wishlist', JSON.stringify(updated));
      setInWishlist(!inWishlist);
      window.dispatchEvent(new Event('wishlistUpdated'));
    } catch {/* ignore */}
  };

  const addToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (inCart) return;
    try {
      const cart: Phone[] = JSON.parse(localStorage.getItem('cart') || '[]');
      if (!cart.some((c) => c.id === phone.id)) {
        cart.push(phone);
        localStorage.setItem('cart', JSON.stringify(cart));
      }
      setInCart(true);
      setCartAdded(true);
      window.dispatchEvent(new Event('cartUpdated'));
      setTimeout(() => setCartAdded(false), 2000);
    } catch {/* ignore */}
  };

  return (
    <Link href={`/phones/${phone.id}`} className="group block">
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5">
        {/* Image */}
        <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
          {phone.photoUrl ? (
            <Image
              src={phone.photoUrl}
              alt={`${phone.brand} ${phone.model}`}
              fill
              className="object-contain p-4 group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-slate-300">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
                <line x1="12" y1="18" x2="12.01" y2="18" />
              </svg>
            </div>
          )}
          {/* Wishlist button */}
          <button
            onClick={toggleWishlist}
            className={`absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center transition-all ${
              inWishlist
                ? 'bg-rose-500 text-white shadow-md'
                : 'bg-white text-slate-400 shadow hover:text-rose-500'
            }`}
          >
            <Heart className="w-4 h-4" fill={inWishlist ? 'currentColor' : 'none'} />
          </button>
          {/* Condition badge */}
          <div className="absolute top-2 left-2">
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${conditionColor[phone.condition]}`}>
              {conditionLabel[phone.condition]}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          <p className="text-xs text-slate-500 font-medium mb-0.5">{phone.brand}</p>
          <h3 className="font-semibold text-slate-900 text-sm leading-snug line-clamp-2 mb-1">
            {phone.model} {phone.storageGB}GB
            {phone.color ? ` — ${phone.color}` : ''}
          </h3>
          {phone.ramGB && (
            <p className="text-xs text-slate-400 mb-2">{phone.ramGB}GB RAM</p>
          )}
          {phone.warrantyMonths > 0 && (
            <p className="text-xs text-emerald-600 mb-2">✓ {phone.warrantyMonths} oy kafolat</p>
          )}

          <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
            <p className="font-bold text-primary-600 text-base">{formatPrice(phone.salePrice)}</p>
            <button
              onClick={addToCart}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                inCart
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-primary-600 text-white hover:bg-primary-700'
              }`}
            >
              {cartAdded ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Qo&apos;shildi
                </>
              ) : inCart ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Savatda
                </>
              ) : (
                <>
                  <ShoppingCart className="w-3.5 h-3.5" />
                  Savat
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}
