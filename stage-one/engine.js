// Echo Water — Stage One water-system rules.
// This module is deliberately independent of the screen and animation layer.
export const DIRS = ["N", "E", "S", "W"];
export const DELTA = { N: [-1, 0], E: [0, 1], S: [1, 0], W: [0, -1] };
export const OPPOSITE = { N: "S", E: "W", S: "N", W: "E" };
const SHAPES = {
  straight: ["E", "W"],
  elbow: ["N", "E"],
  tee: ["N", "E", "W"],
  cross: ["N", "E", "S", "W"]
};

export const STAGE_ONE = {
  id: "orchard-waterworks",
  rows: 7,
  cols: 7,
  source: { r: 3, c: 0, outlet: "E" },
  cistern: { r: 3, c: 3, capacity: 4, pressureRequired: 3 },
  beds: [
    { id: "north-bed", r: 1, c: 6 },
    { id: "south-bed", r: 5, c: 6 }
  ],
  cells: [
    { id: "intake", r: 3, c: 1, shape: "straight", rotation: 0 },
    { id: "junction", r: 3, c: 2, shape: "tee", rotation: 2 },
    { id: "north-riser", r: 2, c: 3, shape: "straight", rotation: 0 },
    { id: "north-elbow", r: 1, c: 3, shape: "elbow", rotation: 2 },
    { id: "north-run", r: 1, c: 4, shape: "straight", rotation: 0 },
    { id: "north-drop", r: 1, c: 5, shape: "elbow", rotation: 1 },
    { id: "south-riser", r: 4, c: 3, shape: "straight", rotation: 0 },
    { id: "south-elbow", r: 5, c: 3, shape: "elbow", rotation: 0 },
    { id: "south-run", r: 5, c: 4, shape: "straight", rotation: 0 },
    { id: "south-drop", r: 5, c: 5, shape: "elbow", rotation: 3 },
    { id: "leak", r: 2, c: 2, shape: "drain", fixed: true },
    { id: "rock", r: 2, c: 1, shape: "block", fixed: true }
  ]
};

export function ports(shape, rotation = 0) {
  return (SHAPES[shape] || []).map((d) => DIRS[(DIRS.indexOf(d) + rotation) % 4]);
}
export function createState() {
  return {
    cells: STAGE_ONE.cells.map((cell) => ({ ...cell })),
    leakSealed: false,
    selector: "north",
    sluiceOpen: false,
    cisternFill: 0,
    beds: { "north-bed": false, "south-bed": false },
    lastMessage: "THE SPRING IS RUNNING. RESTORE THE ORCHARD WATERWORKS."
  };
}
const key = (r, c) => r + "," + c;
function findCell(state, r, c) { return state.cells.find((cell) => cell.r === r && cell.c === c); }
function portList(cell) { return cell ? ports(cell.shape, cell.rotation) : []; }

// Simulates a single source-to-cistern fill cycle. The tee has a damaged
// branch leading to a drain; sealing it is required to build pressure.
export function inspectIntake(state) {
  const source = STAGE_ONE.source;
  const queue = [{ r: source.r, c: source.c + 1, enteredFrom: "W" }];
  const visited = new Set();
  const wet = new Set();
  const drains = new Set();
  let cisternReached = false;
  while (queue.length) {
    const p = queue.shift();
    const k = key(p.r, p.c);
    if (visited.has(k)) continue;
    visited.add(k);
    const cell = findCell(state, p.r, p.c);
    if (!cell || cell.shape === "block") continue;
    if (cell.shape === "drain") {
      if (!state.leakSealed) drains.add(cell.id);
      continue;
    }
    wet.add(cell.id);
    if (p.r === STAGE_ONE.cistern.r && p.c === STAGE_ONE.cistern.c) {
      cisternReached = true;
      continue;
    }
    for (const d of portList(cell)) {
      if (d === p.enteredFrom) continue;
      const [dr, dc] = DELTA[d];
      const nr = p.r + dr, nc = p.c + dc;
      if (nr === STAGE_ONE.cistern.r && nc === STAGE_ONE.cistern.c) {
        if (d && portList(cell).includes(d)) cisternReached = true;
        continue;
      }
      const next = findCell(state, nr, nc);
      if (!next) continue;
      if (next.shape === "drain") {
        if (d === "N" && !state.leakSealed) drains.add(next.id);
        continue;
      }
      if (portList(next).includes(OPPOSITE[d])) {
        queue.push({ r: nr, c: nc, enteredFrom: OPPOSITE[d] });
      }
    }
  }
  const inlet = findCell(state, source.r, source.c + 1);
  const sourceConnected = !!inlet && portList(inlet).includes(source.outlet);
  const reached = sourceConnected && cisternReached;
  const pressure = reached ? (state.leakSealed && drains.size === 0 ? 4 : 1) : 0;
  return {
    wet,
    drains,
    sourceConnected,
    cisternReached: reached,
    pressure,
    pressureReady: pressure >= STAGE_ONE.cistern.pressureRequired
  };
}

export function rotatePipe(state, id) {
  const cell = state.cells.find((item) => item.id === id);
  if (!cell || cell.fixed || !SHAPES[cell.shape]) return state;
  cell.rotation = (cell.rotation + 1) % 4;
  return state;
}
export function sealLeak(state) { state.leakSealed = true; return state; }
export function toggleSelector(state) {
  state.selector = state.selector === "north" ? "south" : "north";
  return state;
}
export function openSluice(state) {
  const intake = inspectIntake(state);
  if (!intake.pressureReady) {
    return { ok: false, reason: "PRESSURE_NOT_READY", message: "THE CISTERN NEEDS A SEALED INTAKE AND FULL PRESSURE." };
  }
  state.sluiceOpen = !state.sluiceOpen;
  return { ok: true, state };
}

// A bed receives water only if every pipe on its branch is physically aligned.
export function branchStatus(state, side) {
  const ids = side === "north"
    ? ["north-riser", "north-elbow", "north-run", "north-drop"]
    : ["south-riser", "south-elbow", "south-run", "south-drop"];
  const cells = ids.map((id) => state.cells.find((cell) => cell.id === id));
  if (cells.some((cell) => !cell)) return false;
  const expected = side === "north"
    ? [["N", "S"], ["S", "E"], ["E", "W"], ["W", "S"]]
    : [["N", "S"], ["N", "E"], ["E", "W"], ["W", "N"]];
  return cells.every((cell, i) => {
    const actual = portList(cell);
    return expected[i].every((d) => actual.includes(d)) && actual.length === 2;
  });
}
export function runIrrigationCycle(state) {
  const intake = inspectIntake(state);
  if (!intake.sourceConnected || !intake.cisternReached) {
    state.lastMessage = "THE CISTERN IS DRY. THE INTAKE CHANNELS DO NOT JOIN.";
    return { ok: false, intake, state };
  }
  if (intake.drains.size || !state.leakSealed) {
    state.lastMessage = "WATER IS ESCAPING THROUGH THE DAMAGED BRANCH. SEAL THE LEAK TO BUILD PRESSURE.";
    return { ok: false, intake, state };
  }
  state.cisternFill = Math.min(STAGE_ONE.cistern.capacity, state.cisternFill + 2);
  if (state.cisternFill < STAGE_ONE.cistern.pressureRequired) {
    state.lastMessage = "THE CISTERN IS FILLING. RUN ANOTHER INTAKE CYCLE TO BUILD PRESSURE.";
    return { ok: true, intake, state };
  }
  if (!state.sluiceOpen) {
    state.lastMessage = "PRESSURE IS READY. OPEN THE SLUICE.";
    return { ok: true, intake, state };
  }
  const side = state.selector;
  if (!branchStatus(state, side)) {
    state.lastMessage = side.toUpperCase() + " IRRIGATION LINE IS MISALIGNED. CHECK ITS ELBOWS AND JOINTS.";
    return { ok: false, intake, state };
  }
  state.beds[side + "-bed"] = true;
  const complete = state.beds["north-bed"] && state.beds["south-bed"];
  state.lastMessage = complete
    ? "BOTH ORCHARD BEDS ARE WATERED. THE GARDEN IS RESTORED."
    : side.toUpperCase() + " BED WATERED. SWITCH THE SELECTOR TO SUPPLY THE OTHER BED.";
  return { ok: true, complete, intake, state };
}
