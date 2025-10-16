import express from "express";
import { PrismaClient } from "@prisma/client";
import { authenticateToken } from "../utils/Middleware.mjs";

const prisma = new PrismaClient();
const router = express.Router();

router.get("/", authenticateToken, async (req, res) => {
  const history = await prisma.tb_history.findMany({
    include: {
      user: true,
      result: true,
    },
  });

  if (history) {
    res.json(history);
  } else {
    res.status(404).json("Data History Tidak Ditemukan");
  }
});

router.get("/user/:id", authenticateToken, async (req, res) => {
  const id = req.params.id;

  if (!id) {
    res.status(400).json("ID Diperlukan");
  } else {
    const history = await prisma.tb_history.findMany({
      where: {
        user_id: id,
      },
      include: {
        user: true,
        result: true,
      },
    });

    if (history) {
      res.json(history);
    } else {
      res.status(404).json("Data History Tidak Ditemukan");
    }
  }
});

router.get("/:id", authenticateToken, async (req, res) => {
  const id = req.params.id;

  if (!id) {
    res.status(400).json("ID Diperlukan");
  } else {
    const history = await prisma.tb_history.findFirst({
      where: {
        id,
      },
      include: {
        user: true,
        result: true,
      },
    });

    if (history) {
      res.json(history);
    } else {
      res.status(404).json("Data History Tidak Ditemukan");
    }
  }
});

export default router;
