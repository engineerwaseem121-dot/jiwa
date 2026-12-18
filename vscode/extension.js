const vscode = require("vscode");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const net = require("node:net");
const { spawn } = require("node:child_process");

const freeCommands = [
  ["label Hello", "Show a label on screen. No API key."],
  ["open downloads", "Open the Downloads folder."],
  ["open notepad", "Open Notepad."],
  ["open code", "Open Visual Studio Code."],
  ["show desktop", "Show the desktop (Windows Win+D)."],
  ["minimize window", "Minimize the front window."],
  ["scroll down", "Scroll the front window."],
];

function bridgeFile() {
  if (process.platform === "win32")
    return path.join(process.env.APPDATA || "", "jiwa", "jiwa-bridge.json");
  if (process.platform === "darwin")
    return path.join(
      os.homedir(),
      "Library",
      "Application Support",
      "jiwa",
      "jiwa-bridge.json",
    );
  const base =
    process.env.XDG_CONFIG_HOME || path.join(os.homedir(), ".config");
  return path.join(base, "jiwa", "jiwa-bridge.json");
}

function send(command) {
  let info;
  try {
    info = JSON.parse(fs.readFileSync(bridgeFile(), "utf8"));
  } catch {
    return Promise.reject(Error("Jiwa is not running. Run Jiwa: Start first."));
  }
  return new Promise((resolve, reject) => {
    const socket = net.connect(info.port, "127.0.0.1");
    let data = "";
    const fail = () =>
      reject(Error("Jiwa is not running. Run Jiwa: Start first."));
    socket.setEncoding("utf8");
    socket.on("error", fail);
    socket.on("data", (chunk) => {
      data += chunk;
    });
    socket.on("end", () => {
      try {
        const msg = JSON.parse(data);
        if (!msg.ok) reject(Error(msg.error || "Jiwa refused that command."));
        else resolve(msg.result || "Done");
      } catch {
        reject(Error("Jiwa did not answer."));
      }
    });
    socket.end(JSON.stringify({ token: info.token, command }) + "\n");
  });
}

function jiwaRoot(folder) {
  try {
    const file = path.join(folder, "package.json");
    const pkg = JSON.parse(fs.readFileSync(file, "utf8"));
    if (pkg.name === "jiwa" && pkg.main === "app/main.js") return folder;
  } catch {
    /* not this folder */
  }
  return "";
}

function findApp() {
  const configured = vscode.workspace
    .getConfiguration("jiwa")
    .get("appPath", "")
    .trim();
  if (configured) return configured;
  const roots = (vscode.workspace.workspaceFolders || []).map((f) => f.uri.fsPath);
  for (const root of roots) {
    const hit = jiwaRoot(root);
    if (hit) return hit;
  }
  const local = process.env.LOCALAPPDATA || "";
  const candidates = [
    path.join(local, "Programs", "Jiwa", "Jiwa.exe"),
    path.join(local, "jiwa", "Jiwa.exe"),
  ];
  return candidates.find((file) => fs.existsSync(file)) || "";
}

function startJiwa() {
  const target = findApp();
  if (!target)
    return vscode.window.showErrorMessage(
      "Jiwa was not found. Set jiwa.appPath to Jiwa.exe or to the jiwa folder, then run Jiwa: Start.",
    );
  if (target.toLowerCase().endsWith(".exe") && fs.existsSync(target)) {
    spawn(target, [], { detached: true, stdio: "ignore" }).unref();
    return vscode.window.showInformationMessage("Jiwa is starting.");
  }
  const root = fs.existsSync(path.join(target, "package.json"))
    ? target
    : jiwaRoot(target);
  if (!root)
    return vscode.window.showErrorMessage(
      "jiwa.appPath must be Jiwa.exe or the folder that contains Jiwa's package.json.",
    );
  const npm = process.platform === "win32" ? "npm.cmd" : "npm";
  spawn(npm, ["start"], {
    cwd: root,
    detached: true,
    stdio: "ignore",
    shell: process.platform === "win32",
  }).unref();
  return vscode.window.showInformationMessage(
    "Jiwa is starting. On Choose your AI, pick Use an API key and Gemini Live, or Decide later to stay free.",
  );
}

async function runFree() {
  const pick = await vscode.window.showQuickPick(
    freeCommands.map(([command, detail]) => ({ label: command, detail })),
    { placeHolder: "Free commands run on this PC. They do not call an AI." },
  );
  if (!pick) return;
  try {
    const result = await send(pick.label);
    vscode.window.showInformationMessage("Jiwa: " + result);
  } catch (error) {
    const start = "Start Jiwa";
    const choice = await vscode.window.showErrorMessage(error.message, start);
    if (choice === start) startJiwa();
  }
}

function showGuide() {
  const file = path.join(__dirname, "FREE.md");
  return vscode.commands.executeCommand(
    "markdown.showPreview",
    vscode.Uri.file(file),
  );
}

function activate(context) {
  context.subscriptions.push(
    vscode.commands.registerCommand("jiwa.start", startJiwa),
    vscode.commands.registerCommand("jiwa.free", runFree),
    vscode.commands.registerCommand("jiwa.guide", showGuide),
  );
}

function deactivate() {}

module.exports = { activate, deactivate };
