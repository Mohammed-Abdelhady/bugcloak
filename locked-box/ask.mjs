// ask.mjs: asks THIS Mac the kind of questions the hidden check asked. Reads only, sends nothing, saves nothing.
// It prints the first two letters of an answer, and dots only for private ones. No admin rights.
import { execFileSync } from "node:child_process"; import os from "node:os";
const run = (c, ...a) => { try { return execFileSync(c, a, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 8000 }); } catch (e) { return e.stdout || ""; } };
const pick = (t, r) => (t.match(r) || [])[1]?.trim() || "";
const io = run("ioreg", "-rd1", "-c", "IOPlatformExpertDevice"); const proxy = run("scutil", "--proxy");
const Q = [
  ["Which machine is this?", () => pick(io, /IOPlatformUUID" = "([^"]+)/), "private"],
  ["What is its serial number?", () => pick(io, /IOPlatformSerialNumber" = "([^"]+)/), "private"],
  ["Which model?", () => run("sysctl", "-n", "hw.model")],
  ["Which processor?", () => run("sysctl", "-n", "machdep.cpu.brand_string")],
  ["How many cores?", () => String(os.cpus().length)],
  ["How much memory?", () => Math.round(os.totalmem() / 2 ** 30) + " GB"],
  ["How big is the disk?", () => run("df", "-g", "/").split("\n")[1]?.split(/\s+/)[1] + " GB"],
  ["Which system version?", () => run("sw_vers", "-productVersion")],
  ["When did it last start?", () => run("sysctl", "-n", "kern.boottime").split("} ")[1]],
  ["What is your user name?", () => os.userInfo().username, "private"],
  ["What is this computer called?", () => run("scutil", "--get", "ComputerName"), "private"],
  ["Which country and language?", () => run("defaults", "read", "-g", "AppleLocale")],
  ["Which time zone?", () => Intl.DateTimeFormat().resolvedOptions().timeZone],
  ["Is the disk encrypted?", () => run("fdesetup", "status")],
  ["Is the firewall on?", () => run("/usr/libexec/ApplicationFirewall/socketfilterfw", "--getglobalstate")],
  ["Is the system protection on?", () => run("csrutil", "status")],
  ["Is it managed by a company or a school?", () => run("profiles", "status", "-type", "enrollment")],
  ["Is there a proxy?", () => /Enable : 1/.test(proxy) ? "yes" : "no"],
  ["Is a VPN set up?", () => run("scutil", "--nc", "list").split("\n").length > 2 ? "yes" : "no"],
  ["Which addresses does it have at home?", () => Object.values(os.networkInterfaces()).flat().filter(x => !x.internal).map(x => x.address).join(" "), "private"],
  ["Which programs wait for a connection?", () => run("lsof", "-nP", "-iTCP", "-sTCP:LISTEN").trim().split("\n").length - 1 + " found"],
  ["Which screen?", () => pick(run("system_profiler", "SPDisplaysDataType"), /Resolution: ([^\n]+)/)],
];
const hide = (s, p) => (s = String(s).trim().split("\n")[0], s ? s.slice(0, p ? 0 : 2) + "•".repeat(Math.min(12, Math.max(3, s.length - 2))) : "-");
const t0 = performance.now(); let got = 0;
for (const [q, f, p] of Q) { const a = String(f() ?? "").trim(); if (a) got++; console.log(`${q.padEnd(42)} ${hide(a, p)}`); }
console.log(`\n${Q.length} questions, ${got} answers, ${((performance.now() - t0) / 1000).toFixed(1)} seconds`);
