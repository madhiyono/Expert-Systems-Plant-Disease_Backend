import express from "express";
import { PrismaClient } from "@prisma/client";
import { authenticateToken } from "../utils/Middleware.mjs";
import path from "path";
import Randomstring from "randomstring";
import multer from "multer";
import excel from "exceljs";

const prisma = new PrismaClient();
const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer({ storage });

router.get("/", authenticateToken, async (req, res) => {
  const training = await prisma.tb_training.findMany({
    orderBy: [
      {
        created_at: "desc",
      },
    ],
  });

  if (training) {
    res.json(training);
  } else {
    res.status(404).json("Data Training Tidak Ditemukan");
  }
});

router.get("/download", authenticateToken, (req, res) => {
  res.sendFile(path.resolve("resources/TrainingDataTemplate.xlsx"));
});

router.post("/", upload.single("file"), authenticateToken, async (req, res) => {
  if (!req.file) {
    res.status(400).json("Tidak Ada File Yang Diupload");
  } else if (
    req.file.mimetype !==
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  ) {
    res.status(400).json("Tipe Data Salah!");
  } else {
    const fileBuffer = req.file.buffer;
    const workbook = new excel.Workbook();
    await workbook.xlsx.load(fileBuffer);

    const sheet = workbook.getWorksheet(1);

    const data = [];
    sheet.eachRow((row, rowNumber) => {
      if (rowNumber !== 1) {
        const rowData = row.values;

        const validData = rowData.filter(
          (item) => item !== null && item !== undefined && item !== ""
        );

        if (validData.length > 0) {
          const id = Randomstring.generate({
            length: 10,
            charset: "alphanumeric",
          });
          const trainingArray = validData[0].split(",").map((data) => {
            return +data;
          });
          const target = validData[1];
          data.push({
            id,
            training_data: trainingArray,
            target,
          });
        }
      }
    });

    const tambahTraining = await prisma.tb_training.createMany({
      data,
    });
    res.json(tambahTraining);
  }
});

router.delete("/", authenticateToken, async (req, res) => {
  const hapusTraining = await prisma.tb_training.deleteMany({});
  res.json(hapusTraining);
});

export default router;
