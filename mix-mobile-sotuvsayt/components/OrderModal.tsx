'use client';

import { useState } from 'react';
import { X, Send, User, Phone, MessageSquare, CheckCircle } from 'lucide-react';

type CartItem = {
  id: string;
  brand: string;
  model: string;
  color: string;
  storageGB: number;
  salePrice: number;
  photoUrl?: string | null;
};

type OrderModalProps = {
  items: CartItem[];
  onClose: () => void;
  onSuccess: () => void;
};

export default function OrderModal({ items, onClose, onSuccess }: OrderModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const total = items.reduce((s, i) => s + i.salePrice, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) {
      setError('Telefon raqam kiritish majburiy');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: name.trim() || null,
          phoneNumber: phone.trim(),
          message: message.trim() || null,
          items: items.map((i) => ({
            phoneId: i.id,
            phoneName: i.model,
            phoneBrand: i.brand,
            phoneColor: i.color,
            storageGB: i.storageGB,
            price: i.salePrice,
            photoUrl: i.photoUrl || null,
          })),
          totalAmount: total,
        }),
      });
      if (!res.ok) throw new Error('Xatolik');
      setDone(true);
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 2500);
    } catch {
      setError("Xatolik yuz berdi. Iltimos qayta urinib ko'ring.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md relative overflow-hidden">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5 text-slate-500" />
        </button>

        {done ? (
          <div className="p-8 text-center">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-emerald-600" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Buyurtma qabul qilindi!</h2>
            <p className="text-slate-500 text-sm">
              Tez orada admin siz bilan bog&apos;lanadi. Telegram orqali ham kuzatib boring.
            </p>
          </div>
        ) : (
          <>
            <div className="p-6 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-900">Buyurtma rasmiylashtirish</h2>
              <p className="text-sm text-slate-500 mt-1">
                {items.length} ta mahsulot · {new Intl.NumberFormat('uz-UZ').format(total)} so&apos;m
              </p>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  <User className="w-4 h-4 inline mr-1" />
                  Ismingiz (ixtiyoriy)
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ism familiya"
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  <Phone className="w-4 h-4 inline mr-1" />
                  Telefon raqam <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+998 90 123 45 67"
                  required
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  <MessageSquare className="w-4 h-4 inline mr-1" />
                  Xabar (ixtiyoriy)
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Savol yoki izoh..."
                  rows={3}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-slate-50 resize-none"
                />
              </div>

              {error && (
                <p className="text-sm text-rose-600 bg-rose-50 px-3 py-2 rounded-xl">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 transition-colors disabled:opacity-60"
              >
                {loading ? (
                  <span className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Buyurtma yuborish
                  </>
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
