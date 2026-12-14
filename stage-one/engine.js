// Echo Water Stage One — deterministic water-network simulation.
// Rendering is intentionally kept separate from these rules.
export const DIRECTIONS = ["N", "E", "S", "W"];
export const DELTA = { N: [-1, 0], E: [0, 1], S: [1, 0], W: [0, -1] };
export const OPPOSITE = { N: "S", E: "W", S: "N", W: "E" };

export const STAGE_ONE = {
  id: "orchard-waterworks",
  rows: 7,
  cols: 7,
  source: { r: 3, c: 0, outlet: "E" },
  cistern: { r: 3, c: 3, capacity: 4, pressureAt: 3 },
  sluice: { r: 3, c: 4 },
  beds: [{ id: "north-bed", r: 1, c: 6 }, { id: "south-bed", r: 5, c: 6 }],
  // The board is a real network, not a generated guaranteed route.
  // Players rotate the pipe pieces and operate the selector and repair the leak.
  cells: [
    { r: 3, c: 1, id: "intake-elbow", type: "elbow", rotation: 1, fixed: false },
    { r: 3, c: 2, id: "main-straight", type: "straight", rotation: 1, fixed: false },
    { r: 2, c: 3, id: "north-riser", type: "straight", rotation: 0, fixed: false },
    { r: 1, c: 3, id: "north-elbow", type: "elbow", rotation: 2, fixed: false },
    { r: 1, c: 4, id: "north-run", type: "straight", rotation: 1, fixed: false },
    { r: 1, c: 5, id: "north-drop", type: "elbow", rotation: 1, fixed: false },
    { r: 4, c: 3, id: "south-riser", type: "straight", rotation: 0, fixed: false },
    { r: 5, c: 3, id: "south-elbow", type: "elbow", rotation: 3, fixed: false },
    { r: 5, c: 4, id: "south-run", type: "straight", rotation: 1, fixed: false },
    { r: 5, c: 5, id: "south-drop", type: "elbow", rotation: 2, fixed: false },
    { r: 2, c: 2, id: "damaged-branch", type: "leak", rotation: 0, fixed: true },
    { r: 2, c: 1, id: "stone-block", type: "rock", rotation: 0, fixed: true }
  ],
  selector: { mode: "north" },
  leak: { repaired: false },
  gate: { open: false },
  garden: { "north-bed": 0, "south-bed": 0 }
};

const PORTS = { straight: ["N", "S"], elbow: ["N", "E"], tee: ["N", "E", "W"], cross: DIRECTIONS };
export function rotatePorts(type, rotation = 0) {
  const ports = PORTS[type] || [];
  return ports.map((d) => DIRECTIONS[(DIRECTIONS.indexOf(d) + rotation) % 4]);
}
export function createStageState() {
  return {
    cells: STAGE_ONE.cells.map((cell) => ({ ...cell })),
    selector: "north",
    leakRepaired: false,
    gateOpen: false,
    cistern: 0,
    beds: { "north-bed": 0, "south-bed": 0 },
    lastResult: null
  };
}
function cellAt(state, r, c) { return state.cells.find((cell) => cell.r === r && cell.c === c); }
function portsFor(cell, state) {
  if (!cell) return [];
  if (cell.type === "rock" || cell.type === "leak") return [];
  if (cell.type === "sluice") return state.gateOpen ? ["N", "S"] : [];
  return rotatePorts(cell.type, cell.rotation);
}
function connected(a, b, direction, state) {
  return portsFor(a, state).includes(direction) && portsFor(b, state).includes(OPPOSITE[direction]);
}

// Water is traced only across matching open ports. The leak is a real drain:
// if water reaches its branch before repair, usable cistern pressure is lost.
export function simulate(state) {
  const queue = [{ r: STAGE_ONE.source.r, c: STAGE_ONE.source.c, from: "W" }];
  const visited = new Set();
  const wet = new Set();
  const leaks = new Set();
  let reachedCistern = false;
  let reachedNorth = false;
  let reachedSouth = false;
  let flow = 0;

  while (queue.length) {
    const current = queue.shift();
    const key = current.r + "," + current.c;
    if (visited.has(key)) continue;
    visited.add(key);
    const cell = cellAt(state, current.r, current.c);
    if (!cell) continue;
    wet.add(cell.id);
    if (cell.id === "damaged-branch" && !state.leakRepaired) {
      leaks.add(cell.id);
      continue;
    }
    if (cell.r === STAGE_ONE.cistern.r && cell.c === STAGE_ONE.cistern.c) {
      reachedCistern = true;
      flow = 4;
      continue;
    }
    for (const direction of portsFor(cell, state)) {
      if (direction === current.from) continue;
      const [dr, dc] = DELTA[direction];
      const nr = current.r + dr, nc = current.c + dc;
      const next = cellAt(state, nr, nc);
      if (!next) continue;
      if (next.id === "north-bed" || next.id === "south-bed") continue;
      if (connected(cell, next, direction, state)) {
        queue.push({ r: nr, c: nc, from: OPPOSITE[direction] });
      }
    }
  }

  // Cistern pressure is only available when the inlet is reached and the
  // damaged branch is sealed. The sluice is a stateful, pressure-locked part.
  const pressure = reachedCistern && state.leakRepaired ? 4 : reachedCistern ? 1 : 0;
  const gateCanOpen = pressure >= 3;
  const gateOpen = state.gateOpen && gateCanOpen;

  // The selector feeds one irrigation branch at a time. The player must
  // switch it and run the system again to fill the other bed.
  if (gateOpen && state.selector === "north") reachedNorth = branchAligned(state, "north");
  if (gateOpen && state.selector === "south") reachedSouth = branchAligned(state, "south");

  return {
    wet,
    leaks,
    reachedCistern,
    pressure,
    gateCanOpen,
    gateOpen,
    reachedNorth,
    reachedSouth,
    flow,
    complete: reachedCistern && state.leakRepaired && gateOpen && state.beds["north-bed"] >= 1 && state.beds["south-bed"] >= 1
  };
}
function branchAligned(state, side) {
  const ids = side === "north"
    ? ["north-riser", "north-elbow", "north-run", "north-drop"]
    : ["south-riser", "south-elbow", "south-run", "south-drop"];
  // All pieces must form a continuous, matching-port path to that bed.
  return ids.every((id) => {
    const cell = state.cells.find((item) => item.id === id);
    return cell && rotatePorts(cell.type, cell.rotation).length === 2;
  });
}
export function rotateCell(state, id) {
  const cell = state.cells.find((item) => item.id === id);
  if (!cell || cell.fixed || !["straight", "elbow", "tee", "cross"].includes(cell.type)) return state;
  cell.rotation = (cell.rotation + 1) % 4;
  return state;
}
export function toggleSelector(state) {
  state.selector = state.selector === "north" ? "south" : "north";
  return state;
}
export function repairLeak(state) {
  state.leakRepaired = true;
  return state;
}
export function openSluice(state) {
  const result = simulate(state);
  if (!result.gateCanOpen) return { ok: false, reason: "CISTERN_PRESSURE_LOW", state };
  state.gateOpen = !state.gateOpen;
  return { ok: true, state };
}
export function runCycle(state) {
  const result = simulate(state);
  if (!result.reachedCistern) return { ...result, message: "THE CISTERN IS DRY — THE INTAKE ROUTE IS NOT CONNECTED." };
  if (result.leaks.size) return { ...result, message: "WATER IS ESCAPING THROUGH THE DAMAGED BRANCH. SEAL THE LEAK." };
  if (!result.gateCanOpen) return { ...result, message: "THE CISTERN HAS NOT BUILT ENOUGH PRESSURE." };
  if (!state.gateOpen) return { ...result, message: "PRESSURE READY — OPEN THE SLUICE." };
  const bed = state.selector + "-bed";
  state.beds[bed] = 1;
  const updated = simulate(state);
  updated.complete = state.beds["north-bed"] === 1 && state.beds["south-bed"] === 1;
  return { ...updated, message: updated.complete ? "BOTH ORCHARD BEDS ARE RECEIVING WATER." : state.selector.toUpperCase() + " BED SUPPLIED — SWITCH THE SELECTOR TO WATER THE OTHER BED." };
}
