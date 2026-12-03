import mongoose from "mongoose";

mongoose.set("strictQuery", false);
mongoose.set("bufferCommands", false); // CRITICAL: fail fast, don't hang when offline

const connectDB = async (URI?: string) => {
  if (!URI || (!URI.startsWith("mongodb://") && !URI.startsWith("mongodb+srv://"))) {
    console.warn("[AI Studio] MONGO_URI is not configured — running with database offline");
    return;
  }

  try {
    await mongoose.connect(URI, {
      serverSelectionTimeoutMS: 2000,
      connectTimeoutMS: 2000,
    });
    console.log("MongoDB connected");
  } catch (err: any) {
    console.warn("MongoDB not connected — some features may not work:", err?.message || err);
  }
};

export default connectDB;
