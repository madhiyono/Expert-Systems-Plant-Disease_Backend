import express from "express";
import { PrismaClient } from "@prisma/client";
import { authenticateToken } from "../utils/Middleware.mjs";

const prisma = new PrismaClient();
const router = express.Router();

router.get("/", authenticateToken, async (req, res) => {
  const users = await prisma.tb_users.findMany();

  if (users) {
    res.json(users);
  } else {
    res.status(404).json("Data User Tidak Ditemukan");
  }
});

router.get("/user/:id", authenticateToken, async (req, res) => {
  const id = req.params.id;

  if (!id) {
    res.status(400).json("ID Diperlukan");
  } else {
    const user = await prisma.tb_users.findFirst({
      where: { id },
    });

    if (user) {
      res.json(user);
    } else {
      res.status(404).json("User Tidak Ditemukan");
    }
  }
});

router.put("/user/:id", authenticateToken, async (req, res) => {
  const id = req.params.id;
  const { level, status } = req.body;

  if (!id || !level || !status) {
    res.status(400).json("Data Diperlukan");
  } else if (typeof level !== "string" || typeof status !== "string") {
    res.status(400).json("Tipe Data Salah!");
  } else {
    const user = await prisma.tb_users.findFirst({
      where: { id },
    });

    if (user) {
      const updateUser = await prisma.tb_users.update({
        where: { id },
        data: {
          level,
          status,
        },
      });

      res.json(updateUser);
    } else {
      res.status(404).json("User Tidak Ditemukan");
    }
  }
});

router.delete("/user/:id", authenticateToken, async (req, res) => {
  const id = req.params.id;

  if (!id) {
    res.status(400).json("ID Diperlukan");
  } else {
    const user = await prisma.tb_users.findFirst({
      where: { id },
    });

    if (user) {
      const historyUser = await prisma.tb_history.findMany({
        where: { user_id: id },
      });

      if (historyUser.length > 0) {
        const deleteHistory = await prisma.tb_history.deleteMany({
          where: { user_id: id },
        });
      }

      const hapusUser = await prisma.tb_users.delete({
        where: { id },
      });

      res.json(hapusUser);
    } else {
      res.status(404).json("User Tidak Ditemukan");
    }
  }
});

export default router;
