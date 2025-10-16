import { verifyToken } from "./Auth.mjs";

export function authenticateToken(req, res, next) {
  const token = req.headers.authorization;

  if (!token) {
    res.status(401).json("Tidak Ada Token!");
  } else {
    try {
      verifyToken(token);
      next();
    } catch (error) {
      res.status(401).json("Invalid Token");
    }
  }
}
