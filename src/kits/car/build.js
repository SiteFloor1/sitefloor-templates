// @ts-check
import { readdir, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

/**
 * After the build: the 3D car files are only for the Showroom. A site without it (the demo, a Starter client) doesn't
 * ship them; visitors never downloaded them, but the published site shouldn't carry about 10 MB it never uses.
 * @param {{ site: any, outDir: string }} o
 */
export async function afterBuild({ site, outDir }) {
  if (site.features.includes("showroom")) return;
  for (const dir of ["cars", "kit"]) {
    const d = path.join(outDir, "img", dir);
    if (!existsSync(d)) continue;
    for (const f of (await readdir(d)).filter((n) => n.endsWith(".glb"))) await rm(path.join(d, f));
  }
}
