import { Response } from "express";
import { StatusCodes } from "http-status-codes";
import Webhook from "../models/webhook";
import { nanoid } from "nanoid";

const createWebhook = async (req: any, res: Response) => {
  const { url, events } = req.body;
  if (!url || !events || !Array.isArray(events)) {
    return res.status(StatusCodes.BAD_REQUEST).json({ message: "url and events array required" });
  }

  const webhook = await Webhook.create({
    user: req.user._id,
    url,
    events,
    secret: nanoid(32),
  });

  res.status(StatusCodes.CREATED).json({ webhook });
};

const listWebhooks = async (req: any, res: Response) => {
  const webhooks = await Webhook.find({ user: req.user._id });
  res.json({ webhooks });
};

const deleteWebhook = async (req: any, res: Response) => {
  const { id } = req.params;
  const hook = await Webhook.findOneAndDelete({ _id: id, user: req.user._id });
  if (!hook) return res.status(StatusCodes.NOT_FOUND).json({ message: "Webhook not found" });
  res.json({ message: "Webhook deleted" });
};

export { createWebhook, listWebhooks, deleteWebhook };
