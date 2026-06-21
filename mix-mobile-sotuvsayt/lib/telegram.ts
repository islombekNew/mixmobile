export async function sendTelegramMessage(text: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID;
  if (!token || !chatId) return;

  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' }),
    });
  } catch {
    // Telegram xatosi saytni to'xtatmasin
  }
}

export function formatOrderNotification(params: {
  customerName?: string | null;
  phoneNumber: string;
  items: { phoneBrand: string; phoneName: string; storageGB: number; phoneColor: string; price: number }[];
  totalAmount: number;
  message?: string | null;
  orderId: string;
}) {
  const { customerName, phoneNumber, items, totalAmount, message, orderId } = params;

  const itemLines = items
    .map(
      (i) =>
        `  • ${i.phoneBrand} ${i.phoneName} ${i.storageGB}GB (${i.phoneColor}) — ${formatPrice(i.price)}`
    )
    .join('\n');

  const now = new Date();
  const timeStr = now.toLocaleString('uz-UZ', {
    timeZone: 'Asia/Tashkent',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return `🛒 <b>Yangi buyurtma!</b>

👤 Mijoz: ${customerName || 'Ko\'rsatilmagan'}
📱 Telefon: <code>${phoneNumber}</code>
🆔 Buyurtma: #${orderId.slice(-6).toUpperCase()}

📦 <b>Mahsulotlar:</b>
${itemLines}

💰 <b>Jami: ${formatPrice(totalAmount)}</b>${message ? `\n💬 Xabar: ${message}` : ''}

⏰ Vaqt: ${timeStr}`;
}

export function formatContactMessage(params: { name: string; phone: string; message: string }) {
  const now = new Date();
  const timeStr = now.toLocaleString('uz-UZ', {
    timeZone: 'Asia/Tashkent',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return `📩 <b>Yangi xabar!</b>

👤 Ism: ${params.name}
📱 Telefon: <code>${params.phone}</code>
💬 Xabar: ${params.message}

⏰ Vaqt: ${timeStr}`;
}

function formatPrice(amount: number) {
  return new Intl.NumberFormat('uz-UZ').format(amount) + " so'm";
}
