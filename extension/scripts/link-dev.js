/**
 * Raycast reads dev extensions from ~/.config/raycast/extensions/<name>.
 * On machines where the native esbuild binary is denied write access outside
 * the workspace, point that folder at dev-build/ inside the repo with a
 * directory junction. Raycast resolves the junction transparently.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");

const extensionRoot = path.resolve(__dirname, "..");
const repoRoot = path.resolve(extensionRoot, "..");
const target = path.join(repoRoot, "dev-build");
const link = path.join(os.homedir(), ".config", "raycast", "extensions", "antigravity-accounts");

try {
  fs.mkdirSync(target, { recursive: true });
  fs.mkdirSync(path.dirname(link), { recursive: true });

  let existing = null;
  try {
    existing = fs.lstatSync(link);
  } catch {
    existing = null;
  }

  if (existing) {
    if (existing.isSymbolicLink()) {
      const current = fs.readlinkSync(link);
      if (path.resolve(current) === target) {
        console.log("Dev folder already linked to " + target);
        process.exit(0);
      }
      fs.rmSync(link, { recursive: true, force: true });
    } else if (existing.isDirectory() && fs.readdirSync(link).length === 0) {
      fs.rmdirSync(link);
    } else {
      console.log("Leaving the existing Raycast extension folder untouched: " + link);
      process.exit(0);
    }
  }

  fs.symlinkSync(target, link, "junction");
  console.log("Linked " + link + " -> " + target);
} catch (error) {
  // Not fatal: without the write restriction ray develop creates the folder.
  console.log("Could not prepare the dev folder (" + error.message + "); continuing.");
}
