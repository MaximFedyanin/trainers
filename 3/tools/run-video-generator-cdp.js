const fs = require("fs");
const path = require("path");

const endpoint = process.argv[2] || "http://127.0.0.1:9224";
const downloadDir = process.argv[3] || path.join(__dirname, "..", "assets", "video-render");

async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return response.json();
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function makeSocket(url) {
  const ws = new WebSocket(url);
  let id = 0;
  const pending = new Map();
  ws.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
    }
  });
  await new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve, { once: true });
    ws.addEventListener("error", reject, { once: true });
  });
  return {
    send(method, params = {}) {
      const messageId = ++id;
      ws.send(JSON.stringify({ id: messageId, method, params }));
      return new Promise((resolve, reject) => pending.set(messageId, { resolve, reject }));
    },
    close() {
      ws.close();
    },
  };
}

async function main() {
  fs.mkdirSync(downloadDir, { recursive: true });
  for (const file of fs.readdirSync(downloadDir)) {
    fs.rmSync(path.join(downloadDir, file), { recursive: true, force: true });
  }

  const version = await getJson(`${endpoint}/json/version`);
  const browser = await makeSocket(version.webSocketDebuggerUrl);
  try {
    await browser.send("Browser.setDownloadBehavior", {
      behavior: "allow",
      downloadPath: downloadDir,
      eventsEnabled: true,
    });
    await browser.send("Target.createTarget", {
      url: "http://127.0.0.1:8173/tools/generate-review-video.html",
    });
    await sleep(14000);
  } finally {
    browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
