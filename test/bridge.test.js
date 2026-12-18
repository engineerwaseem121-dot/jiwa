const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const net = require("node:net");
const { startBridge } = require("../app/bridge");
const { local } = require("../app/commands");

function ask(port, body) {
  return new Promise((resolve, reject) => {
    const socket = net.connect(port, "127.0.0.1");
    let data = "";
    socket.setEncoding("utf8");
    socket.on("error", reject);
    socket.on("data", (chunk) => (data += chunk));
    socket.on("end", () => resolve(JSON.parse(data)));
    socket.end(JSON.stringify(body) + "\n");
  });
}

test("the bridge runs a free command and refuses anything else", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "jiwa-bridge-"));
  const seen = [];
  const bridge = await startBridge(dir, async (command) => {
    const step = local(command, "en", "win32");
    if (!step) throw Error("That is not a free command.");
    seen.push(step);
    return "Done";
  });
  try {
    const info = JSON.parse(fs.readFileSync(bridge.file, "utf8"));
    assert.equal(info.port, bridge.port);
    assert.equal((await ask(info.port, { token: "nope", command: "label Hi" })).ok, false);
    assert.deepEqual(seen, []);
    const ok = await ask(info.port, { token: info.token, command: "label Hello" });
    assert.equal(ok.ok, true);
    assert.deepEqual(seen, [{ action: "label", text: "Hello", x: 500, y: 400 }]);
    const refused = await ask(info.port, {
      token: info.token,
      command: "delete my files",
    });
    assert.equal(refused.ok, false);
    assert.match(refused.error, /free command/);
  } finally {
    await bridge.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
