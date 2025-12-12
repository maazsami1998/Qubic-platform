// src/server.ts
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import "express-async-errors";
import connectDB from "./config/db";
import routes from "./routes";
import session from "express-session";
import passport from "./config/passport";
import { errorMiddleware } from "./middlewares/errorMiddleware";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true,
}));
app.use(express.json());

// Session - MUST be before passport
app.use(
  session({
    secret: process.env.SESSION_SECRET || "supersecret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false, // set true in production with HTTPS
      maxAge: 24 * 60 * 60 * 1000,
      sameSite: "lax",
    },
  })
);

// Init passport after session middleware
app.use(passport.initialize());
app.use(passport.session());

// Mount routes
app.use("/api", routes);

// Root
app.get("/", (_req, res) => res.send("Qubic Platform Backend (TypeScript)"));

// Global error handler
app.use(errorMiddleware);

// Connect DB then start server
connectDB(process.env.MONGO_URI as string)
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}\nMongoDB connected`));
  })
  .catch((err) => {
    console.error("Failed to start server - DB connection error:", err);
    process.exit(1);
  });
