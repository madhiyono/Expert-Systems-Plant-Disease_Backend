/*
  Warnings:

  - You are about to alter the column `password` on the `tb_users` table. The data in that column could be lost. The data in that column will be cast from `VarBinary(100)` to `VarChar(100)`.

*/
-- AlterTable
ALTER TABLE `tb_users` MODIFY `password` VARCHAR(100) NOT NULL;
