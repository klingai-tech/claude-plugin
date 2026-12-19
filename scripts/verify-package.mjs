#!/usr/bin/env node

import assert from "node:assert/strict";
import { existsSync, lstatSync, readFileSync, readdirSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(join(root, path), "utf8");
const json = (path) => JSON.parse(read(path));
const pkg = json("package.json");
const plugin = json(".claude-plugin/plugin.json");
const marketplace = json(".claude-plugin/marketplace.json");
const mcp = json(".mcp.json");

assert.equal(plugin.name, "kling-ai");
assert.match(pkg.version, /^\d+\.\d+\.\d+$/);
assert.equal(plugin.version, pkg.version, "plugin and package versions must match");
for (const path of ["plugin.json", "gemini-extension.json"]) {
  assert.equal(json(path).version, pkg.version, `${path} and package versions must match`);
}
assert.equal(plugin.skills, "./skills/");
assert.equal(plugin.mcpServers, "./.mcp.json");
assert.deepEqual(marketplace.plugins.map(({ name, source }) => ({ name, source })), [
  { name: "kling-ai", source: "./" },
]);
assert.deepEqual(Object.keys(mcp.mcpServers), ["kling-ai"]);
assert.equal(mcp.mcpServers["kling-ai"].type, "http");
const endpoint = "https://kling.ai/mcp/plugin";
assert.equal(mcp.mcpServers["kling-ai"].url, endpoint, "Global MCP endpoint must match");
assert.ok(read(".codex/config.toml").includes(`url = "${endpoint}"`), "Global MCP endpoint must match in Codex config");
const portable = json("mcp.json");
assert.deepEqual(Object.keys(portable.mcpServers), ["kling-ai"]);
assert.equal(portable.mcpServers["kling-ai"].url, endpoint, "Global MCP endpoint must match");
const geminiServers = Object.values(json("gemini-extension.json").mcpServers);
assert.equal(geminiServers.length, 1);
assert.equal(geminiServers[0].url, endpoint, "Global MCP endpoint must match");

const skills = ["kling-ai", "kling-ai-generate-image", "kling-ai-generate-video", "kling-ai-generate-audio"];
for (const name of skills) {
  const path = `skills/${name}/SKILL.md`;
  const frontmatter = read(path).match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1] ?? "";
  assert.equal(frontmatter.match(/^name:\s*([^\r\n]+)$/m)?.[1].trim(), name, path);
  assert.match(frontmatter, /^description:[ \t]*\S.+$/m, path);
}

const publicFiles = new Set([
  ".claude-plugin/plugin.json", ".claude-plugin/marketplace.json", ".mcp.json", "README.md", "LICENSE",
]);
function collect(directory) {
  for (const name of readdirSync(join(root, directory))) {
    if (name === ".DS_Store" || name === "__MACOSX" || name.startsWith("._")) continue;
    const path = join(directory, name);
    const stat = lstatSync(join(root, path));
    assert.ok(!stat.isSymbolicLink(), `symbolic link in skills: ${path}`);
    assert.ok(!name.startsWith(".") && !/\.(bak|tmp|log)$/i.test(name), `development file in skills: ${path}`);
    if (stat.isDirectory()) collect(path);
    else if (stat.isFile()) publicFiles.add(path);
  }
}
collect("skills");

for (const path of publicFiles) {
  assert.ok(existsSync(join(root, path)), `missing public file: ${path}`);
  if (!/\.(md|json)$/.test(path)) continue;
  const content = read(path);
  if (!path.endsWith(".md")) continue;
  for (const match of content.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
    const target = match[1].split("#")[0];
    if (!target || /^[a-z][a-z\d+.-]*:/i.test(target)) continue;
    const local = relative(root, resolve(root, dirname(path), target));
    assert.ok(local !== ".." && !local.startsWith(`..${sep}`) && !isAbsolute(local), `external file link in ${path}: ${target}`);
    assert.ok(publicFiles.has(local) && existsSync(join(root, local)), `missing or unpackaged link in ${path}: ${target}`);
  }
}

// Verify clean Anthropic Directory subfolder (plugins/kling-ai)
const dirPluginRoot = "plugins/kling-ai";
const dirManifest = json(`${dirPluginRoot}/.claude-plugin/plugin.json`);
assert.equal(dirManifest.name, "kling-ai");
assert.equal(dirManifest.version, pkg.version, "plugins/kling-ai version must match package version");
assert.equal(dirManifest.skills, "./skills/");
assert.equal(dirManifest.mcpServers, "./.mcp.json");
const allowedManifestKeys = new Set([
  "name", "version", "description", "author", "homepage", "repository", "license",
  "keywords", "tags", "categories", "contributors", "skills", "mcpServers",
  "privacyPolicyUrl", "_comment", "$comment",
]);
for (const key of Object.keys(dirManifest)) {
  assert.ok(allowedManifestKeys.has(key), `disallowed field in ${dirPluginRoot}/.claude-plugin/plugin.json: ${key}`);
}
assert.equal(read(`${dirPluginRoot}/.mcp.json`), read(".mcp.json"), "directory .mcp.json must match root");
assert.equal(read(`${dirPluginRoot}/LICENSE`), read("LICENSE"), "directory LICENSE must match root");
assert.ok(readFileSync(join(root, `${dirPluginRoot}/.claude-plugin/icon.png`)).equals(readFileSync(join(root, "assets/kling-logo.png"))), "directory icon.png must match assets/kling-logo.png");

const allowedDirFiles = new Set([
  ".claude-plugin/plugin.json", ".claude-plugin/icon.png", ".mcp.json", "README.md", "LICENSE",
]);
function verifyDirectorySubfolder(relDir) {
  for (const name of readdirSync(join(root, dirPluginRoot, relDir))) {
    if (name === ".DS_Store" || name === "__MACOSX" || name.startsWith("._")) continue;
    const rel = relDir === "." ? name : `${relDir}/${name}`;
    const full = join(root, dirPluginRoot, rel);
    const stat = lstatSync(full);
    assert.ok(!stat.isSymbolicLink(), `symbolic link in ${dirPluginRoot}: ${rel}`);
    if (stat.isDirectory()) {
      assert.ok(rel === ".claude-plugin" || rel === "skills" || rel.startsWith("skills/"), `unexpected directory in ${dirPluginRoot}: ${rel}`);
      verifyDirectorySubfolder(rel);
    } else if (stat.isFile()) {
      assert.ok(/\.(md|json|png)$/i.test(name) || name === "LICENSE", `disallowed file type in ${dirPluginRoot}: ${rel}`);
      assert.ok(allowedDirFiles.has(rel) || rel.startsWith("skills/"), `unexpected file in ${dirPluginRoot}: ${rel}`);
      if (rel.startsWith("skills/")) {
        assert.equal(read(`${dirPluginRoot}/${rel}`), read(rel), `unsynced skill file in ${dirPluginRoot}: ${rel}`);
      }
    }
  }
}
verifyDirectorySubfolder(".");

console.log(`Claude plugin ${pkg.version} verified: metadata, MCP connection, Skill identities, directory subfolder, and public links.`);
