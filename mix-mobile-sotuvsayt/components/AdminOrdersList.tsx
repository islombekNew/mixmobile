'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Clock, CheckCircle, XCircle, Package, ChevronDown, Phone, MessageSquare } from 'lucide-react';

type OrderItem = { id: string; phoneBrand: string; phoneName: string; storageGB: number; phoneColor: string; price: number };
type Order = {
  id: string; customerName: string | null; phoneNumber: string; message: string | null;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
  totalAmount: number; createdAt: string; items: OrderItem[];
};

const statusConfig = {
  PENDING:   { label: 'Kutilmoqda',      color: 'bg-amber-100 text-amber-700',   icon: Clock },
  CONFIRMED: { label: 'Tasdiqlandi',     color: 'bg-blue-100 text-blue-700',     icon: CheckCircle },
  CANCELLED: { label: 'Bekor qilindi',   color: 'bg-rose-100 text-rose-700',     icon: XCircle },
  COMPLETED: { label: 'Bajarildi',       color: 'bg-emerald-100 text-emerald-700', icon: Package },
};

function fmt(n: number) { return new Intl.NumberFormat('uz-UZ').format(n) + " so'm"; }
function fmtDate(d: string) {
  return new Date(d).toLocaleString('uz-UZ', {
    timeZone: 'Asia/Tashkent', day: '2-digit', month: '2-digit',
    year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export default function AdminOrdersList({ orders }: { orders: Order[]; currentStatus: string }) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [updating, setUpdating] = useState<string | null>(null);
  const router = useRouter();

  const updateStatus = async (id: string, status: string) => {
    setUpdating(id);
    await fetch(`/api/admin/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    setUpdating(null);
    startTransition(() => router.refresh());
  };

  return (
    <div className="space-y-3">
      {orders.map((order) => {
        const sc = statusConfig[order.status];
        const StatusIcon = sc.icon;
        const isOpen = expanded === order.id;
        const isUpdating = updating === order.id || pending;

        return (
          <div key={order.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div
              className="flex items-center gap-4 p-4 cursor-pointer hover:bg-slate-50 transition-colors"
              onClick={() => setExpanded(isOpen ? null : order.id)}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="font-mono text-xs text-slate-400">#{order.id.slice(-6).toUpperCase()}</span>
                  <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${sc.color}`}>
                    <StatusIcon className="w-3 h-3" />
                    {sc.label}
                  </span>
                </div>
                <div className="flex items-center gap-4 mt-1 flex-wrap">
                  <span className="flex items-center gap-1 text-sm font-medium text-slate-900">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {order.customerName ? `${order.customerName} · ` : ''}{order.phoneNumber}
                  </span>
                  <span className="text-sm font-bold text-primary-600">{fmt(order.totalAmount)}</span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">{fmtDate(order.createdAt)} · {order.items.length} ta mahsulot</p>
              </div>
              <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </div>

            {isOpen && (
              <div className="border-t border-slate-100 p-4 space-y-4">
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-2">MAHSULOTLAR</p>
                  <div className="space-y-2">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center justify-between text-sm">
                        <span className="text-slate-700">
                          {item.phoneBrand} {item.phoneName} {item.storageGB}GB ({item.phoneColor})
                        </span>
                        <span className="font-semibold text-slate-900">{fmt(item.price)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {order.message && (
                  <div className="bg-slate-50 rounded-xl p-3">
                    <p className="text-xs font-semibold text-slate-500 flex items-center gap-1 mb-1">
                      <MessageSquare className="w-3 h-3" /> MIJOZ XABARI
                    </p>
                    <p className="text-sm text-slate-700">{order.message}</p>
                  </div>
                )}

                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-2">STATUS O&apos;ZGARTIRISH</p>
                  <div className="flex gap-2 flex-wrap">
                    {(['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'] as const).map((s) => (
                      <button
                        key={s}
                        disabled={order.status === s || isUpdating}
                        onClick={() => updateStatus(order.id, s)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors disabled:opacity-40 ${
                          order.status === s ? statusConfig[s].color : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {isUpdating && updating === order.id ? '...' : statusConfig[s].label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
