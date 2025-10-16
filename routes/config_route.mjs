import express from "express";
import { PrismaClient } from "@prisma/client";
import { authenticateToken } from "../utils/Middleware.mjs";

const prisma = new PrismaClient();
const router = express.Router();

router.get("/", authenticateToken, async (req, res) => {
  const config = await prisma.tb_config.findMany();

  if (config) {
    res.json(config);
  } else {
    res.status(404).json("Data Config Tidak Ditemukan");
  }
});

router.put("/:id", authenticateToken, async (req, res) => {
  const id = req.params.id;
  const { value } = req.body;

  if (!id || !value) {
    res.status(400).json("Data Diperlukan");
  } else {
    const config = await prisma.tb_config.findFirst({
      where: { id },
    });

    if (config) {
      const updateConfig = await prisma.tb_config.update({
        where: { id },
        data: {
          value
        },
      });

      res.json(updateConfig);
    } else {
      res.status(404).json("Config Tidak Ditemukan");
    }
  }
});

export default router;
