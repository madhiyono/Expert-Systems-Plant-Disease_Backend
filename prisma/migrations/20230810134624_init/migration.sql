-- CreateTable
CREATE TABLE `tb_users` (
    `id` VARCHAR(10) NOT NULL,
    `nama_lengkap` VARCHAR(30) NOT NULL,
    `email` VARCHAR(50) NOT NULL,
    `password` VARBINARY(100) NOT NULL,
    `level` ENUM('Administrator', 'User') NOT NULL DEFAULT 'User',
    `aktif` ENUM('Aktif', 'Belum Aktif') NOT NULL DEFAULT 'Belum Aktif',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `update_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
