import { World } from "./World";
export function home(w: World) {
  const { box, post, oval } = w;
  const cream = "fff1d6",
    wood = "ac623e",
    blue = "448396",
    mint = "7cbda9";
  function wall(x: number, z: number, a: number, b: number) {
    box(blue, x, 1.65, z, a, 3.3, b);
    box(cream, x, 0.15, z, a + 0.05, 0.3, b + 0.05);
    box(cream, x, 3.2, z, a + 0.08, 0.22, b + 0.08);
    w.block(x, z, a, b);
  }
  for (let k = 0; k < 18; k++)
    box(
      k % 2 ? "e5b37e" : "dfaa72",
      0,
      -0.042,
      -4.75 + k * 0.5,
      10,
      0.1,
      0.496,
    );
  wall(0, -5, 3.85, 0.18);
  for (const x of [-4.3, 4.3]) wall(x, -5, 1.4, 0.18);
  for (const i of [-1, 1]) {
    wall(i * 5, -0.5, 0.18, 9);
    wall(i * 3.08, 4, 3.84, 0.18);
    for (const z of [3.89, 4.11]) {
      const Window = box("bce4ea", i * 3.15, 1.77, z, 1.88, 1.51, 0.07);
      if (i === -1 && z < 4) w.mark("Window", Window);
      for (const dx of [-0.94, 0, 0.94])
        box(cream, i * 3.15 + dx, 1.77, z, 0.09, 1.65, 0.12);
      for (const dy of [-0.76, 0, 0.76])
        box(cream, i * 3.15, 1.77 + dy, z, 2, 0.095, 0.12);
    }
    box(cream, i * 1.15, 1.36, 4, 0.16, 2.72, 0.4);
    box("334c57", i * 1.44, 2.04, 3.81, 0.2, 0.39, 0.18);
    oval("ffce69", i * 1.44, 2.04, 3.72, 0.18, 0.28, 0.17);
    box("63465a", 0, 4.09, -0.49 + i * 2.51, 11, 0.24, 5.46).rotation.x =
      i * 0.31;
  }
  box(cream, 0, 3.01, 4, 2.48, 0.63, 0.33);
  const door = box("bd5932", -1.03, 1.31, 4.98, 0.16, 2.62, 2.16);
  w.mark("Front door", door);
  w.targets.get("Front door")!.set(0, 1.3, 4);
  w.block(-1.03, 4.98, 0.16, 2.16);
  for (const z of [3.35, 4.66]) box("b8543d", 0, 0.024, z, 1.65, 0.025, 0.66);
  // Woven rug and sofa
  oval("b9523d", -0.73, 0.021, -0.88, 4.48, 0.018, 3.3);
  oval("ed9260", -0.73, 0.032, -0.88, 4.19, 0.018, 3.04);
  const Carpet = oval("c8553f", -0.73, 0.043, -0.88, 3.96, 0.018, 2.83);
  if (true) w.mark("Carpet", Carpet);
  const Sofa = box("164c59", -4, 0.43, -0.6, 1.26, 0.61, 3.1);
  if (true) w.mark("Sofa", Sofa);
  box("226576", -4.56, 0.92, -0.6, 0.3, 0.91, 3.25);
  for (const i of [-1, 1]) {
    oval("489498", -3.96, 0.72, -0.6 + i * 0.74, 1.27, 0.29, 1.67);
    const Cushion = oval(
      "f0b748",
      -4.22,
      1.07,
      -0.6 + i * 0.88,
      0.51,
      0.76,
      0.77,
    );
    if (i === 1) w.mark("Cushion", Cushion);
  }
  w.block(-4, -0.6, 1.35, 3.2, 1.4);
  post("b86a47", -3.82, 0.32, 2.46, 0.63, 0.61);
  for (let i = 0; i < 7; i++)
    oval(
      i % 2 ? "397451" : "88b950",
      -3.82 + 0.24 * Math.sin(i),
      1.08,
      2.46 + 0.22 * Math.cos(i),
      0.36,
      1.17,
      0.34,
    ).rotation.z = -0.63 * Math.sin(i);
  w.block(-3.82, 2.46, 0.67, 0.67, 1.6);
  w.mark("Plant", w.scene.meshes.at(-1)!);
  // Kitchen cabinetry
  for (let i = 0; i < 5; i++) {
    const z = -2.45 + i * 1.14;
    box(mint, 4.37, 0.5, z, 1.02, 1, 1.1);
    box(cream, 3.84, 0.77, z, 0.08, 0.08, 0.43);
    box(cream, 4.34, 1.03, z, 1.22, 0.11, 1.14);
    box(wood, 4.65, 2.24, z, 0.51, 0.91, 1.1);
    const Cabinet = box("e6a567", 4.37, 2.24, z, 0.07, 0.79, 0.98);
    if (i === 1) w.mark("Cabinet", Cabinet);
  }
  w.block(4.35, -0.17, 1.28, 5.73, 1.12);
  const fridge = box("9ddfd6", 3.2, 1.14, 3.26, 1.22, 2.28, 1.13);
  w.mark("Fridge", fridge);
  w.block(3.2, 3.26, 1.22, 1.13, 2.28);
  box(cream, 2.84, 1.57, 2.68, 0.08, 0.53, 0.08);
  box("387d80", 3.2, 1.03, 2.68, 1.2, 0.044, 0.04);
  w.mark("Stool", post("cf7d39", 2.41, 0.67, -1.8, 0.75, 0.13));
  post("52384a", 2.41, 0.33, -1.8, 0.16, 0.67);
  post("52384a", 2.41, 0.05, -1.8, 0.54, 0.07);
  w.block(2.41, -1.8, 0.72, 0.72, 0.74);
  w.mark("Mug", post("ee785d", 3.99, 1.24, 1.6, 0.25, 0.31));
  const bowl = post("2478c9", 2, 0.131, 1.85, 0.65, 0.25, undefined, 0.82);
  const water = post("a2e4f5", 2, 0.26, 1.85, 0.69, 0.014);
  w.mark("Bowl", bowl);
  water.name = "water";
  water.metadata = bowl.metadata;
}
