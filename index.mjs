import express from "express";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import session from "express-session";
import cors from "cors";

// Import Routes
import auth_route from "./routes/auth_route.mjs";
import users_route from "./routes/users_route.mjs";
import penyakit_route from "./routes/penyakit_route.mjs";
import gejala_route from "./routes/gejala_route.mjs";
import config_route from "./routes/config_route.mjs";
import training_route from "./routes/training_route.mjs";
import perceptron_route from "./routes/perceptron_route.mjs";
import history_route from "./routes/history_route.mjs";

dotenv.config();
const app = express();
const port = process.env.PORT || 3000;

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false, maxAge: 30 * 60 * 1000 }, // Waktu kedaluwarsa sesi 30 menit
  })
);

app.use(
  cors({
    credentials: true,
    origin: ["http://localhost:5173"],
  })
);

app.use(bodyParser.json());

// Define Routes
app.use("/auth", auth_route);
app.use("/users", users_route);
app.use("/penyakit", penyakit_route);
app.use("/gejala", gejala_route);
app.use("/config", config_route);
app.use("/training", training_route);
app.use("/perceptron", perceptron_route);
app.use("/history", history_route);

// Menangani route yang tidak ditemukan
app.use((req, res) => {
  res.status(404).json("Rute Tidak Ditemukan");
});

// Menangani error server
app.use((err, req, res, next) => {
  console.error("Server error:", err);
  res.status(500).json("Internal Server Error");
});

app.listen(port, () => {
  console.log(`Server Berjalan di Port ${port}`);
});
