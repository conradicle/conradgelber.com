// node --test test/
import test from "node:test";
import assert from "node:assert/strict";
import * as M from "../hub/tools/rackwright/model.js";

const preset = (kind, size) => M.PRESETS.find((p) => p.kind === kind && (!size || p.size === size));

test("new devices fill from the top", () => {
  let rack = M.newRack("t", 6, 600);
  rack = M.addDevice(rack, preset("patch")).rack;
  rack = M.addDevice(rack, preset("server", 2)).rack;
  assert.deepEqual(rack.devices.map((d) => [d.u, d.size]), [[6, 1], [4, 2]]);
});

test("a click on an empty unit places the device over it", () => {
  const rack = M.newRack("t", 6, 600);
  assert.equal(M.addDevice(rack, preset("server", 2), 3).device.u, 3);
  // u6 is the top: a 2U device clicked there sits at u5-6
  assert.equal(M.addDevice(rack, preset("server", 2), 6).device.u, 5);
});

test("devices never overlap or leave the frame", () => {
  let rack = M.newRack("t", 4, 600);
  const a = M.addDevice(rack, preset("server", 2), 3);
  rack = a.rack;
  assert.equal(M.fits(rack, 2, 2), false);
  assert.equal(M.fits(rack, 1, 2), true);
  assert.equal(M.moveDevice(rack, a.device.id, 4), null);
  assert.equal(M.moveDevice(rack, a.device.id, 1).devices[0].u, 1);
  rack = M.addDevice(rack, preset("server", 2)).rack;
  assert.equal(M.addDevice(rack, preset("patch")), null);
});

test("a device can't grow into its neighbour", () => {
  let rack = M.newRack("t", 6, 600);
  const top = M.addDevice(rack, preset("patch"), 6);
  rack = M.addDevice(top.rack, preset("patch"), 5).rack;
  assert.equal(M.updateDevice(rack, top.device.id, { size: 2 }), null);
});

test("resizing the frame is refused if a device would hang off", () => {
  const rack = M.addDevice(M.newRack("t", 12, 600), preset("patch")).rack;
  assert.equal(M.resizeRack(rack, 9, 600), null);
  assert.equal(M.resizeRack(rack, 15, 800).units, 15);
});

test("summary totals power and flags depth", () => {
  const s = M.summary(M.exampleRack());
  assert.equal(s.used, 10);
  assert.equal(s.free, 2);
  assert.equal(s.capacity, 900);
  assert.equal(s.watts, 35 + 25 + 450 + 80);
  assert.deepEqual(s.tooDeep.map((d) => d.name), ["Proxmox host"]);
});

test("sanitize drops junk and overlapping devices", () => {
  const out = M.sanitize({
    current: "zzz",
    racks: [{ id: "abc", name: "  A  ", units: 6, devices: [
      { id: "d1", name: "x", u: 1, size: 2 },
      { id: "d2", name: "overlaps", u: 2, size: 1 },
      { id: "d3", name: "too high", u: 6, size: 2 },
      null,
    ] }],
  });
  assert.equal(out.current, "abc");
  assert.equal(out.racks[0].name, "A");
  assert.deepEqual(out.racks[0].devices.map((d) => d.id), ["d1"]);
  assert.deepEqual(M.sanitize("nonsense"), M.emptyState());
});

test("racks are 19-inch unless set to 10-inch", () => {
  assert.equal(M.newRack().width, 19);
  assert.equal(M.newRack("m", 8, 250, 10).width, 10);
  assert.equal(M.newRack("m", 8, 250, 23).width, 19);
  assert.equal(M.resizeRack(M.newRack(), 12, 600, 10).width, 10);
  assert.equal(M.sanitize({ racks: [{ units: 6 }] }).racks[0].width, 19);
  const mini = M.exampleMiniRack();
  assert.equal(mini.width, 10);
  assert.equal(M.summary(mini).used, 7);
});
