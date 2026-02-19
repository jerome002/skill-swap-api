import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const generateToken = (id) =>
  jwt.sign({ id }, env.JWT_SECRET, { expiresIn: "30d" });
