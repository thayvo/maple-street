import { World, type Point } from "./World";
import type { TransformNode } from "@babylonjs/core/Meshes/transformNode";
export type Household = {
  open: boolean;
  fridge: boolean;
  mail: boolean;
  light: boolean;
  tap: boolean;
  bowl: "floor" | "held" | "full" | "served";
};
export const initialHouse = (): Household => ({
  open: true,
  fridge: false,
  mail: false,
  light: true,
  tap: false,
  bowl: "floor",
});
export function household(w: World, hero: TransformNode, initial?: Household) {
  const state = { ...initialHouse(), ...initial };
  const { box, post } = w;
  const door = w.roots.get("Front door")!,
    slab = w.solids.find((s) => s.x === -1.03 && s.z === 4.98)!;
  const handle = post("f9cc68", -0.12, 0, -0.83, 0.14, 0.14, door);
  handle.rotation.z = 1.57;
  for (const z of [-0.46, 0.46])
    for (const y of [-0.55, 0.54])
      box("dd7947", 0, y, z, 0.205, 0.88, 0.69, door);
  const fridge = w.group(3.81, 1.14, 2.64);
  box("8cd2c7", -0.61, 0, 0, 1.21, 2.28, 0.12, fridge);
  box("fff1cb", -1, 0.17, -0.12, 0.07, 0.62, 0.09, fridge);
  box("164b53", -0.61, -0.11, -0.08, 1.21, 0.035, 0.05, fridge);
  fridge.metadata = w.roots.get("Fridge")!.metadata;
  const hatch = w.group(1.75, 1.03, 7.71);
  box("efaa4b", 0, 0.22, 0, 0.54, 0.42, 0.067, hatch);
  hatch.metadata = w.roots.get("Mailbox")!.metadata;
  const stream = w.scene.getMeshByName("stream")!;
  const bowl = w.roots.get("Bowl")!,
    water = w.scene.getMeshByName("water")!;
  const power = w.roots.get("Light")!;
  function sync() {
    door.rotation.y = state.open ? 0 : Math.PI / 2;
    const [x, z, width, depth] = state.open
      ? [-1.03, 4.98, 0.16, 2.16]
      : [0, 4, 2.24, 0.16];
    door.position.set(x, 1.31, z);
    Object.assign(slab, { x, z, w: width, d: depth });
    fridge.rotation.y = state.fridge ? -1.42 : 0;
    hatch.rotation.x = state.mail ? 1.39 : 0;
    power.scaling.y = state.light ? 1 : 0.47;
    stream.setEnabled(state.tap);
    const held = state.bowl === "held" || state.bowl === "full";
    bowl.parent = held ? hero : null;
    if (held) bowl.position.set(0.26, 0.87, 0.44);
    else bowl.position.set(2, 0.131, 1.85);
    water.parent = bowl;
    water.position.set(0, 0.129, 0);
    water.setEnabled(state.bowl === "full" || state.bowl === "served");
  }
  function set(change: Partial<Household>, player: Point, dog: Point) {
    if (change.open !== undefined) {
      if (
        [player, dog].some(
          (v) =>
            (Math.abs(v.x) < 1.54 && Math.abs(v.z - 4) < 0.48) ||
            (Math.abs(v.x + 1.03) < 0.44 && v.z > 3.5 && v.z < 6.46),
        ) ||
        (player.z - 4) * (dog.z - 4) < 0
      )
        return false;
    }
    Object.assign(state, change);
    sync();
    return true;
  }
  sync();
  return { state, set };
}
