import express from "express";
import cors from "cors";
import flashcardRoutes from "./routes/flashcardRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFound } from "./middleware/notFound.js";

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.use((req, res, next) => {
  console.log(`[request] ${req.method} ${req.originalUrl}`);
  next();
});

app.use("/", flashcardRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
