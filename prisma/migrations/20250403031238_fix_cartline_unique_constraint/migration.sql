/*
  Warnings:

  - A unique constraint covering the columns `[cartId,productId]` on the table `CartLine` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "CartLine_cartId_key";

-- CreateIndex
CREATE UNIQUE INDEX "CartLine_cartId_productId_key" ON "CartLine"("cartId", "productId");
