import express from "express";
import { PrismaClient } from "@prisma/client";
import { authenticateToken } from "../utils/Middleware.mjs";

const prisma = new PrismaClient();
const router = express.Router();

router.get("/", authenticateToken, async (req, res) => {
  const penyakit = await prisma.tb_penyakit.findMany();

  if (penyakit) {
    res.json(penyakit);
  } else {
    res.status(404).json("Data Penyakit Tidak Ditemukan");
  }
});

router.get("/:id", authenticateToken, async (req, res) => {
  const id = req.params.id;

  if (!id) {
    res.status(400).json("ID Diperlukan");
  } else {
    const penyakit = await prisma.tb_penyakit.findFirst({
      where: { id },
    });

    if (penyakit) {
      res.json(penyakit);
    } else {
      res.status(404).json("Penyakit Tidak Ditemukan");
    }
  }
});

router.post("/", authenticateToken, async (req, res) => {
  const { id, nama_penyakit, keterangan_penyakit, solusi } = req.body;

  if (!id || !nama_penyakit || !keterangan_penyakit || !solusi) {
    res.status(400).json("Data Diperlukan");
  } else if (
    typeof id !== "string" ||
    typeof nama_penyakit !== "string" ||
    typeof keterangan_penyakit !== "string" ||
    typeof solusi !== "string"
  ) {
    res.status(400).json("Tipe Data Salah!");
  } else {
    const tambahPenyakit = await prisma.tb_penyakit.upsert({
      where: { id },
      update: {
        id,
        nama_penyakit,
        keterangan_penyakit,
        solusi,
      },
      create: {
        id,
        nama_penyakit,
        keterangan_penyakit,
        solusi,
      },
    });

    res.json(tambahPenyakit);
  }
});

router.put("/:id", authenticateToken, async (req, res) => {
  const id = req.params.id;
  const { nama_penyakit, keterangan_penyakit, solusi } = req.body;

  if (!id || !nama_penyakit || !keterangan_penyakit || !solusi) {
    res.status(400).json("Data Diperlukan");
  } else if (
    typeof nama_penyakit !== "string" ||
    typeof keterangan_penyakit !== "string" ||
    typeof solusi !== "string"
  ) {
    res.status(400).json("Tipe Data Salah!");
  } else {
    const penyakit = await prisma.tb_penyakit.findFirst({
      where: { id },
    });

    if (penyakit) {
      const updatePenyakit = await prisma.tb_penyakit.update({
        where: { id },
        data: {
          nama_penyakit,
          keterangan_penyakit,
          solusi,
        },
      });

      res.json(updatePenyakit);
    } else {
      res.status(404).json("Penyakit Tidak Ditemukan");
    }
  }
});

router.delete("/:id", authenticateToken, async (req, res) => {
  const id = req.params.id;

  if (!id) {
    res.status(400).json("ID Diperlukan");
  } else {
    const penyakit = await prisma.tb_penyakit.findFirst({
      where: { id },
    });

    if (penyakit) {
      const hapusPenyakit = await prisma.tb_penyakit.delete({
        where: { id },
      });

      res.json(hapusPenyakit);
    } else {
      res.status(404).json("Penyakit Tidak Ditemukan");
    }
  }
});

export default router;
