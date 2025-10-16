import express from "express";
import { PrismaClient } from "@prisma/client";
import { authenticateToken } from "../utils/Middleware.mjs";

const prisma = new PrismaClient();
const router = express.Router();

router.get("/", authenticateToken, async (req, res) => {
  const gejala = await prisma.tb_gejala.findMany();

  if (gejala) {
    res.json(gejala);
  } else {
    res.status(404).json("Data Gejala Tidak Ditemukan");
  }
});

router.get("/:id", authenticateToken, async (req, res) => {
  const id = req.params.id;

  if (!id) {
    res.status(400).json("ID Diperlukan");
  } else {
    const gejala = await prisma.tb_gejala.findFirst({
      where: { id },
    });

    if (gejala) {
      res.json(gejala);
    } else {
      res.status(404).json("Gejala Tidak Ditemukan");
    }
  }
});

router.post("/", authenticateToken, async (req, res) => {
  const { id, nama_gejala, bobot_awal, pertanyaan_gejala, keterangan_gejala } =
    req.body;

  if (
    !id ||
    !nama_gejala ||
    !bobot_awal ||
    !pertanyaan_gejala ||
    !keterangan_gejala
  ) {
    res.status(400).json("Data Diperlukan");
  } else if (
    typeof id !== "string" ||
    typeof nama_gejala !== "string" ||
    typeof bobot_awal !== "number" ||
    typeof pertanyaan_gejala !== "string" ||
    typeof keterangan_gejala !== "string"
  ) {
    res.status(400).json("Tipe Data Salah!");
  } else {
    const tambahGejala = await prisma.tb_gejala.upsert({
      where: { id },
      update: {
        id,
        nama_gejala,
        bobot_awal,
        pertanyaan_gejala,
        keterangan_gejala,
      },
      create: {
        id,
        nama_gejala,
        bobot_awal,
        pertanyaan_gejala,
        keterangan_gejala,
      },
    });

    res.json(tambahGejala);
  }
});

router.put("/:id", authenticateToken, async (req, res) => {
  const id = req.params.id;
  const { nama_gejala, bobot_awal, pertanyaan_gejala, keterangan_gejala } =
    req.body;

  if (
    !id ||
    !nama_gejala ||
    !bobot_awal ||
    !pertanyaan_gejala ||
    !keterangan_gejala
  ) {
    res.status(400).json("Data Diperlukan");
  } else if (
    typeof nama_gejala !== "string" ||
    typeof bobot_awal !== "number" ||
    typeof pertanyaan_gejala !== "string" ||
    typeof keterangan_gejala !== "string"
  ) {
    res.status(400).json("Tipe Data Salah!");
  } else {
    const gejala = await prisma.tb_gejala.findFirst({
      where: { id },
    });

    if (gejala) {
      const updateGejala = await prisma.tb_gejala.update({
        where: { id },
        data: {
          nama_gejala,
          bobot_awal,
          pertanyaan_gejala,
          keterangan_gejala,
        },
      });

      res.json(updateGejala);
    } else {
      res.status(404).json("Gejala Tidak Ditemukan");
    }
  }
});

router.delete("/:id", authenticateToken, async (req, res) => {
  const id = req.params.id;

  if (!id) {
    res.status(400).json("ID Diperlukan");
  } else {
    const gejala = await prisma.tb_gejala.findFirst({
      where: { id },
    });

    if (gejala) {
      const hapusGejala = await prisma.tb_gejala.delete({
        where: { id },
      });

      res.json(hapusGejala);
    } else {
      res.status(404).json("Gejala Tidak Ditemukan");
    }
  }
});

export default router;
