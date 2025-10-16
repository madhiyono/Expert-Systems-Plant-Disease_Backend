/*
  Warnings:

  - You are about to drop the column `bobot_trained` on the `tb_gejala` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[nama_config]` on the table `tb_config` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `tb_gejala` DROP COLUMN `bobot_trained`;

-- CreateIndex
CREATE UNIQUE INDEX `tb_config_nama_config_key` ON `tb_config`(`nama_config`);
