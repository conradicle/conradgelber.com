// Made-up readings, sent only while nothing real has ever been stored. The page marks every one
// of them "Sample". They show each state a panel can be in: fine, "Check" (a warm drive) and
// stale (the mini PC). None of these numbers came from a real machine.

const MIN = 60_000, HOUR = 60 * MIN, DAY = 24 * HOUR, GB = 1e9, TB = 1e12;
const link = (inBps, outBps) => ({ up: true, mbps: 2500, inBps, outBps, errors: 0 });

export function sampleStats(now = Date.now()) {
  const fresh = now - 40_000;
  return {
    now, sample: true,
    boxes: {
      firewall: { at: fresh, online: true, downBps: 84e6, upBps: 12e6, delayMs: 9, lossPct: 0, connections: 1500, tempC: 50, uptimeS: 20 * 86400, blockedInternet: 90000, blockedHome: 6000, wan: link(84e6, 12e6), lan: link(12e6, 84e6) },
      nas: { at: fresh, poolOk: true, usedB: 10 * TB, totalB: 20 * TB, hottestC: 47, driveErrors: 0, copyAt: now - 10 * HOUR, scrubAt: now - 9 * DAY, link: link(60e6, 20e6) },
      minipc: { at: now - 12 * MIN, running: 5, down: 0, memUsedB: 16 * GB, memTotalB: 32 * GB, cpuPct: 20, diskUsedB: 400 * GB, diskTotalB: TB, backupAt: now - 8 * HOUR, link: link(4e6, 2e6) },
      ups: { at: fresh, runtimeS: 40 * 60, loadPct: 15, chargePct: 100, onBattery: false },
    },
    blocked: { hour: { internet: 200, home: 10, ms: HOUR }, day: { internet: 5000, home: 250, ms: DAY } },
  };
}
