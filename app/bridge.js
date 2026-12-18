// Localhost line protocol so the VS Code extension can run a free command.
// The token is written next to the app's own preferences. Same user only.
const { createServer } = require("node:net");
const { randomBytes } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

function startBridge(dir, accept) {
  const token = randomBytes(16).toString("hex");
  const file = path.join(dir, "jiwa-bridge.json");
  const server = createServer((socket) => {
    socket.setEncoding("utf8");
    let data = "";
    const fail = (message) => {
      if (!socket.destroyed)
        socket.end(JSON.stringify({ ok: false, error: message }) + "\n");
    };
    socket.on("data", (chunk) => {
      data += chunk;
      if (data.length > 4000) return socket.destroy();
      const end = data.indexOf("\n");
      if (end < 0) return;
      socket.removeAllListeners("data");
      let msg;
      try {
        msg = JSON.parse(data.slice(0, end));
      } catch {
        return fail("Send one JSON line.");
      }
      if (!msg || msg.token !== token || typeof msg.command !== "string")
        return fail("Refused.");
      Promise.resolve()
        .then(() => accept(msg.command.slice(0, 500)))
        .then((result) => {
          if (!socket.destroyed)
            socket.end(
              JSON.stringify({ ok: true, result: result || "Done" }) + "\n",
            );
        })
        .catch((error) => fail(error?.message || "Could not run that."));
    });
  });
  server.on("close", () => {
    try {
      fs.rmSync(file, { force: true });
    } catch {
      /* the file is only a hint for the extension */
    }
  });
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(file, JSON.stringify({ port, token }), { mode: 0o600 });
      resolve({
        port,
        file,
        close: () =>
          new Promise((done) => {
            server.close(() => done());
          }),
      });
    });
  });
}

module.exports = { startBridge };
