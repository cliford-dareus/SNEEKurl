import crypto from "crypto";
import path from "path";
import fs from "fs";
import express from "express";
import session from "express-session";
import dotenv from "dotenv";
import cors from "cors";
import morgan from "morgan";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import connectDB from "./lib/db/connect";
import passport from "passport";
import csrf from "csurf";

dotenv.config();
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = crypto.randomBytes(32).toString("hex");
}

import { createRouteHandler } from "uploadthing/express";
import { uploadRouter } from "./config/uploadThing";
import authRouter from "./routes/auth";
import userRouter from "./routes/user";
import shortRouter from "./routes/short";
import pageRouter from "./routes/page";
import stripeRouter from "./routes/stripe";
import onbordingRouter from "./routes/onbording";
import analyticsRouter from "./routes/analytics";
import domainRouter from "./routes/domain";
import apiKeyRouter from "./routes/apiKey";
import webhookRouter from "./routes/webhook";
import notfoundMiddleware from "./middlewares/NotFound";
import errorHandlerMiddleware from "./middlewares/errorHandler";
import { webhook } from "./config/webhook";
import cron_job from "./config/cron";
import { generalRateLimiter } from "./middlewares/rate-limiter";
import { apiKeyAuth } from "./middlewares/apiKeyAuth";

// Use in-memory session store by default so offline/unreachable MONGO_URI cannot crash via connect-mongodb-session
let store: any = undefined;
if (process.env.USE_MONGO_SESSION_STORE === "true" && process.env.MONGO_URI) {
  try {
    const MongoDBStore = require("connect-mongodb-session")(session);
    store = new MongoDBStore(
      {
        uri: process.env.MONGO_URI,
        autoRemove: "native",
        connectionOptions: {
          serverSelectionTimeoutMS: 2000,
          connectTimeoutMS: 2000,
        },
      },
      (err: any) => {
        if (err) console.warn("[session store] MongoDB unavailable:", err?.message || err);
      }
    );
    store.on("error", function (error: any) {
      console.warn("[session store] MongoDB error:", error?.message || error);
    });
  } catch (err: any) {
    console.warn("[session store] Falling back to memory store:", err?.message || err);
    store = undefined;
  }
}

const app = express();
app.set("trust proxy", 1);

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    frameguard: false,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser(process.env.JWT_SECRET));
app.use(morgan("dev"));
app.use(
  cors({
    origin: process.env.CLIENT_URL?.split(",") || true,
    credentials: true,
    methods: "GET, POST, PUT, DELETE",
  })
);

app.use(generalRateLimiter);
app.use(apiKeyAuth); // allows API key auth as alternative to session

app.use(
  session({
    name: "session.sid",
    secret: process.env.JWT_SECRET!,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      expires: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7),
      maxAge: 1000 * 60 * 60 * 24 * 7,
      secure: false,
      sameSite: "lax",
    },
    ...(store ? { store } : {}),
  })
);

app.use(passport.initialize());
require("./config/strategy");

const csrfProtection = csrf({
  cookie: {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
  },
});

app.use("/auth", authRouter);
app.use("/user", userRouter);
app.use("/short", shortRouter);
app.use("/page", pageRouter);
app.use("/stripe", stripeRouter);
app.use("/sneekurl/fp", onbordingRouter);
app.use("/short/analytics", analyticsRouter);
app.use("/domains", domainRouter);
app.use("/api-keys", apiKeyRouter);
app.use("/webhooks", webhookRouter);

let uploadthingConfigured = false;
if (process.env.UPLOADTHING_TOKEN || process.env.UPLOADTHING_SECRET) {
  try {
    app.use(
      "/api/uploadthing",
      createRouteHandler({
        router: uploadRouter,
      })
    );
    uploadthingConfigured = true;
  } catch (err: any) {
    console.warn("[uploadthing] Disabled:", err?.message || err);
  }
}
if (!uploadthingConfigured) {
  app.all("/api/uploadthing", (_req, res) => {
    res.status(503).json({ error: "UploadThing is not configured" });
  });
}

webhook(app, express);

app.get("/csrf-token", csrfProtection, (req, res) => {
  const token = req.csrfToken();
  res.json({
    success: true,
    message: "CSRF token issued.",
    csrfToken: token,
    data: { csrfToken: token },
  });
});

// Serve built React SPA from client/dist
const clientDistPath = path.resolve(__dirname, "../../client/dist");
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  const apiPrefixes = [
    "/auth",
    "/user",
    "/short",
    "/page",
    "/stripe",
    "/sneekurl",
    "/domains",
    "/api-keys",
    "/webhooks",
    "/webhook",
    "/api/",
    "/csrf-token",
  ];
  app.get("*", (req, res, next) => {
    if (apiPrefixes.some((prefix) => req.path.startsWith(prefix))) {
      return next();
    }
    res.sendFile(path.join(clientDistPath, "index.html"));
  });
}

app.use(notfoundMiddleware);
app.use(errorHandlerMiddleware);

const PORT = 3000;

const start = async () => {
  try {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server is listening on port ${PORT}`);
    });
    await cron_job();
    connectDB(process.env.MONGO_URI).catch((err) => {
      console.warn("[db] Background connection error:", err?.message || err);
    });
  } catch (error) {
    console.log(error);
  }
};

start();
