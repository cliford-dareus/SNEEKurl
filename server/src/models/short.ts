import mongoose, { Document, ObjectId } from "mongoose";
import { nanoid } from "nanoid";
import bcrypt from "bcrypt";

interface IShort extends Document {
  longUrl: string;
  short: string;
  isShareable: boolean;
  favorites: { type: ObjectId; ref: string }[];
  user: { type: ObjectId; ref: string };
  guest?: string;
  password?: string;
  totalClicks: number;
  lastClick: Date;
  expired_in: Date | undefined;
  createdAt: Date;
  updatedAt: Date;
}

const ShortSchema = new mongoose.Schema<IShort>(
  {
    longUrl: { type: String, required: true },
    short: { type: String },
    favorites: [{ type: mongoose.Types.ObjectId, ref: "User" }],
    isShareable: { type: Boolean, default: false },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    guest: { type: String },
    password: { type: String },
    expired_in: { type: Date },
    totalClicks: { type: Number, default: 0 },
    lastClick: { type: Date },
  },
  {
    timestamps: true,
  }
);

// Indexes for performance
ShortSchema.index({ short: 1 }, { unique: true });
ShortSchema.index({ user: 1 });
ShortSchema.index({ guest: 1 });
ShortSchema.index({ expired_in: 1 });

ShortSchema.pre("save", async function (next) {
  // Generate short code only if not provided
  if (!this.short) {
    this.short = nanoid(8);
  }

  // Hash password if modified
  if (this.isModified("password") && this.password) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }

  next();
});

const Short = mongoose.model("Short", ShortSchema);
export default Short;
