import express from "express";
import { randomBytes } from "node:crypto";
import { speedTestLimiter } from "./rateLimiters.js";

const speedTestRouter = express.Router();

const SPEED_TEST_BYTES = 2 * 1024 * 1024; // 2 MiB
const payload = randomBytes(SPEED_TEST_BYTES);

// Download test (products measure how fast they get the payload)
speedTestRouter.get("/", speedTestLimiter, (req, res) => {
    res.set({ "Content-Type": "application/octet-stream", "Cache-Control": "no-store" }).send(payload); // Set content type to raw bytes and inform proxies to not cache the response
});

// Upload test (products measure how fast the relay receives the bytes)
speedTestRouter.post("/", speedTestLimiter, (req, res) => {
    let received = 0;
    req.on("data", (chunk) => {
        received += chunk.length;
        if (received > SPEED_TEST_BYTES) req.destroy(); // Discard request if client pushes too much data
    });
    req.on("end", () => res.sendStatus(204));
});

export default speedTestRouter;
