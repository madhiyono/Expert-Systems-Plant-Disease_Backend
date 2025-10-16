/*
  Warnings:

  - The primary key for the `tb_training` table will be changed. If it partially fails, the table could be left without primary key constraint.

*/
-- AlterTable
ALTER TABLE `tb_training` DROP PRIMARY KEY,
    MODIFY `id` VARCHAR(10) NOT NULL,
    ADD PRIMARY KEY (`id`);

-- CreateTable
CREATE TABLE `tb_rule` (
    `id` VARCHAR(10) NOT NULL,
    `gejala_id` VARCHAR(3) NOT NULL,
    `pilihan_iya` VARCHAR(6) NOT NULL,
    `pilihan_tidak` VARCHAR(6) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
