import mongoose, { Document, ObjectId } from "mongoose";
import { nanoid } from "nanoid";

interface IDomain extends Document {
  domain: string;
  user: ObjectId;
  verified: boolean;
  verificationToken: string;
  verificationMethod: "txt" | "cname";
  sslStatus: "pending" | "active" | "failed";
  isPrimary: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const DomainSchema = new mongoose.Schema<IDomain>(
  {
    domain: { type: String, required: true, unique: true, lowercase: true, trim: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    verified: { type: Boolean, default: false },
    verificationToken: { type: String, default: () => nanoid(16) },
    verificationMethod: { type: String, enum: ["txt", "cname"], default: "txt" },
    sslStatus: { type: String, enum: ["pending", "active", "failed"], default: "pending" },
    isPrimary: { type: Boolean, default: false },
  },
  { timestamps: true }
);

DomainSchema.index({ user: 1 });
DomainSchema.index({ domain: 1 }, { unique: true });

const Domain = mongoose.model("Domain", DomainSchema);
export default Domain;
