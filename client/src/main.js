const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("node:path");
const { startUrl } = require("./package.json");
const target = new URL(startUrl);
const repo = target.pathname.split("/").slice(0, 3).join("/") + "/";

let window;
function openWindow() {
    window = new BrowserWindow({
        width: 1280, height: 800, autoHideMenuBar: true,
        webPreferences: {
            preload: path.join(__dirname, "inject.js"),
            nodeIntegration: false, sandbox: true, contextIsolation: true
        }
    });
    window.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
    window.on("closed", () => { window = null; });
    window.loadURL(startUrl);
}

ipcMain.on("missue:get-token", (event) => {
    event.returnValue = null;
    if (!window || event.sender !== window.webContents || event.senderFrame !== event.sender.mainFrame) return;
    const current = new URL(event.senderFrame.url);
    if (current.origin === "https://github.com" && current.pathname.startsWith(repo)) {
        event.returnValue = process.env.GITHUB_TOKEN || null;
    }
});
app.whenReady().then(openWindow);
app.on("activate", () => { if (!window) openWindow(); });
