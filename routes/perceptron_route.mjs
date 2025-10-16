import express from "express";
import { PrismaClient } from "@prisma/client";
import { authenticateToken } from "../utils/Middleware.mjs";
import Randomstring from "randomstring";
import * as tf from "@tensorflow/tfjs";

const prisma = new PrismaClient();
const router = express.Router();

async function trainPerceptron() {
  // Mengambil Settingan Perceptron
  const dataConfig = {};
  const responseConfig = await prisma.tb_config.findMany();
  if (responseConfig) {
    responseConfig
      .filter((field) => field.nama_config !== "Accuracy")
      .map((field) => {
        const formattedLabel = field.nama_config.replaceAll(" ", "_");
        dataConfig[formattedLabel] = +field.value;
      });
  }

  // Mengambil Bobot Awal Setiap Gejala
  const bobotGejala = [];
  const responseGejala = await prisma.tb_gejala.findMany();
  if (responseGejala) {
    responseGejala.map((data) => {
      bobotGejala.push(+data.bobot_awal);
    });
  }

  // Mengambil Data Training
  const dataGejalaTraining = [];
  const dataTargetTraining = [];
  const responseTraining = await prisma.tb_training.findMany();
  if (responseTraining) {
    responseTraining.map((data) => {
      if (data.training_data.length === bobotGejala.length) {
        dataGejalaTraining.push(data.training_data);
        dataTargetTraining.push(data.target);
      }
    });
  }

  // Mengalikan Data Gejala Training dengan Bobot Gejala
  const dataGejalaTrainingWeight = [];
  const tensorBobotGejala = tf.tensor(bobotGejala);
  dataGejalaTraining.map((data) => {
    const tensorDataGejala = tf.tensor(data);
    const hasilPerkalian = tf.mul(tensorDataGejala, tensorBobotGejala);
    dataGejalaTrainingWeight.push(hasilPerkalian.arraySync());

    // Hapus Tensor
    tensorDataGejala.dispose();
    hasilPerkalian.dispose();
  });

  // Hapus Tensor
  tensorBobotGejala.dispose();

  const tensorDataGejalaTrainingWeight = tf.tensor(dataGejalaTrainingWeight);

  // Mengambil Label Penyakit (ID)
  const labelPenyakit = [];
  const responsePenyakit = await prisma.tb_penyakit.findMany();
  if (responsePenyakit) {
    responsePenyakit.map((data) => {
      labelPenyakit.push(data.id);
    });
  }

  // Membuat Kamus Untuk Menghubungkan Label Dengan Index
  const labelToIndexPenyakit = {};
  labelPenyakit.forEach((label, index) => {
    labelToIndexPenyakit[label] = index;
  });

  // Mengubah Label Menjadi Index
  const dataTargetTrainingIndices = dataTargetTraining.map(
    (label) => labelToIndexPenyakit[label]
  );

  // Membuat array nol untuk representasi one-hot
  const numClasses = labelPenyakit.length;
  const dataTargetTrainingEncoded = dataTargetTrainingIndices.map((index) => {
    const oneHot = new Array(numClasses).fill(0);
    oneHot[index] = 1;
    return oneHot;
  });
  const tensorDataTargetTrainingEncoded = tf.tensor(dataTargetTrainingEncoded);

  // Membangun Model Perceptron Dengan Fungsi Aktivasi Softmax
  const model = tf.sequential();
  model.add(
    tf.layers.dense({
      units: labelPenyakit.length,
      activation: "softmax",
      inputShape: [bobotGejala.length],
      kernelRegularizer: tf.regularizers.l2({
        l2: dataConfig.Koefisien_Regularizer_L2,
      }),
    })
  );

  // Kompilasi model dengan SGD Optimizer
  const optimizer = tf.train.sgd(dataConfig.SGD_Learning_Rate);
  model.compile({
    optimizer,
    loss: "categoricalCrossentropy",
    metrics: ["accuracy"],
  });

  try {
    // Melatih Model
    const history = await model.fit(
      tensorDataGejalaTrainingWeight,
      tensorDataTargetTrainingEncoded,
      {
        epochs: dataConfig.Epochs,
        batchSize: dataConfig.Batch_Size,
      }
    );

    return [model, history];
  } catch (error) {
    console.error(error);
  }
}

router.get("/train", authenticateToken, async (req, res) => {
  const [model, history] = await trainPerceptron();

  const accuracy = history.history.acc[history.history.acc.length - 1];
  const formattedAccuracy = (accuracy * 100).toFixed(2);
  const updateAccuracy = await prisma.tb_config.update({
    where: { nama_config: "Accuracy" },
    data: {
      value: formattedAccuracy,
    },
  });

  res.json(updateAccuracy);
});

router.post("/predict", authenticateToken, async (req, res) => {
  const { user_id, testing_data } = req.body;

  if (!user_id || !testing_data) {
    res.status(400).json("Data Diperlukan");
  } else {
    const [model, history] = await trainPerceptron();

    // Mengubah String Menjadi Array
    const arrayTestingData = testing_data.split(",");
    const formattedArrayTestingData = arrayTestingData.map((data) => {
      return +data;
    });

    // Mengambil Bobot Awal Setiap Gejala
    const bobotGejala = [];
    const responseGejala = await prisma.tb_gejala.findMany();
    if (responseGejala) {
      responseGejala.map((data) => {
        bobotGejala.push(+data.bobot_awal);
      });
    }

    // Mengambil Label Penyakit (ID)
    const labelPenyakit = [];
    const responsePenyakit = await prisma.tb_penyakit.findMany();
    if (responsePenyakit) {
      responsePenyakit.map((data) => {
        labelPenyakit.push(data.id);
      });
    }

    const tensorBobotGejala = tf.tensor(bobotGejala);
    const tensorTestingData = tf.tensor(formattedArrayTestingData);

    // Mengalikan Data Testing dengan Bobot Gejala
    const hasilPerkalian = tf.mul(tensorBobotGejala, tensorTestingData);

    const testingDataWeight = hasilPerkalian.arraySync();
    const tensorTestingDataWeight = tf.tensor([testingDataWeight]);

    const prediction = model.predict(tensorTestingDataWeight);

    // Mendapatkan Index Penyakit Dengan Probabilitas Tertinggi
    const predictedIndexPenyakit = prediction.argMax(1).dataSync()[0];

    // Mendapatkan ID Penyakit Berdasarkan Index
    const predictedPenyakit = labelPenyakit[predictedIndexPenyakit];

    // Memasukkan Data Ke Database
    const idHistory = Randomstring.generate({
      length: 10,
      charset: "alphanumeric",
    });
    const idTraining = Randomstring.generate({
      length: 10,
      charset: "alphanumeric",
    });
    const tambahHistory = await prisma.tb_history.create({
      data: {
        id: idHistory,
        user_id,
        testing_data: formattedArrayTestingData,
        result_id: predictedPenyakit,
      },
    });
    const tambahTraining = await prisma.tb_training.create({
      data: {
        id: idTraining,
        training_data: formattedArrayTestingData,
        target: predictedPenyakit,
      },
    });

    res.json({
      tambahHistory,
      tambahTraining,
    });
  }
});

export default router;
