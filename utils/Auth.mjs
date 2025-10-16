import jwt from "jsonwebtoken";

const secretKey = process.env.JWT_SECRET;

export function generateToken(user) {
  const payload = {
    id: user.id,
    nama_lengkap: user.nama_lengkap,
    email: user.email,
    password: user.password,
  };

  return jwt.sign(payload, secretKey);
}

export function verifyToken(token) {
  try {
    const decoded = jwt.verify(token, secretKey);
    return decoded;
  } catch (error) {
    throw new Error("Invalid Token!");
  }
}
