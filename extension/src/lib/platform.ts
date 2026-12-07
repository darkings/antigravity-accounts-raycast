import { environment } from "@raycast/api";
import { execFile, execFileSync } from "child_process";
import { createHash } from "crypto";
import { chmodSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, statSync } from "fs";
import { homedir } from "os";
import { dirname, join } from "path";

/**
 * Platform layer: agy-auth ships one binary per OS/arch, so the extension
 * downloads and verifies the right one instead of bundling a single Windows exe.
 */

export const AGY_AUTH_VERSION = "0.5.3";
const RELEASE_BASE = "https://github.com/fikrilal/agy-auth/releases/download/v" + AGY_AUTH_VERSION;

export const isWindows = process.platform === "win32";
export const isMac = process.platform === "darwin";

export function agyAssetName(): string | undefined {
  const arch = process.arch === "arm64" ? "arm64" : process.arch === "x64" ? "x64" : undefined;
  if (!arch) return undefined;
  if (process.platform === "win32") return "agy-auth-win32-" + arch + ".exe";
  if (process.platform === "darwin") return "agy-auth-darwin-" + arch;
  if (process.platform === "linux") return "agy-auth-linux-" + arch;
  return undefined;
}

export function agyCachePath(): string | undefined {
  const asset = agyAssetName();
  return asset ? join(environment.supportPath, "agy-auth", asset) : undefined;
}

function sha256(path: string): string {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

function parseChecksums(text: string): Record<string, string> {
  const map: Record<string, string> = {};
  for (const line of text.split(/\r?\n/)) {
    const match = line.trim().match(/^([a-f0-9]{64})\s+\*?(.+)$/i);
    if (match) map[match[2].trim()] = match[1].toLowerCase();
  }
  return map;
}

function runCurl(args: string[], timeout: number): Promise<{ code: number; stdout: string }> {
  return new Promise((resolve) => {
    execFile(
      "curl",
      args,
      { windowsHide: true, timeout, maxBuffer: 8 * 1024 * 1024, encoding: "utf8" },
      (error, stdout) => resolve({ code: error ? 1 : 0, stdout: String(stdout ?? "") }),
    );
  });
}

/** Downloads the platform binary once and verifies it against the release checksums. */
export async function ensureAgyAuthBinary(proxy?: string): Promise<string> {
  const asset = agyAssetName();
  const target = agyCachePath();
  if (!asset || !target) throw new Error("Unsupported platform for agy-auth.");
  if (existsSync(target) && statSync(target).size > 1_000_000) return target;

  mkdirSync(dirname(target), { recursive: true });
  const proxyArgs = proxy ? ["--proxy", proxy] : [];

  const sums = await runCurl(["-sL", ...proxyArgs, "--max-time", "60", RELEASE_BASE + "/checksums.txt"], 70_000);
  const expected = parseChecksums(sums.stdout)[asset];
  if (!expected) throw new Error("Could not read the agy-auth checksums for " + asset + ".");

  const temp = target + "." + Date.now() + ".download";
  const download = await runCurl(
    ["-sL", "--fail", ...proxyArgs, "--max-time", "300", "-o", temp, RELEASE_BASE + "/" + asset],
    320_000,
  );
  if (download.code !== 0 || !existsSync(temp)) {
    rmSync(temp, { force: true });
    throw new Error("Could not download " + asset + ". Check the Proxy preference.");
  }
  if (sha256(temp) !== expected) {
    rmSync(temp, { force: true });
    throw new Error("The downloaded agy-auth binary failed its checksum.");
  }
  renameSync(temp, target);
  if (!isWindows) chmodSync(target, 0o755);
  return target;
}

/** Candidate locations of the Antigravity CLI, which agy-auth needs for OAuth client discovery. */
export function agyBinaryCandidates(): string[] {
  const home = homedir();
  if (isWindows) {
    return [
      join(home, "scoop", "apps", "antigravity-cli", "current", "antigravity-cli.exe"),
      join(home, "scoop", "shims", "agy.exe"),
      join(process.env.LOCALAPPDATA ?? join(home, "AppData", "Local"), "Programs", "Antigravity", "agy.exe"),
    ];
  }
  return [
    "/Applications/Antigravity.app/Contents/MacOS/antigravity-cli",
    "/Applications/Antigravity.app/Contents/Resources/antigravity-cli",
    join(home, "Applications/Antigravity.app/Contents/MacOS/antigravity-cli"),
    join(home, ".local/bin/agy"),
    "/usr/local/bin/agy",
    "/opt/homebrew/bin/agy",
  ];
}

export function findAgyBinary(): string | undefined {
  const found = agyBinaryCandidates().find((candidate) => existsSync(candidate));
  if (found) return found;
  if (!isWindows) {
    try {
      const which = execFileSync("which", ["agy"], { encoding: "utf8", timeout: 3000 }).trim();
      if (which) return which;
    } catch {
      // not on PATH
    }
  }
  return undefined;
}

/** macOS keeps proxy settings in scutil; Windows uses the registry. */
export async function detectSystemProxy(): Promise<string | undefined> {
  if (isMac) {
    const output = await new Promise<string>((resolve) => {
      execFile("scutil", ["--proxy"], { timeout: 5000 }, (_error, stdout) => resolve(String(stdout ?? "")));
    });
    const host = output.match(/HTTPSProxy\s*:\s*(\S+)/)?.[1] ?? output.match(/HTTPProxy\s*:\s*(\S+)/)?.[1];
    const port = output.match(/HTTPSPort\s*:\s*(\d+)/)?.[1] ?? output.match(/HTTPPort\s*:\s*(\d+)/)?.[1];
    return host ? "http://" + host + ":" + (port ?? "80") : undefined;
  }
  if (isWindows) {
    const reg = join(process.env.SystemRoot ?? "C:\\Windows", "System32", "reg.exe");
    return new Promise((resolve) => {
      execFile(
        reg,
        ["query", "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings"],
        { windowsHide: true, timeout: 5000, encoding: "utf8" },
        (error, stdout) => {
          if (error) return resolve(undefined);
          const text = String(stdout ?? "");
          if (!/ProxyEnable\s+REG_DWORD\s+0x1/i.test(text)) return resolve(undefined);
          const match = text.match(/ProxyServer\s+REG_SZ\s+(\S+)/i);
          resolve(match ? match[1] : undefined);
        },
      );
    });
  }
  return process.env.HTTPS_PROXY ?? process.env.HTTP_PROXY ?? undefined;
}
