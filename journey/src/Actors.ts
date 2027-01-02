import { World } from "./World";
export function human(
  w: World,
  x: number,
  z: number,
  shirt: string,
  hair: string,
  skin: string,
) {
  const { oval, box, post } = w,
    p = w.group(x, 0, z);
  const legs = [-1, 1].map((i) => {
    const leg = w.group(i * 0.135, 0.68, 0, p);
    post("30466a", 0, -0.29, 0, 0.2, 0.56, leg);
    oval("fff0cd", 0, -0.59, 0.045, 0.23, 0.18, 0.37, leg);
    oval(shirt, i * 0.33, 1.04, 0, 0.19, 0.37, 0.25, p);
    oval(skin, i * 0.34, 0.8, 0.03, 0.16, 0.32, 0.19, p);
    return leg;
  });
  post(shirt, 0, 0.92, 0, 0.61, 0.57, p, 0.48);
  post("fff5d9", 0, 1.2, 0, 0.3, 0.07, p);
  oval(skin, 0, 1.48, 0, 0.64, 0.66, 0.61, p);
  oval(hair, 0, 1.69, -0.04, 0.72, 0.4, 0.7, p);
  oval(hair, 0, 1.49, -0.18, 0.67, 0.57, 0.36, p);
  for (const i of [-1, 1]) {
    oval("382735", i * 0.12, 1.47, 0.283, 0.047, 0.08, 0.034, p);
    oval(skin, i * 0.316, 1.46, 0, 0.087, 0.13, 0.11, p);
    oval("eb9273", i * 0.18, 1.41, 0.24, 0.096, 0.04, 0.04, p);
  }
  box("8b4740", 0, 1.366, 0.278, 0.084, 0.018, 0.018, p);
  oval("517768", 0, 0.021, 0, 0.75, 0.012, 0.54, p);
  return { p, legs };
}
export function puppy(w: World) {
  const { oval, post } = w,
    p = w.group(-0.87, 0, 0.75);
  const fur = "cf7942",
    cream = "ffe8bd";
  oval(fur, 0, 0.36, 0, 0.42, 0.41, 0.78, p);
  oval(cream, 0, 0.37, 0.25, 0.38, 0.44, 0.35, p);
  post("168a88", 0, 0.52, 0.27, 0.38, 0.085, p);
  oval(fur, 0, 0.72, 0.33, 0.54, 0.52, 0.48, p);
  oval(cream, 0, 0.65, 0.52, 0.31, 0.22, 0.25, p);
  oval("352c33", 0, 0.69, 0.633, 0.122, 0.091, 0.07, p);
  const tail = oval(fur, 0, 0.51, -0.39, 0.113, 0.4, 0.12, p);
  tail.rotation.x = -0.63;
  for (const i of [-1, 1]) {
    oval("432934", i * 0.115, 0.78, 0.536, 0.055, 0.074, 0.05, p);
    oval("85412e", i * 0.25, 0.73, 0.29, 0.15, 0.36, 0.22, p).rotation.z =
      i * 0.29;
    for (const j of [-1, 1])
      oval(cream, i * 0.125, 0.16, j * 0.22, 0.14, 0.3, 0.16, p);
  }
  p.rotation.y = Math.PI;
  w.mark("Milo", p, 0.6);
  return { p, tail };
}
