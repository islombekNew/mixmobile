'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import OrderModal from '@/components/OrderModal';
import { ShoppingCart, Trash2, ArrowRight } from 'lucide-react';

type CartItem = {
  id: string;
  brand: string;
  model: string;
  color: string;
  storageGB: number;
  salePrice: number;
  photoUrl: string | null;
  condition: 'NEW' | 'USED' | 'REFURBISHED';
};

function formatPrice(n: number) {
  return new Intl.NumberFormat('uz-UZ').format(n) + " so'm";
}

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [showOrder, setShowOrder] = useState(false);

  const loadCart = () => {
    try {
      const cart: CartItem[] = JSON.parse(localStorage.getItem('cart') || '[]');
      setItems(cart);
    } catch {/* ignore */}
  };

  useEffect(() => {
    loadCart();
    window.addEventListener('cartUpdated', loadCart);
    return () => window.removeEventListener('cartUpdated', loadCart);
  }, []);

  const remove = (id: string) => {
    const updated = items.filter((i) => i.id !== id);
    setItems(updated);
    localStorage.setItem('cart', JSON.stringify(updated));
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const clearCart = () => {
    localStorage.removeItem('cart');
    setItems([]);
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const total = items.reduce((s, i) => s + i.salePrice, 0);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
            <ShoppingCart className="w-7 h-7 text-primary-600" />
            Savat
          </h1>
          {items.length > 0 && (
            <button onClick={clearCart} className="text-sm text-slate-400 hover:text-rose-500 transition-colors">
              Hammasini o&apos;chirish
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-slate-400">
            <ShoppingCart className="w-12 h-12 mb-3" />
            <p className="text-lg font-medium">Savat bo&apos;sh</p>
            <Link href="/" className="mt-4 text-primary-600 hover:underline text-sm font-medium">
              Katalogga o&apos;tish
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Items */}
            <div className="lg:col-span-2 space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-4 shadow-sm"
                >
                  <Link href={`/phones/${item.id}`} className="shrink-0">
                    <div className="w-16 h-16 bg-slate-100 rounded-xl overflow-hidden relative">
                      {item.photoUrl ? (
                        <Image
                          src={item.photoUrl}
                          alt={item.model}
                          fill
                          className="object-contain p-1"
                          sizes="64px"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full text-slate-300 text-2xl">📱</div>
                      )}
                    </div>
                  </Link>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-slate-500 font-medium">{item.brand}</p>
                    <Link href={`/phones/${item.id}`}>
                      <p className="font-semibold text-slate-900 text-sm leading-snug hover:text-primary-600 transition-colors">
                        {item.model} {item.storageGB}GB — {item.color}
                      </p>
                    </Link>
                    <p className="text-primary-600 font-bold text-sm mt-0.5">{formatPrice(item.salePrice)}</p>
                  </div>
                  <button
                    onClick={() => remove(item.id)}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Summary */}
            <div>
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm sticky top-24">
                <h2 className="font-bold text-slate-900 mb-4">Jami</h2>
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm text-slate-600">
                    <span>Mahsulotlar ({items.length} ta)</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                </div>
                <div className="border-t border-slate-100 pt-4 mb-6">
                  <div className="flex justify-between font-bold text-lg">
                    <span>Jami:</span>
                    <span className="text-primary-600">{formatPrice(total)}</span>
                  </div>
                </div>
                <button
                  onClick={() => setShowOrder(true)}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 transition-colors"
                >
                  Buyurtma berish
                  <ArrowRight className="w-4 h-4" />
                </button>
                <Link href="/" className="block text-center mt-3 text-sm text-slate-500 hover:text-slate-700 transition-colors">
                  Xarid davom ettirish
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />

      {showOrder && (
        <OrderModal
          items={items}
          onClose={() => setShowOrder(false)}
          onSuccess={() => {
            clearCart();
            setShowOrder(false);
          }}
        />
      )}
    </div>
  );
}
