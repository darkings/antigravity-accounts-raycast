/**
 * Keeps the published dist to runtime files only: code, manifest, icon and the
 * bundled agy-auth binary. Source maps and type declarations are build tools,
 * not extension payload.
 */
const fs = require("fs");
const path = require("path");

const dist = path.resolve(__dirname, "..", "dist");
if (!fs.existsSync(dist)) {
  console.log("prune: dist not found, nothing to do");
  process.exit(0);
}

const DROP = new Set([".map", ".d.ts"]);
let removed = 0;
let bytes = 0;

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      walk(full);
      if (fs.readdirSync(full).length === 0) fs.rmdirSync(full);
      continue;
    }
    if (!DROP.has(path.extname(entry.name).toLowerCase())) continue;
    bytes += fs.statSync(full).size;
    fs.unlinkSync(full);
    removed += 1;
  }
}

walk(dist);
console.log("prune: removed " + removed + " file(s), " + (bytes / 1024).toFixed(0) + " KB");
