-- DropForeignKey
ALTER TABLE "Delivery" DROP CONSTRAINT "Delivery_cartId_fkey";

-- DropIndex
DROP INDEX "Delivery_cartId_key";

-- AlterTable
ALTER TABLE "Delivery" ALTER COLUMN "cartId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Delivery" ADD CONSTRAINT "Delivery_cartId_fkey" FOREIGN KEY ("cartId") REFERENCES "Cart"("id") ON DELETE SET NULL ON UPDATE CASCADE;
