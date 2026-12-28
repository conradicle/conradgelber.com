// The homelab map's 3D model: every part the page takes apart is its own object with its
// own materials, cables end where their ports are, and the files work under the hub's CSP.
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { test } from "node:test";

const dir = new URL("../hub/tools/homelab-map/model/", import.meta.url);
const gltf = JSON.parse(readFileSync(new URL("homelab.gltf", dir), "utf8"));
const { cables } = JSON.parse(readFileSync(new URL("cables.json", dir), "utf8"));
const byName = new Map(gltf.nodes.map((n, i) => [n.name, { ...n, i }]));
const parentOf = new Map();
gltf.nodes.forEach((n) => (n.children || []).forEach((c) => parentOf.set(c, n)));

const PARTS = {
  nas: ["nas_shell", "nas_door", "nas_walnut", ...Array.from({ length: 9 }, (_, k) => `nas_tray_${k + 1}`),
    "nas_drive_1", "nas_drive_2", "nas_board", "nas_cpu", "nas_cooler", "nas_ram_1", "nas_ram_2",
    "nas_gpu", "nas_ssd", "nas_psu", "nas_power_board"],
  firewall: ["firewall_lid", "firewall_board", "firewall_ram_1", "firewall_ram_2", "firewall_ssd"],
  minipc: ["minipc_lid", "minipc_board", "minipc_ram_1", "minipc_ram_2", "minipc_ssd"],
};

// world position, good for the shallow yaw-only trees in this file
function world(node) {
  let [x, y, z] = node.translation || [0, 0, 0];
  for (let p = parentOf.get(node.i ?? gltf.nodes.indexOf(node)); p; p = parentOf.get(gltf.nodes.indexOf(p))) {
    const [qx, qy, qz, qw] = p.rotation || [0, 0, 0, 1];
    assert.ok(Math.abs(qx) < 1e-6 && Math.abs(qz) < 1e-6, `${p.name} is only turned about the vertical`);
    const a = 2 * Math.atan2(qy, qw), c = Math.cos(a), s = Math.sin(a), t = p.translation || [0, 0, 0];
    [x, y, z] = [c * x + s * z + t[0], y + t[1], -s * x + c * z + t[2]];
  }
  return [x, y, z];
}

test("every part that comes out is a direct child of its box and says where it goes", () => {
  for (const [box, parts] of Object.entries(PARTS)) {
    for (const name of parts) {
      const n = byName.get(name);
      assert.ok(n, `${name} exists`);
      assert.equal(parentOf.get(n.i)?.name, box, `${name} sits in ${box}`);
      const e = n.extras?.explode;
      assert.ok(Array.isArray(e) && e.length === 3 && Math.hypot(...e) > 0.01, `${name} has an explode direction`);
      assert.equal(typeof n.extras.stage, "number", `${name} has a stage`);
    }
  }
});

test("no two objects share a material, so one can fade or light up alone", () => {
  const owner = new Map();
  for (const n of gltf.nodes) {
    if (n.mesh == null) continue;
    for (const p of gltf.meshes[n.mesh].primitives) {
      assert.ok(p.material != null, `${n.name} has a material`);
      assert.ok(!owner.has(p.material) || owner.get(p.material) === n.name, `${n.name} shares a material with ${owner.get(p.material)}`);
      owner.set(p.material, n.name);
    }
  }
});

test("each cable ends at its anchors when assembled", () => {
  for (const c of cables) {
    for (const [end, p] of [["a", c.path_m[0]], ["b", c.path_m.at(-1)]]) {
      const n = byName.get(`anchor_${c.id}_${end}`);
      if (!n) { assert.ok(["wan_a", "mains_a"].includes(`${c.id}_${end}`), `anchor_${c.id}_${end} exists`); continue; }
      const w = world(n), q = [p[0], p[2], -p[1]];
      assert.ok(Math.hypot(w[0] - q[0], w[1] - q[1], w[2] - q[2]) < 0.025, `anchor_${c.id}_${end} is at the cable's end`);
    }
  }
});

test("the files load under the hub's security policy", () => {
  const banned = ["KHR_draco_mesh_compression", "EXT_meshopt_compression", "KHR_meshopt_compression", "KHR_texture_basisu"];
  for (const x of [...(gltf.extensionsUsed || []), ...(gltf.extensionsRequired || [])]) assert.ok(!banned.includes(x), x);
  for (const f of [...gltf.buffers, ...gltf.images]) {
    assert.ok(f.uri && !f.uri.startsWith("data:"), "separate files, no data: URIs");
    assert.ok(existsSync(new URL(f.uri, dir)), `${f.uri} is there`);
  }
  assert.ok(statSync(new URL("homelab.bin", dir)).size < 4_000_000, "geometry stays light");
});

test("the public model says nothing about what is wired to what", () => {
  for (const n of gltf.nodes) for (const k of Object.keys(n.extras || {})) assert.ok(["explode", "stage", "shell", "role", "kind"].includes(k), `${n.name}: ${k}`);
  for (const c of cables) assert.deepEqual(Object.keys(c).sort(), ["id", "kind", "length_mm", "path_m", "radius_mm"]);
});
