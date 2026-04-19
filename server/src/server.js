import app from "./app.js";
import { env } from "./config/env.js";

console.log("[startup] GEMINI_API_KEY loaded");

const server = app.listen(env.port, () => {
  console.log(
    `[startup] Express server listening on http://localhost:${env.port}`,
  );
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(
      `[startup] Port ${env.port} is already in use. Stop the other process or set a different PORT in .env.`,
    );
    process.exit(1);
  }

  console.error("[startup] Server failed to start:", error);
  process.exit(1);
});
