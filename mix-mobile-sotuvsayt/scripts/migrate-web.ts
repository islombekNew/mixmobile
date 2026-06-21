import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.$executeRawUnsafe(`
    DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'OrderStatus') THEN
        CREATE TYPE "OrderStatus" AS ENUM ('PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED');
      END IF;
    END $$;
  `);

  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "web_orders" (
      "id"           TEXT NOT NULL,
      "customerName" TEXT,
      "phoneNumber"  TEXT NOT NULL,
      "message"      TEXT,
      "status"       "OrderStatus" NOT NULL DEFAULT 'PENDING',
      "totalAmount"  DECIMAL(12,2) NOT NULL,
      "createdAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "web_orders_pkey" PRIMARY KEY ("id")
    );
  `);

  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "web_order_items" (
      "id"         TEXT NOT NULL,
      "phoneId"    TEXT NOT NULL,
      "phoneName"  TEXT NOT NULL,
      "phoneBrand" TEXT NOT NULL,
      "phoneColor" TEXT NOT NULL,
      "storageGB"  INTEGER NOT NULL,
      "price"      DECIMAL(12,2) NOT NULL,
      "photoUrl"   TEXT,
      "orderId"    TEXT NOT NULL,
      CONSTRAINT "web_order_items_pkey" PRIMARY KEY ("id"),
      CONSTRAINT "web_order_items_orderId_fkey" FOREIGN KEY ("orderId")
        REFERENCES "web_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE
    );
  `);

  await prisma.$executeRawUnsafe(`
    CREATE INDEX IF NOT EXISTS "web_orders_phoneNumber_idx" ON "web_orders"("phoneNumber");
  `);
  await prisma.$executeRawUnsafe(`
    CREATE INDEX IF NOT EXISTS "web_orders_status_idx" ON "web_orders"("status");
  `);

  console.log('✅ web_orders va web_order_items jadvallari muvaffaqiyatli yaratildi!');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
