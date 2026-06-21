import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendTelegramMessage, formatOrderNotification } from '@/lib/telegram';
import { z } from 'zod';

const schema = z.object({
  customerName: z.string().optional().nullable(),
  phoneNumber: z.string().min(5),
  message: z.string().optional().nullable(),
  totalAmount: z.number().positive(),
  items: z.array(
    z.object({
      phoneId: z.string(),
      phoneName: z.string(),
      phoneBrand: z.string(),
      phoneColor: z.string(),
      storageGB: z.number(),
      price: z.number(),
      photoUrl: z.string().optional().nullable(),
    })
  ).min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = schema.parse(body);

    const order = await prisma.webOrder.create({
      data: {
        customerName: data.customerName,
        phoneNumber: data.phoneNumber,
        message: data.message,
        totalAmount: data.totalAmount,
        status: 'PENDING',
        items: {
          create: data.items.map((item) => ({
            phoneId: item.phoneId,
            phoneName: item.phoneName,
            phoneBrand: item.phoneBrand,
            phoneColor: item.phoneColor,
            storageGB: item.storageGB,
            price: item.price,
            photoUrl: item.photoUrl,
          })),
        },
      },
      include: { items: true },
    });

    // Send Telegram notification (non-blocking)
    const text = formatOrderNotification({
      customerName: order.customerName,
      phoneNumber: order.phoneNumber,
      items: order.items.map((i) => ({
        phoneBrand: i.phoneBrand,
        phoneName: i.phoneName,
        storageGB: i.storageGB,
        phoneColor: i.phoneColor,
        price: Number(i.price),
      })),
      totalAmount: Number(order.totalAmount),
      message: order.message,
      orderId: order.id,
    });
    sendTelegramMessage(text).catch(() => {});

    return NextResponse.json({ success: true, orderId: order.id });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation error', details: err.errors }, { status: 400 });
    }
    console.error(err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
