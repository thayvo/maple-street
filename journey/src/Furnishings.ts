import { World } from "./World";
import { CreateTorus } from "@babylonjs/core/Meshes/Builders/torusBuilder";
const cream = "fff0d6",
  navy = "223545",
  oak = "af6840",
  gold = "f0a43a",
  teal = "268c88",
  red = "cf5540",
  steel = "91a9ae";
export function furnish(w: World) {
  const { box, oval, post } = w;
  const mark = w.mark.bind(w);
  // Keep the central lane open between the rug and doorway.
  mark("Coffee table", oval(oak, -2.04, 0.49, -0.75, 1.21, 0.15, 2.12));
  for (const i of [-1, 1])
    post(navy, -2.04, 0.24, -0.75 + i * 0.59, 0.13, 0.47);
  w.block(-2.04, -0.75, 1.13, 1.91, 0.57);
  mark("Remote control", box(navy, -1.83, 0.59, -0.7, 0.15, 0.067, 0.4));
  for (let j = 0; j < 4; j++)
    box(j ? cream : red, -1.83, 0.626, -0.82 + j * 0.07, 0.084, 0.012, 0.03);
  box(teal, -2, 0.58, -1.21, 0.47, 0.053, 0.32);
  box(cream, -1.99, 0.62, -1.21, 0.43, 0.03, 0.3);
  mark("Television", box(navy, 0, 1.59, -4.79, 2.98, 1.62, 0.15));
  box("33566d", 0, 1.59, -4.7, 2.79, 1.45, 0.06);
  oval(gold, -0.67, 1.82, -4.65, 0.56, 0.56, 0.04);
  for (let i = 0; i < 5; i++)
    oval(
      i % 2 ? "378581" : "5ea39b",
      -1 + i * 0.48,
      1.16,
      -4.62 + i * 0.01,
      0.86,
      0.55 + i * 0.084,
      0.04,
    );
  box(oak, 0, 0.42, -4.53, 3.06, 0.63, 0.59);
  for (const x of [-1, 0, 1]) box("e5a26a", x, 0.42, -4.22, 0.93, 0.51, 0.045);
  w.block(0, -4.54, 3.08, 0.65, 0.8);
  mark("Bookshelf", box(oak, -4.47, 1.35, -3.54, 0.68, 2.7, 1.84));
  w.block(-4.47, -3.54, 0.68, 1.84, 2.7);
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 9; i++) {
      const h = 0.32 + ((j * 7 + i) % 4) * 0.072;
      box(
        [teal, cream, red, navy, gold][(i + j) % 5],
        -4.08,
        0.14 + j * 0.63 + h / 2,
        -4.26 + i * 0.177,
        0.32,
        h,
        0.145,
      );
    }
  for (const i of [-1, 1]) {
    box(oak, i * 3.15, 2.74, 3.76, 2.55, 0.071, 0.08);
    for (let j = 0; j < 5; j++) {
      const cloth = post(
        j % 2 ? "efad6a" : "ffcb89",
        i * (4.22 - j * 0.092),
        1.71,
        3.72,
        0.17,
        1.98,
        undefined,
        0.12,
      );
      if (i < 0 && j === 4) mark("Curtain", cloth);
    }
  }
  mark("Power outlet", box(cream, -1.8, 0.5, 3.86, 0.18, 0.24, 0.06));
  for (const x of [-1.84, -1.76]) box(navy, x, 0.51, 3.82, 0.023, 0.064, 0.03);
  post(navy, 0, 3.27, -0.6, 0.076, 0.68);
  mark("Ceiling fan", post(oak, 0, 2.96, -0.6, 0.47, 0.24));
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    oval(
      oak,
      0.85 * Math.sin(a),
      3,
      -0.6 + 0.85 * Math.cos(a),
      0.34,
      0.06,
      1.44,
    ).rotation.y = a;
  }
  mark("Light", oval("ffe6a4", 0, 2.77, -0.6, 0.45, 0.28, 0.45));
  // Counter appliances and porcelain
  mark("Microwave", box(steel, 4.34, 1.44, -2.39, 0.83, 0.68, 1));
  box(navy, 3.91, 1.44, -2.31, 0.04, 0.48, 0.67);
  post(gold, 3.88, 1.42, -2.76, 0.11, 0.08).rotation.z = 1.57;
  mark("Oven", box(navy, 3.82, 0.53, -1.34, 0.12, 0.86, 1));
  box("53646a", 3.74, 0.44, -1.34, 0.05, 0.48, 0.83);
  for (let j = 0; j < 4; j++)
    post(steel, 3.74, 0.85, -1.67 + j * 0.22, 0.103, 0.09).rotation.z = 1.57;
  box(navy, 4.23, 1.1, -1.34, 0.91, 0.04, 0.98);
  mark("Frying pan", post("414959", 4.25, 1.17, -1.34, 0.55, 0.12));
  box(oak, 3.87, 1.19, -1.34, 0.45, 0.085, 0.085);
  mark("Cutting board", box(oak, 4.14, 1.12, -0.46, 0.69, 0.055, 0.44));
  mark("Bread", oval("db883f", 4.12, 1.26, -0.48, 0.55, 0.26, 0.29));
  mark("Dishwasher", box(steel, 3.8, 0.55, 0.9, 0.11, 0.89, 0.89));
  box(navy, 3.73, 0.85, 0.9, 0.04, 0.07, 0.71);
  mark("Sink", box(steel, 4.15, 1.1, 0.65, 0.79, 0.05, 0.92));
  box("577786", 4.15, 1.134, 0.65, 0.65, 0.04, 0.78);
  mark("Faucet", post(steel, 4.56, 1.38, 0.65, 0.082, 0.62));
  box(steel, 4.36, 1.67, 0.65, 0.45, 0.09, 0.09);
  post(steel, 4.15, 1.6, 0.65, 0.09, 0.15);
  const flow = post("68d5e6", 4.15, 1.35, 0.65, 0.048, 0.37);
  flow.name = "stream";
  flow.setEnabled(false);
  flow.metadata = { dynamic: true };
  mark("Rice cooker", post(cream, 4.37, 1.33, 2.21, 0.59, 0.46));
  oval(navy, 4.37, 1.58, 2.21, 0.6, 0.15, 0.6);
  mark("Trash can", post("586a78", 4.25, 0.42, -3.72, 0.63, 0.84));
  post(steel, 4.25, 0.86, -3.72, 0.68, 0.09);
  w.block(4.25, -3.72, 0.64, 0.64, 0.91);
}
export function annex(w: World) {
  const { box, oval, post } = w,
    mark = w.mark.bind(w);
  function wall(x: number, z: number, a: number, b: number, c = "98bdb4") {
    box(c, x, 1.61, z, a, 3.22, b);
    box(cream, x, 0.15, z, a + 0.055, 0.27, b + 0.055);
    w.block(x, z, a, b);
  }
  box("d5a573", 0, -0.04, -8, 10, 0.1, 6);
  box("d6e7e3", 2.5, 0.024, -8, 4.9, 0.03, 6);
  box(cream, 0, 3.28, -8, 10, 0.14, 6);
  for (const x of [-5, 0, 5]) wall(x, -8, 0.18, 6);
  wall(0, -11, 10, 0.18);
  mark("Bed", box(oak, -3.22, 0.35, -9.22, 2.54, 0.55, 3.07));
  box(cream, -3.22, 0.71, -9.22, 2.53, 0.25, 3.09);
  mark("Blanket", box("6287ab", -3.22, 0.86, -8.79, 2.59, 0.19, 2.2));
  for (const z of [-8, -8.16, -9.55])
    box("9acdd2", -3.22, 0.965, z, 2.57, 0.021, 0.063);
  mark("Pillow", oval(cream, -3.22, 0.96, -10.24, 1.89, 0.35, 0.72));
  w.block(-3.22, -9.22, 2.59, 3.11, 1);
  mark("Bedside table", box(oak, -1.24, 0.42, -10.35, 0.91, 0.84, 0.8));
  mark("Alarm clock", oval(red, -1.24, 1.07, -10.35, 0.43, 0.46, 0.24));
  oval(cream, -1.24, 1.07, -10.22, 0.34, 0.34, 0.044);
  box(navy, -1.24, 1.13, -10.19, 0.025, 0.14, 0.02);
  w.block(-1.24, -10.35, 0.91, 0.8, 0.86);
  mark("Wardrobe", box(teal, -4.45, 1.28, -6.39, 0.78, 2.56, 1.95));
  w.block(-4.45, -6.39, 0.78, 1.95, 2.56);
  for (const i of [-1, 1])
    box(gold, -4, 1.26, -6.39 + i * 0.12, 0.09, 0.42, 0.056);
  mark("Desk", box(oak, -0.65, 0.88, -6.41, 0.92, 0.1, 1.95));
  for (const z of [-7.18, -5.66]) box(navy, -0.65, 0.44, z, 0.78, 0.88, 0.085);
  w.block(-0.65, -6.41, 0.92, 1.95, 1);
  mark("Laptop", box(navy, -0.64, 0.96, -6.41, 0.53, 0.06, 0.77));
  box("5088ab", -0.38, 1.2, -6.41, 0.052, 0.5, 0.77).rotation.z = -0.15;
  mark("Bathtub", box(cream, 1.84, 0.4, -10.07, 2.88, 0.8, 1.27));
  oval("87c9d2", 1.84, 0.79, -10.07, 2.57, 0.11, 1.05);
  w.block(1.84, -10.07, 2.88, 1.27, 0.82);
  mark("Shower", post(steel, 1, 1.61, -10.71, 0.07, 1.92));
  box(steel, 1, 2.55, -10.45, 0.08, 0.08, 0.53);
  post(steel, 1, 2.47, -10.17, 0.36, 0.12);
  mark("Toilet", oval(cream, 4.12, 0.39, -9.81, 1, 0.77, 1.4));
  box(cream, 4.14, 0.81, -10.44, 0.96, 1.1, 0.43);
  oval(steel, 4.12, 0.76, -9.67, 0.64, 0.06, 0.81);
  w.block(4.12, -10, 1, 1.75, 1.34);
  mark("Mirror", box("9cd3dd", 4.82, 1.92, -6.62, 0.11, 1.34, 1.56));
  box(cream, 4.38, 0.61, -6.62, 0.91, 1.2, 1.76);
  w.block(4.38, -6.62, 0.91, 1.76, 1.21);
  mark("Toothbrush", post(teal, 4.08, 1.39, -6.51, 0.044, 0.41));
  box(cream, 4.049, 1.55, -6.51, 0.07, 0.091, 0.053);
  mark(
    "Toothpaste",
    post(cream, 4.08, 1.35, -6.76, 0.092, 0.32, undefined, 0.061),
  );
  mark("Towel", box("d48269", 0.18, 1.58, -7.32, 0.13, 1.27, 0.81));
  // Open garage
  box("9aabae", -7.32, 0.01, 0.12, 4.55, 0.05, 7.89);
  wall(-9.55, 0, 0.15, 8);
  wall(-7.3, -3.91, 4.53, 0.15);
  box(navy, -7.35, 3.23, 0, 4.8, 0.23, 8.33);
  mark("Toolbox", box(red, -8.34, 0.36, -3.36, 1.44, 0.68, 0.72));
  box(steel, -8.34, 0.52, -2.98, 1.41, 0.066, 0.04);
  w.block(-8.34, -3.36, 1.44, 0.72, 0.75);
  for (const i of [-1, 1]) {
    const rail = post(gold, -6.44 + i * 0.33, 1.42, -3.64, 0.074, 2.84);
    if (i === 1) mark("Ladder", rail);
  }
  for (let i = 0; i < 9; i++)
    box(oak, -6.44, 0.31 + 0.29 * i, -3.64, 0.66, 0.065, 0.081);
  function wheel(x: number, z: number) {
    const ring = CreateTorus(
      "tyre",
      { diameter: 0.68, thickness: 0.098, tessellation: 24 },
      w.scene,
    );
    ring.rotation.z = Math.PI / 2;
    return w.paint(ring, navy, x, 0.42, z);
  }
  mark("Spare tire", wheel(-5.37, -2.58));
  mark("Bicycle", wheel(-9.07, -1.31));
  wheel(-9.07, -0.04);
  box(red, -9.07, 0.58, -0.68, 0.09, 0.09, 1.4).rotation.x = -0.2;
  for (const z of [-1.26, -0.1]) post(red, -9.07, 0.85, z, 0.062, 0.92);
  box(navy, -9.07, 1.29, -0.1, 0.55, 0.055, 0.07);
  box(navy, -9.07, 1.23, -1.26, 0.23, 0.09, 0.29);
  w.block(-9.07, -0.66, 0.48, 2, 1.35);
  mark("Garden rake", post(oak, -5.33, 1, 2.43, 0.078, 1.95));
  for (let j = 0; j < 6; j++)
    post(steel, -5.33, 0.14, 2.21 + j * 0.093, 0.046, 0.27);
  box(steel, -5.33, 0.27, 2.43, 0.06, 0.08, 0.55);
}
