/*
  Warnings:

  - You are about to drop the column `aktif` on the `tb_users` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `tb_users` DROP COLUMN `aktif`,
    ADD COLUMN `status` ENUM('Aktif', 'Belum Aktif') NOT NULL DEFAULT 'Belum Aktif';
