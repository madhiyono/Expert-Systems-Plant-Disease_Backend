/*
  Warnings:

  - The primary key for the `tb_gejala` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `id` on the `tb_gejala` table. The data in that column could be lost. The data in that column will be cast from `VarChar(10)` to `VarChar(3)`.
  - You are about to alter the column `testing_data` on the `tb_history` table. The data in that column could be lost. The data in that column will be cast from `Text` to `Json`.
  - You are about to alter the column `result_id` on the `tb_history` table. The data in that column could be lost. The data in that column will be cast from `VarChar(10)` to `VarChar(3)`.
  - The primary key for the `tb_penyakit` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `id` on the `tb_penyakit` table. The data in that column could be lost. The data in that column will be cast from `VarChar(10)` to `VarChar(3)`.
  - The primary key for the `tb_training` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `id` on the `tb_training` table. The data in that column could be lost. The data in that column will be cast from `VarChar(10)` to `Int`.
  - You are about to alter the column `training_data` on the `tb_training` table. The data in that column could be lost. The data in that column will be cast from `Text` to `Json`.
  - You are about to alter the column `target` on the `tb_training` table. The data in that column could be lost. The data in that column will be cast from `VarChar(10)` to `VarChar(3)`.
  - Added the required column `update_at` to the `tb_config` table without a default value. This is not possible if the table is not empty.
  - Added the required column `bobot_awal` to the `tb_gejala` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `tb_history` DROP FOREIGN KEY `tb_history_result_id_fkey`;

-- AlterTable
ALTER TABLE `tb_config` ADD COLUMN `update_at` DATETIME(3) NOT NULL;

-- AlterTable
ALTER TABLE `tb_gejala` DROP PRIMARY KEY,
    ADD COLUMN `bobot_awal` DECIMAL(3, 2) NOT NULL,
    ADD COLUMN `bobot_trained` DECIMAL(3, 2) NOT NULL DEFAULT 0,
    MODIFY `id` VARCHAR(3) NOT NULL,
    ADD PRIMARY KEY (`id`);

-- AlterTable
ALTER TABLE `tb_history` ADD COLUMN `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    MODIFY `testing_data` JSON NOT NULL,
    MODIFY `result_id` VARCHAR(3) NOT NULL;

-- AlterTable
ALTER TABLE `tb_penyakit` DROP PRIMARY KEY,
    MODIFY `id` VARCHAR(3) NOT NULL,
    ADD PRIMARY KEY (`id`);

-- AlterTable
ALTER TABLE `tb_training` DROP PRIMARY KEY,
    ADD COLUMN `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    MODIFY `id` INTEGER NOT NULL AUTO_INCREMENT,
    MODIFY `training_data` JSON NOT NULL,
    MODIFY `target` VARCHAR(3) NOT NULL,
    ADD PRIMARY KEY (`id`);

-- AddForeignKey
ALTER TABLE `tb_history` ADD CONSTRAINT `tb_history_result_id_fkey` FOREIGN KEY (`result_id`) REFERENCES `tb_penyakit`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
