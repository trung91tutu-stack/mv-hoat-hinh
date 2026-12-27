// usage: node stills.mjs compId outDir t1 t2 ... (seconds) ; one bundle, many stills at 0.25 scale
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "path";
const [id, out, ...ts] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const opts = { serveUrl, id, browserExecutable: "/opt/pw-browsers/chromium" };
const composition = await selectComposition(opts);
for (const t of ts) {
  await renderStill({ ...opts, composition, frame: Math.round(+t * 30), output: `${out}/${t}.png`, scale: 0.25 });
}
