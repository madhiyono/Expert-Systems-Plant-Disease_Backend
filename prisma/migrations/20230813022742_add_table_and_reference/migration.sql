/*
  Warnings:

  - Added the required column `pertanyaan_gejala` to the `tb_gejala` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `tb_gejala` ADD COLUMN `pertanyaan_gejala` VARCHAR(255) NOT NULL;

-- CreateTable
CREATE TABLE `tb_history` (
    `id` VARCHAR(10) NOT NULL,
    `user_id` VARCHAR(10) NOT NULL,
    `testing_data` TEXT NOT NULL,
    `result_id` VARCHAR(10) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `tb_history` ADD CONSTRAINT `tb_history_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `tb_users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tb_history` ADD CONSTRAINT `tb_history_result_id_fkey` FOREIGN KEY (`result_id`) REFERENCES `tb_penyakit`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
