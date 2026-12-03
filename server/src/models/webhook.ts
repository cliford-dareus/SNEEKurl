import mongoose, { Document, ObjectId } from "mongoose";

interface IWebhook extends Document {
  user: ObjectId;
  url: string;
  events: string[];
  secret: string;
  active: boolean;
  createdAt: Date;
}

const WebhookSchema = new mongoose.Schema<IWebhook>(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    url: { type: String, required: true },
    events: [{ type: String, enum: ["click", "link.created", "link.deleted"] }],
    secret: { type: String, required: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

WebhookSchema.index({ user: 1 });

const Webhook = mongoose.model("Webhook", WebhookSchema);
export default Webhook;
