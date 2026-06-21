import { NextRequest, NextResponse } from 'next/server';
import { sendTelegramMessage, formatContactMessage } from '@/lib/telegram';
import { z } from 'zod';

const schema = z.object({
  name: z.string().min(1),
  phone: z.string().min(5),
  message: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = schema.parse(body);
    await sendTelegramMessage(formatContactMessage(data));
    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation error' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
