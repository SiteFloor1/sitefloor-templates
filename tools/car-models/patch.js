// Re-applies a profile's clean-up to a model that is already prepared (the downloaded source isn't kept): drops the
// nodes the profile's "drop" names and caps the hubs ("hubCap", see hubs.js), then compresses again. Not part of the build.
//   npm i --no-save @gltf-transform/core@4 @gltf-transform/extensions@4 @gltf-transform/functions@4 meshoptimizer
//   node tools/car-models/patch.js <profile id>
import { readFileSync } from "node:fs";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { prune, meshopt } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";
import { capHubs } from "./hubs.js";

const [id] = process.argv.slice(2);
const profile = JSON.parse(readFileSync(new URL("./profiles.json", import.meta.url), "utf8"))[id];
if (!profile) throw new Error("usage: node tools/car-models/patch.js <profile id>");
const file = new URL(["saloon", "suv", "hatch"].includes(id) ? `../../src/core/assets/cars/car-${id}.glb` : `../../src/kits/car/assets/car-${id}.glb`, import.meta.url).pathname;
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder });
const doc = await io.read(file);
const root = doc.getRoot();
const drop = profile.drop ? new RegExp(profile.drop, "i") : null;
let dropped = 0;
for (const n of root.listNodes()) if (drop && n.getMesh() && drop.test(`${n.getName()} ${n.getMesh()?.listPrimitives().map((p) => p.getMaterial()?.getName()).join(" ")}`)) { n.dispose(); dropped++; }
const capped = profile.hubCap ? capHubs(doc, profile.hubCap) : 0;
await doc.transform(prune(), meshopt({ encoder: MeshoptEncoder, level: "high" }));
await io.write(file, doc);
console.log(id, "→", file, `dropped ${dropped} node(s), capped ${capped} hub(s)`);
