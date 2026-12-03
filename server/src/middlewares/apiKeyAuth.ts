import { Request, Response, NextFunction } from "express";
import { StatusCodes } from "http-status-codes";
import crypto from "crypto";
import ApiKey from "../models/apiKey";
import User from "../models/user";

export const apiKeyAuth = async (req: any, res: Response, next: NextFunction) => {
  const header = req.headers["x-api-key"] || req.headers["authorization"];
  if (!header) return next();

  const rawKey = typeof header === "string" && header.startsWith("Bearer ")
    ? header.slice(7)
    : header;

  if (!rawKey || !rawKey.startsWith("sk_")) return next();

  try {
    const hashed = crypto.createHash("sha256").update(rawKey as string).digest("hex");
    const apiKey = await ApiKey.findOne({ hashedKey: hashed });
    if (!apiKey) {
      return res.status(StatusCodes.UNAUTHORIZED).json({ message: "Invalid API key" });
    }

    const user = await User.findById(apiKey.user);
    if (!user) return res.status(StatusCodes.UNAUTHORIZED).json({ message: "User not found" });

    apiKey.lastUsed = new Date();
    await apiKey.save();

    req.user = user;
    req.userType = "authenticated";
    req.isApiKey = true;
    next();
  } catch (err) {
    res.status(StatusCodes.UNAUTHORIZED).json({ message: "API key authentication failed" });
  }
};
