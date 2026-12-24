import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ocpDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const repoDir = path.dirname(ocpDir);
const pkg = JSON.parse(readFileSync(path.join(repoDir, "packages/excalidraw/package.json"), "utf8"));
const rootPkg = JSON.parse(readFileSync(path.join(repoDir, "package.json"), "utf8"));
const version = (process.env.OCP_VERSION || pkg.version || "0.0.0").replace(/^v/, "");
void rootPkg;

const dist = path.join(ocpDir, "dist");
cpSync(path.join(repoDir, "packages/excalidraw/dist/prod/fonts"), path.join(dist, "fonts"), { recursive: true });
const manifest = {
  id: "excalidraw",
  name: "Excalidraw",
  version,
  kind: "tool",
  description: "Hand-drawn style diagram editor",
  entry: "index.html",
  mimes: ["application/vnd.excalidraw+json", "image/svg+xml", "image/png"],
  release: {
    repo: "sangtd05/excalidraw",
    asset: "^excalidraw-web-[0-9][^/]*\\.zip$",
  },
};
writeFileSync(path.join(dist, "ocp.json"), JSON.stringify(manifest, null, 2) + "\n");

const releaseDir = path.join(ocpDir, "release");
rmSync(releaseDir, { recursive: true, force: true });
mkdirSync(path.join(releaseDir, "excalidraw"), { recursive: true });
cpSync(dist, path.join(releaseDir, "excalidraw"), { recursive: true });
const zipName = `excalidraw-web-${version}.zip`;
execFileSync("zip", ["-qr", zipName, "excalidraw"], { cwd: releaseDir });
console.log(path.join(releaseDir, zipName));
