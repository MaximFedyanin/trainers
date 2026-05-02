"use strict";

const crypto = require("crypto");
const fs = require("fs");
const http = require("http");
const path = require("path");

const HOST = process.env.HOST || "127.0.0.1";
const PORT = Number(process.env.PORT || 4173);
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, "data");
const STATS_PATH = path.join(DATA_DIR, "stats.json");
const EMA_ALPHA = 0.28;

const activeAttempts = new Map();
let stats = readStats();

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
};

function readStats() {
  try {
    return JSON.parse(fs.readFileSync(STATS_PATH, "utf8"));
  } catch {
    return {};
  }
}

function saveStats() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(STATS_PATH, JSON.stringify(stats, null, 2));
}

function ensureStats(templateId) {
  if (!stats[templateId]) {
    stats[templateId] = {
      attempts: 0,
      correct: 0,
      views: 0,
      answered: 0,
      emaSeconds: null,
      correctTimeSeconds: null,
    };
  }

  normalizeStatsRecord(stats[templateId]);
  return stats[templateId];
}

function normalizeStatsRecord(record) {
  record.attempts = Number(record.attempts) || 0;
  record.correct = Number(record.correct) || 0;
  record.views = Number(record.views) || 0;
  record.answered = Number(record.answered) || 0;
  record.emaSeconds = record.emaSeconds === null || record.emaSeconds === undefined ? null : Number(record.emaSeconds);

  if (!Object.prototype.hasOwnProperty.call(record, "correctTimeSeconds")) {
    record.correctTimeSeconds = record.correct > 0 && record.emaSeconds !== null ? record.emaSeconds : null;
  } else {
    record.correctTimeSeconds =
      record.correctTimeSeconds === null || record.correctTimeSeconds === undefined
        ? null
        : Number(record.correctTimeSeconds);
  }
}

function normalizedStats() {
  Object.keys(stats).forEach((templateId) => normalizeStatsRecord(stats[templateId]));
  return stats;
}

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  response.end(JSON.stringify(payload));
}

function readBody(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    request.on("data", (chunk) => {
      body += chunk;
      if (body.length > 64 * 1024) {
        reject(new Error("Request body is too large"));
        request.destroy();
      }
    });
    request.on("end", () => {
      if (!body) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    request.on("error", reject);
  });
}

function makeAttemptId() {
  return crypto.randomUUID ? crypto.randomUUID() : crypto.randomBytes(16).toString("hex");
}

async function handleApi(request, response, pathname) {
  try {
    if (request.method === "GET" && pathname === "/api/stats") {
      sendJson(response, 200, { stats: normalizedStats() });
      return;
    }

    if (request.method === "GET" && pathname.startsWith("/api/stats/")) {
      const templateId = decodeURIComponent(pathname.slice("/api/stats/".length));
      sendJson(response, 200, { stats: ensureStats(templateId) });
      return;
    }

    if (request.method === "POST" && pathname === "/api/attempts") {
      const body = await readBody(request);
      const templateId = String(body.templateId || "").trim();

      if (!templateId) {
        sendJson(response, 400, { error: "templateId is required" });
        return;
      }

      const record = ensureStats(templateId);
      record.attempts += 1;
      const attemptId = makeAttemptId();
      activeAttempts.set(attemptId, {
        templateId,
        startedAt: Date.now(),
        resolved: false,
      });
      saveStats();
      sendJson(response, 200, { attemptId, stats: record });
      return;
    }

    const actionMatch = pathname.match(/^\/api\/attempts\/([^/]+)\/(answer|reveal|view)$/);
    if (request.method === "POST" && actionMatch) {
      const attemptId = decodeURIComponent(actionMatch[1]);
      const action = actionMatch[2];
      const body = await readBody(request);
      const attempt = activeAttempts.get(attemptId);
      const templateId = attempt?.templateId || String(body.templateId || "").trim();

      if (!templateId) {
        sendJson(response, 404, { error: "attempt not found" });
        return;
      }

      const record = ensureStats(templateId);

      if (attempt && !attempt.resolved) {
        if (action === "answer") {
          const serverElapsed = Math.max(1, Math.round((Date.now() - attempt.startedAt) / 1000));
          const elapsedSeconds = Number(body.elapsedSeconds) > 0 ? Number(body.elapsedSeconds) : serverElapsed;
          record.answered += 1;
          record.emaSeconds =
            record.emaSeconds === null
              ? elapsedSeconds
              : EMA_ALPHA * elapsedSeconds + (1 - EMA_ALPHA) * record.emaSeconds;

          if (body.correct === true) {
            record.correctTimeSeconds =
              record.correctTimeSeconds === null
                ? elapsedSeconds
                : (record.correctTimeSeconds * record.correct + elapsedSeconds) / (record.correct + 1);
            record.correct += 1;
          }
        }

        if (action === "view") {
          record.views += 1;
        }

        attempt.resolved = true;
        activeAttempts.delete(attemptId);
        saveStats();
      }

      sendJson(response, 200, { stats: record });
      return;
    }

    sendJson(response, 404, { error: "not found" });
  } catch (error) {
    sendJson(response, 400, { error: error.message });
  }
}

function serveStatic(request, response, pathname) {
  const cleanPath = pathname === "/" ? "/index.html" : pathname;
  let decodedPath;

  try {
    decodedPath = decodeURIComponent(cleanPath);
  } catch {
    response.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Bad request");
    return;
  }

  const filePath = path.resolve(ROOT, `.${decodedPath}`);

  if (filePath !== ROOT && !filePath.startsWith(`${ROOT}${path.sep}`)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Not found");
      return;
    }

    const extension = path.extname(filePath).toLowerCase();
    response.writeHead(200, {
      "Content-Type": mimeTypes[extension] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    response.end(content);
  });
}

const server = http.createServer((request, response) => {
  const url = new URL(request.url, `http://${request.headers.host || `${HOST}:${PORT}`}`);

  if (url.pathname.startsWith("/api/")) {
    handleApi(request, response, url.pathname);
    return;
  }

  serveStatic(request, response, url.pathname);
});

server.listen(PORT, HOST, () => {
  console.log(`Planometry trainer: http://${HOST}:${PORT}`);
});
