import { World } from "./World";
export function yard(w: World) {
  const { post, box, oval } = w;
  w.mark("Driveway", box("dad2bf", -7.24, 0.024, 6.49, 4, 0.045, 5.02));
  w.mark("Drain", box("54646d", -3.6, 0.04, 9.88, 1, 0.04, 0.41));
  for (let i = 0; i < 8; i++)
    box("24313b", -4 + i * 0.11, 0.066, 9.88, 0.051, 0.024, 0.32);
  const hydrant = w.group(3.68, 0, 9.72);
  post("d94431", 0, 0.52, 0, 0.38, 0.99, hydrant);
  oval("ee5530", 0, 1, 0, 0.49, 0.36, 0.5, hydrant);
  post("b1301a", 0, 0.69, 0, 0.24, 0.75, hydrant).rotation.z = 1.57;
  for (const y of [0.14, 0.9]) post("ea9939", 0, y, 0, 0.47, 0.09, hydrant);
  w.mark("Fire hydrant", hydrant, 0.67);
  w.block(3.68, 9.72, 0.45, 0.45, 1);
  const light = w.group(-4.1, 0, 8.15);
  post("234555", 0, 2.24, 0, 0.21, 4.48, light, 0.11);
  post("234555", 0, 0.35, 0, 0.43, 0.7, light, 0.31);
  post("ffdf8c", 0, 4.78, 0, 0.43, 0.67, light, 0.59);
  post("234555", 0, 5.23, 0, 0.9, 0.34, light, 0.08);
  w.mark("Streetlight", light, 1.62);
  w.block(-4.1, 8.15, 0.38, 0.38, 5);
  for (let i = 0; i < 32; i++) {
    const leaf = oval(
      ["e3a33a", "bc6837", "dc7940"][i % 3],
      -4.4 + i * 0.4,
      0.052,
      8.86 + Math.sin(i * 4) * 0.76,
      0.21,
      0.034,
      0.11,
    );
    leaf.rotation.y = i * 3.77;
    if (i === 8) w.mark("Fallen leaves", leaf);
  }
  for (const x of [-3.3, 2, 3.82, 7, 9, 11.5]) {
    oval("47814c", x, 0.29, 5.61, 1.58, 0.82, 1);
    w.block(x, 5.61, 1.44, 0.82, 0.68);
    for (let i = 0; i < 6; i++)
      oval(
        i % 2 ? "ffc561" : "ff8f80",
        x - 0.61 + i * 0.23,
        0.63 + 0.09 * Math.sin(i),
        5.87,
        0.22,
        0.21,
        0.19,
      );
  }
  for (let j = 0; j < 13; j++)
    for (const x of [-3.08, 3.08])
      box("548e9d", x, 0.32 + j * 0.22, 4.092, 3.79, 0.025, 0.033);
  for (const x of [-3.15, 3.15]) {
    box("f6ebca", x, 0.87, 4.31, 2.23, 0.32, 0.39);
    for (let i = 0; i < 10; i++)
      oval(
        i % 2 ? "cf584c" : "eda331",
        x - 0.92 + i * 0.207,
        1.1,
        4.35,
        0.23,
        0.28,
        0.22,
      );
  }
}
