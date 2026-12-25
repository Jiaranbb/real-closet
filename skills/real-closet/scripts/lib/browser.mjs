import { spawn } from "node:child_process";
import { once } from "node:events";

// Chrome DevTools Protocol over private pipes. Never connect to a user's
// running browser or expose a debugging port for a page containing photos.
export async function withBrowser(executable, profile, render) {
  const browser = spawn(executable, [
    "--headless", "--remote-debugging-pipe", "--user-data-dir=" + profile,
    "--no-first-run", "--no-default-browser-check", "--disable-background-networking",
    "--disable-extensions", "--disable-sync", "--no-startup-window",
  ], { stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"] });
  const input = browser.stdio[3], output = browser.stdio[4];
  let id = 0, buffer = "", pending, closed;
  function fail(error) {
    closed = error;
    pending?.reject(error);
  }
  browser.on("error", fail);
  browser.on("exit", () => fail(Error("Chromium exited before recording finished.")));
  input.on("error", fail);
  output.on("error", fail);
  output.setEncoding("utf8");
  output.on("data", chunk => {
    buffer += chunk;
    let end;
    while ((end = buffer.indexOf("\0")) !== -1) {
      const msg = JSON.parse(buffer.slice(0, end));
      buffer = buffer.slice(end + 1);
      if (!pending || msg.id !== id) continue;
      if (msg.error) pending.reject(Error(msg.error.message));
      else pending.resolve(msg.result);
    }
  });
  // The recorder sends one command at a time, including frame capture.
  async function call(method, params = {}, sessionId) {
    if (closed) throw closed;
    const timer = setTimeout(() => fail(Error("Chrome timed out during " + method)), 60000);
    try {
      return await new Promise((resolve, reject) => {
        pending = { resolve, reject };
        input.write(JSON.stringify({ id: ++id, method, params, sessionId }) + "\0");
      });
    } finally {
      clearTimeout(timer);
      pending = null;
    }
  }
  try {
    const { targetId } = await call("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await call("Target.attachToTarget", { targetId, flatten: true });
    return await render((method, params) => call(method, params, sessionId));
  } finally {
    if (browser.pid && browser.exitCode === null && !browser.signalCode) {
      const exit = once(browser, "exit");
      const kill = setTimeout(() => browser.kill("SIGKILL"), 3000);
      input.end();
      await exit;
      clearTimeout(kill);
    }
  }
}
