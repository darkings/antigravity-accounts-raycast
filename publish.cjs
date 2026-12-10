const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const token = execSync("gh auth token", { encoding: "utf8" }).trim();
const API = "https://api.github.com";
const headers = { Authorization: "Bearer " + token, "User-Agent": "antigravity-accounts-publisher", Accept: "application/vnd.github+json" };
async function api(method, url, body) {
  const res = await fetch(API + url, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const text = await res.text();
  if (!res.ok) throw new Error(method + " " + url + " -> " + res.status + " " + text.slice(0, 300));
  return text ? JSON.parse(text) : {};
}
function collect(root) {
  const files = [];
  const add = (local, remote) => files.push({ local, remote: "extensions/antigravity-accounts/" + remote });
  add("extension/package.json", "package.json");
  add("extension/package-lock.json", "package-lock.json");
  add("extension/tsconfig.json", "tsconfig.json");
  add("extension/eslint.config.js", "eslint.config.js");
  for (const entry of fs.readdirSync(path.join(root, "extension", "src"), { recursive: true })) {
    const full = path.join(root, "extension", "src", entry);
    if (fs.statSync(full).isFile()) add(path.join("extension/src", entry), "src/" + String(entry).replace(/\\/g, "/"));
  }
  for (const entry of fs.readdirSync(path.join(root, "extension", "assets"), { recursive: true })) {
    const full = path.join(root, "extension", "assets", entry);
    if (fs.statSync(full).isFile()) add(path.join("extension/assets", entry), "assets/" + String(entry).replace(/\\/g, "/"));
  }
  add("README.md", "README.md");
  add("CHANGELOG.md", "CHANGELOG.md");
  for (const shot of fs.readdirSync(path.join(root, "metadata"))) add(path.join("metadata", shot), "metadata/" + shot);
  return files;
}
async function main() {
  const root = __dirname;
  const repo = "/repos/darkings/raycast-extensions";
  const base = await api("GET", repo + "/git/ref/heads/main");
  const headSha = base.object.sha;
  const baseCommit = await api("GET", repo + "/git/commits/" + headSha);
  const files = collect(root);
  const tree = [];
  for (const file of files) {
    const content = fs.readFileSync(path.join(root, file.local));
    const blob = await api("POST", repo + "/git/blobs", { content: content.toString("base64"), encoding: "base64" });
    tree.push({ path: file.remote, mode: "100644", type: "blob", sha: blob.sha });
  }
  const newTree = await api("POST", repo + "/git/trees", { base_tree: baseCommit.tree.sha, tree });
  const commit = await api("POST", repo + "/git/commits", { message: "Add Antigravity Accounts extension", tree: newTree.sha, parents: [headSha] });
  await api("PATCH", repo + "/git/refs/heads/add-antigravity-accounts", { sha: commit.sha, force: true });
  console.log("branch updated", commit.sha, "files", files.length);
}
main().catch((error) => { console.error("FAIL", error.message); process.exit(1); });
