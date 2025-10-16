-- CreateTable
CREATE TABLE `tb_penyakit` (
    `id` VARCHAR(10) NOT NULL,
    `nama_penyakit` VARCHAR(30) NOT NULL,
    `keterangan_penyakit` TEXT NOT NULL,
    `solusi` TEXT NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `tb_gejala` (
    `id` VARCHAR(10) NOT NULL,
    `nama_gejala` VARCHAR(30) NOT NULL,
    `keterangan_gejala` TEXT NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `tb_training` (
    `id` VARCHAR(10) NOT NULL,
    `training_data` TEXT NOT NULL,
    `target` VARCHAR(10) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `tb_config` (
    `id` VARCHAR(10) NOT NULL,
    `nama_config` VARCHAR(20) NOT NULL,
    `value` VARCHAR(10) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
