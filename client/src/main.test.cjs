const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const vm = require("node:vm");

test("only the configured GitHub repository in the main frame can request sync credentials", () => {
    let listener, contents;
    const electron = {
        app: { whenReady: () => ({ then: fn => fn() }), on() {} },
        ipcMain: { on: (_, fn) => { listener = fn; } },
        BrowserWindow: class {
            constructor(options) {
                assert.equal(options.webPreferences.sandbox, true);
                assert.equal(options.webPreferences.contextIsolation, true);
                assert.equal(options.webPreferences.nodeIntegration, false);
                contents = this.webContents = { setWindowOpenHandler() {}, mainFrame: {} };
            }
            on() {}
            loadURL() {}
        }
    };
    const startUrl = "https://github.com/example/fixture/issues";
    vm.runInNewContext(readFileSync(__dirname + "/main.js", "utf8"), {
        __dirname, URL, process: { env: { GITHUB_TOKEN: "fixture" } },
        require: name => name === "electron" ? electron : name === "./package.json" ? { startUrl } : require(name)
    });
    const tokenFor = (url, child = false) => {
        contents.mainFrame.url = url;
        const event = { sender: contents, senderFrame: child ? { url } : contents.mainFrame };
        listener(event);
        return event.returnValue;
    };
    assert.equal(tokenFor(startUrl), "fixture");
    assert.equal(tokenFor(startUrl, true), null);
    assert.equal(tokenFor("https://github.com/example/fixture-two/issues"), null);
    assert.equal(tokenFor("https://example.org/example/fixture/issues"), null);
});
