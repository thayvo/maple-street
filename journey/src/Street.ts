import { World } from "./World";
import { human } from "./Actors";
import { DynamicTexture } from "@babylonjs/core/Materials/Textures/dynamicTexture";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { CreatePlane } from "@babylonjs/core/Meshes/Builders/planeBuilder";
import { Color3 } from "@babylonjs/core/Maths/math.color";
export function street(w: World) {
  const { box, post, oval } = w,
    white = "fff2cd",
    wood = "975034";
  function sign(label: string, x: number, y: number, z: number, width: number) {
    const face = CreatePlane("sign", { width, height: width / 5 }, w.scene);
    face.position.set(x, y, z);
    const tex = new DynamicTexture(
      label,
      { width: 512, height: 104 },
      w.scene,
      false,
    );
    tex.drawText(label, null, 73, "bold 58px sans-serif", "#fff6dc", "#165254");
    const material = new StandardMaterial(label, w.scene);
    material.diffuseTexture = tex;
    material.emissiveColor = new Color3(0.24, 0.24, 0.24);
    face.material = material;
    return face;
  }
  w.mark("Lawn", box("93bf61", 4, -0.12, 4, 120, 0.2, 100));
  w.targets.get("Lawn")!.set(1.56, 0, 5.36);
  box("56616e", 3, -0.065, 13, 90, 0.13, 6);
  for (let x = -33; x < 39; x += 3) {
    box("ffce69", x, 0.01, 13, 1.62, 0.016, 0.104);
    for (const z of [8.86, 17.14]) {
      const tile = box("dfd6be", x, 0.002, z, 2.97, 0.035, 2.28);
      if (x === 0 && z < 10) w.mark("Sidewalk", tile);
    }
  }
  for (let z = 10.5; z < 16; z += 0.82)
    box(white, 12, 0.02, z, 2.3, 0.024, 0.42);
  box("e9d9be", 0, 0.002, 6, 2, 0.025, 4);
  for (const x of [-10, 22]) w.block(x, 4, 0.2, 42);
  for (const z of [-13, 19]) w.block(6, z, 34, 0.2);
  for (const x of [-3, 3, 5, 7, 9, 11]) {
    for (const y of [0.36, 0.79]) {
      const rail = box(white, x, y, 6.6, 2, 0.11, 0.1);
      if (x === 3 && y > 0.5) w.mark("Fence", rail);
    }
    for (const dx of [-0.8, -0.3, 0.2, 0.7])
      post(white, x + dx, 0.53, 6.6, 0.16, 1.07);
    w.block(x, 6.6, 2, 0.15, 1.08);
  }
  const rock = w.group(-1.53, 0, 7.32);
  oval("797a76", 0, 0.34, 0, 1.62, 0.91, 1.13, rock);
  for (let i = 0; i < 7; i++)
    oval(
      i % 2 ? "568330" : "78a836",
      Math.sin(i) * 0.36,
      0.693,
      Math.cos(i) * 0.27,
      0.68,
      0.33,
      0.58,
      rock,
    );
  w.mark("Moss", rock, 0.8);
  w.block(-1.53, 7.32, 1.43, 0.97, 0.91);
  const mail = w.group(1.75, 0, 7.33);
  post(wood, 0, 0.58, 0, 0.14, 1.16, mail);
  box("19547b", 0, 1.22, 0, 0.52, 0.36, 0.72, mail);
  oval("296897", 0, 1.39, 0, 0.52, 0.31, 0.72, mail);
  box("e84a39", -0.29, 1.56, 0, 0.064, 0.38, 0.08, mail);
  box("ed5339", -0.29, 1.71, 0.087, 0.073, 0.13, 0.2, mail);
  w.mark("Mailbox", mail, 1.3);
  w.block(1.75, 7.33, 0.49, 0.72, 1.2);
  for (const [x, z] of [
    [-4.68, 5.47],
    [-8, -7],
    [14, 4],
    [18, 5],
    [19, 10],
    [-4, 18],
    [4, 18],
    [15, 18],
    [21, 17],
    [-9, 17],
    [11, 3],
  ]) {
    post(wood, x, 1.51, z, 0.51, 3, undefined, 0.31);
    w.block(x, z, 0.48, 0.48);
    oval("77a651", x, 0.014, z, 3.7, 0.015, 2.23);
    for (let i = 0; i < 5; i++)
      oval(
        ["488659", "619e4e", "9abd4b", "75ad50", "afcd58"][i],
        x + Math.sin(i * 2),
        3.28 + i * 0.33,
        z + Math.cos(i * 2),
        3.37,
        2.94,
        2.83,
      );
  }
  for (const [x, z, c] of [
    [-8, 23, "df9075"],
    [1, 23, "efbc65"],
    [10, 23, "74abb5"],
    [19, 23, "e28d65"],
    [9.35, 1, "e6a25b"],
  ] as const) {
    const facade = box(c, x, 2, z, 7.9, 4, 6);
    w.block(x, z, 7.9, 6, 4);
    box("6c4551", x, 4.07, z, 8.34, 0.27, 6.36);
    for (const dx of [-2.6, -1.12, 1.12, 2.6]) {
      box(white, x + dx, 1.48, z - 3.06, 1.39, 2.42, 0.15);
      box("367085", x + dx, 1.48, z - 3.15, 1.19, 2.22, 0.08);
      box(white, x + dx, 1.85, z - 3.21, 1.25, 0.088, 0.08);
    }
    if (z === 1) {
      w.mark("Coffee shop", facade);
      w.targets.get("Coffee shop")!.set(8, 2, 4.25);
      for (let i = 0; i < 15; i++)
        box(
          i % 2 ? white : "cc5444",
          x - 3.5 + i * 0.5,
          2.68,
          4.56,
          0.5,
          0.18,
          1.46,
        ).rotation.x = 0.24;
      for (const dx of [-2.5, 0, 2.5])
        box("244952", x + dx, 1.33, 4.06, 1.89, 2.42, 0.11);
      sign("MAPLE CAFÉ", 8, 3.44, 4.14, 4.05).rotation.y = Math.PI;
    }
  }
  for (const [x, z, pickup] of [
    [-7.17, 0.64, true],
    [6, 15, false],
  ] as const) {
    const car = w.group(x, 0, z),
      c = pickup ? "ba5033" : "26839a";
    box(c, 0, 0.71, 0, 4.4, 0.76, 1.79, car);
    box(
      "233e53",
      pickup ? 0.58 : 0,
      1.4,
      0,
      pickup ? 1.44 : 2.43,
      0.74,
      1.59,
      car,
    );
    box(c, pickup ? 0.58 : 0, 1.8, 0, pickup ? 1.64 : 2.58, 0.13, 1.72, car);
    box(c, 0, 1.4, 0, 0.12, 0.82, 1.64, car);
    if (pickup) box("603c38", -1.14, 1.1, 0, 1.86, 0.05, 1.48, car);
    for (const i of [-1, 1]) {
      box(white, 2.21, 0.82, i * 0.57, 0.067, 0.25, 0.42, car);
      for (const j of [-1, 1]) {
        post("283348", i * 1.37, 0.46, j * 0.85, 0.88, 0.26, car).rotation.x =
          Math.PI / 2;
        post("b9c3bb", i * 1.37, 0.46, j * 0.99, 0.44, 0.048, car).rotation.x =
          Math.PI / 2;
      }
    }
    w.mark(pickup ? "Pickup truck" : "Car", car, 1);
    if (pickup) {
      car.rotation.y = -Math.PI / 2;
      w.block(x, z, 1.99, 4.48, 1.78);
    } else w.block(x, z, 4.48, 1.99, 1.78);
  }
  post("344b50", 11, 1.45, 7.27, 0.105, 2.9);
  sign("MAPLE ST", 11, 2.68, 7.27, 2.45);
  w.block(11, 7.27, 0.12, 0.12);
  const seat = box(wood, 16, 0.59, 6.95, 2.7, 0.18, 0.67);
  box(wood, 16, 1, 6.67, 2.7, 0.56, 0.15);
  for (const x of [15, 17]) box("243849", x, 0.27, 6.95, 0.16, 0.54, 0.52);
  w.mark("Bench", seat);
  w.block(16, 6.95, 2.7, 0.67, 1.2);
  const mia = human(w, 7, 7.72, "cb5140", "632f29", "eeb080");
  oval("764132", 0, 1.91, -0.05, 0.36, 0.37, 0.36, mia.p);
  const sam = human(w, 15, 7.86, "1d8274", "382637", "ac6345");
  for (const [name, actor] of [
    ["Mia", mia],
    ["Sam", sam],
  ] as const) {
    actor.p.rotation.y = -0.93;
    w.mark(name, actor.p, 1.56);
    w.block(actor.p.position.x, actor.p.position.z, 0.41, 0.41, 1.15);
  }
  return { mia, sam };
}
