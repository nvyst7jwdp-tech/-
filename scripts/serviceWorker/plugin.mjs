// ビルドのときに dist/sw.js を作る小さな Vite の部品（新しいライブラリは入れない）。
// 端末に残す一覧（JS・CSS・あとから読む部品・index.html・/brand・アイコン・manifest）と版の印を sw-template.js に埋める。
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

function listFiles(dir, base = "") {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const rel = base ? `${base}/${name}` : name;
    if (statSync(full).isDirectory()) out.push(...listFiles(full, rel));
    else out.push(rel);
  }
  return out;
}

export function gurupoServiceWorker() {
  let publicDir = "";
  return {
    name: "gurupo-service-worker",
    apply: "build",
    configResolved(config) {
      publicDir = config.publicDir;
    },
    // index.html は Vite がこの段の最後に足すので、いちばん後で動かす
    generateBundle: {
      order: "post",
      handler(_options, bundle) {
        const template = readFileSync(join(here, "sw-template.js"), "utf8");
        const hash = createHash("sha256");
        hash.update(template);

        const built = Object.keys(bundle)
          .filter((f) => !f.endsWith(".map") && f !== "sw.js")
          .sort();
        for (const f of built) {
          hash.update(f);
          const item = bundle[f];
          if (f.endsWith(".html") && item.type === "asset")
            hash.update(String(item.source));
        }

        const publicFiles = [
          ...listFiles(join(publicDir, "brand"), "brand"),
          "gurupo-icon.svg",
          "manifest.webmanifest",
        ]
          .filter((f) => existsSync(join(publicDir, f)))
          .sort();
        for (const f of publicFiles) {
          hash.update(f);
          hash.update(readFileSync(join(publicDir, f)));
        }

        const precache = [...built, ...publicFiles].map((f) => `/${f}`);
        const version = hash.digest("hex").slice(0, 12);
        const source = template
          .replace("__VERSION__", version)
          .replace("__PRECACHE__", JSON.stringify(precache));
        this.emitFile({ type: "asset", fileName: "sw.js", source });
      },
    },
  };
}
