import express from "express";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import { sendEmailText } from "../utils/Email.mjs";
import { v4 } from "uuid";
import Randomstring from "randomstring";
import { generateToken } from "../utils/Auth.mjs";

const prisma = new PrismaClient();
const router = express.Router();
const salt = bcrypt.genSaltSync(10);

router.post("/register", async (req, res) => {
  const session = req.session;
  const { nama_lengkap, email, password } = req.body;

  if (!nama_lengkap || !email || !password) {
    res.status(400).json("Nama, Email dan Password Diperlukan");
  } else {
    const existingEmail = await prisma.tb_users.findFirst({
      where: { email },
    });

    if (!existingEmail) {
      const id = Randomstring.generate({
        length: 10,
        charset: "alphanumeric",
      });
      const hashPassword = bcrypt.hashSync(password, salt);
      const user = await prisma.tb_users.create({
        data: {
          id,
          nama_lengkap,
          email,
          password: hashPassword,
        },
      });

      const urlId = v4();
      session.urlId = urlId;
      sendEmailText(
        email,
        "Verifikasi Registrasi Akun Sistem Pakar Hidroponik Anda",
        `Silahkan Klik Link Berikut Untuk Mengkonfirmasi Email Anda: http://sphidroponik.cloud/activate/${urlId}`
      )
        .then(() => {
          res.status(200).json(["Email Berhasil Dikirim", id]);
        })
        .catch((error) => {
          console.error("Gagal Mengirim Email:", error);
          res.status(500).json("Gagal Mengirim Email");
        });
    } else {
      res.status(409).json("Email Sudah Ada");
    }
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json("Email dan Password Diperlukan");
  } else {
    const user = await prisma.tb_users.findFirst({
      where: { email },
    });

    if (user) {
      if (user.status === "Aktif") {
        if (bcrypt.compareSync(password, user.password)) {
          const accessToken = generateToken(user);
          res.status(200).json({
            accessToken,
            user,
          });
        } else {
          res.status(401).json("Invalid Password");
        }
      } else {
        res.status(401).json("Status User Belum Aktif");
      }
    } else {
      res.status(404).json("Email Tidak Ditemukan");
    }
  }
});

router.post("/activate", async (req, res) => {
  const session = req.session;
  const { email } = req.body;

  if (!email) {
    res.status(400).json("Email Diperlukan");
  } else {
    const emailExist = await prisma.tb_users.findFirst({
      where: { email },
    });

    if (emailExist) {
      const urlId = v4();
      session.urlId = urlId;
      sendEmailText(
        email,
        "Aktivasi Akun Sistem Pakar Hidroponik Anda",
        `Silahkan Klik Link Berikut Untuk Aktivasi Email Anda: http://sphidroponik.cloud/activate/${urlId}`
      )
        .then(() => {
          res.status(200).json(["Email Berhasil Dikirim", emailExist.id]);
        })
        .catch((error) => {
          console.error("Gagal Mengirim Email:", error);
          res.status(500).json("Gagal Mengirim Email");
        });
    } else {
      res.status(404).json("Email Tidak Ditemukan");
    }
  }
});

router.put("/activate", async (req, res) => {
  let session = req.session;
  const { urlId, id } = req.body;

  if (!urlId || !id) {
    res.status(400).json("ID Diperlukan");
  } else {
    if (urlId === session.urlId) {
      const idExist = await prisma.tb_users.findFirst({
        where: { id },
      });

      if (idExist) {
        const updateStatus = await prisma.tb_users.update({
          where: { id },
          data: { status: "Aktif" },
        });

        session = null;
        delete req.session.urlId;

        res.status(200).json(updateStatus);
      } else {
        res.status(404).json("User Tidak Ditemukan");
      }
    } else {
      res.status(401).json("Invalid ID");
    }
  }
});

router.post("/reset-password", async (req, res) => {
  const session = req.session;
  const { email } = req.body;

  if (!email) {
    res.status(400).json("Email Diperlukan");
  } else {
    const emailExist = await prisma.tb_users.findFirst({
      where: { email },
    });

    if (emailExist) {
      const urlId = v4();
      session.urlId = urlId;
      sendEmailText(
        email,
        "Ubah Password Akun Sistem Pakar Hidroponik Anda",
        `Jika Anda Tidak Merasa Ingin Mengubah Password Anda, Silahkan Abaikan Pesan Ini.\nSilahkan Klik Link Berikut Untuk Mengkonfirmasi Email Anda: http://sphidroponik.cloud/reset-password?r=${urlId}`
      )
        .then(() => {
          res.status(200).json(["Email Berhasil Dikirim", emailExist.id]);
        })
        .catch((error) => {
          console.error("Gagal Mengirim Email:", error);
          res.status(500).json("Gagal Mengirim Email");
        });
    } else {
      res.status(404).json("Email Tidak Ditemukan");
    }
  }
});

router.put("/reset-password", async (req, res) => {
  let session = req.session;
  const { urlId, id, password } = req.body;

  if (!urlId || !id || !password) {
    res.status(400).json("ID dan Password Diperlukan");
  } else {
    if (urlId === session.urlId) {
      const user = await prisma.tb_users.findFirst({
        where: { id },
      });

      if (user) {
        const hashPassword = bcrypt.hashSync(password, salt);
        const updatePassword = await prisma.tb_users.update({
          where: { id: user.id },
          data: { password: hashPassword },
        });

        session = null;
        delete req.session.urlId;

        res.status(200).json("Password Berhasil Diubah");
      } else {
        res.status(404).json("Email Tidak Ditemukan");
      }
    } else {
      res.status(401).json("Invalid ID");
    }
  }
});

export default router;
