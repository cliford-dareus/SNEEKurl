import { Response } from "express";
import { StatusCodes } from "http-status-codes";
import ApiKey, { generateApiKey } from "../models/apiKey";

const createApiKey = async (req: any, res: Response) => {
  const { name } = req.body;
  if (!name) return res.status(StatusCodes.BAD_REQUEST).json({ message: "Name is required" });

  const { raw, hashed } = generateApiKey();
  const apiKey = await ApiKey.create({
    user: req.user._id,
    name,
    key: raw,
    hashedKey: hashed,
  });

  // Return the raw key only once
  res.status(StatusCodes.CREATED).json({
    id: apiKey._id,
    name: apiKey.name,
    key: raw,
    message: "Store this key securely. It will not be shown again.",
  });
};

const listApiKeys = async (req: any, res: Response) => {
  const keys = await ApiKey.find({ user: req.user._id }).select("-hashedKey -key");
  res.json({ keys });
};

const deleteApiKey = async (req: any, res: Response) => {
  const { id } = req.params;
  const key = await ApiKey.findOneAndDelete({ _id: id, user: req.user._id });
  if (!key) return res.status(StatusCodes.NOT_FOUND).json({ message: "API key not found" });
  res.json({ message: "API key revoked" });
};

export { createApiKey, listApiKeys, deleteApiKey };
