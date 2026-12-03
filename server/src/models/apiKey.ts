import mongoose, { Document, ObjectId } from "mongoose";
import { nanoid } from "nanoid";
import crypto from "crypto";

interface IApiKey extends Document {
  user: ObjectId;
  name: string;
  key: string;
  hashedKey: string;
  lastUsed?: Date;
  createdAt: Date;
}

const ApiKeySchema = new mongoose.Schema<IApiKey>(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    key: { type: String, required: true },
    hashedKey: { type: String, required: true },
    lastUsed: { type: Date },
  },
  { timestamps: true }
);

ApiKeySchema.index({ hashedKey: 1 }, { unique: true });
ApiKeySchema.index({ user: 1 });

const ApiKey = mongoose.model("ApiKey", ApiKeySchema);
export default ApiKey;

export const generateApiKey = () => {
  const raw = `sk_${nanoid(32)}`;
  const hashed = crypto.createHash("sha256").update(raw).digest("hex");
  return { raw, hashed };
};
