import { World, distance, type Point } from "./World";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
export function human(
  w: World,
  x: number,
  z: number,
  shirt: string,
  hair: string,
  skin: string,
) {
  const { oval, post, box } = w,
    p = w.group(x, 0, z),
    torso = w.group(0, 0.81, 0, p);
  const denim = "284366",
    linen = "fff1d5",
    sole = "25394a",
    eye = "382332";
  const legs: { thigh: typeof p; shin: typeof p; i: number }[] = [],
    arms: { arm: typeof p; i: number }[] = [];
  for (const i of [-1, 1]) {
    const thigh = w.group(0.126 * i, 0.84, 0, p),
      shin = w.group(0, -0.38, 0, thigh);
    post(denim, 0, -0.19, 0, 0.196, 0.4, thigh, 0.235);
    post("36577e", 0, -0.17, 0, 0.17, 0.36, shin, 0.197);
    post("6d8bab", 0, -0.32, 0, 0.188, 0.067, shin);
    oval(sole, 0, -0.371, 0.062, 0.207, 0.165, 0.36, shin);
    oval(linen, 0, -0.419, 0.065, 0.222, 0.084, 0.37, shin);
    for (const dz of [0.084, 0.13])
      box(linen, 0, -0.306, dz, 0.137, 0.017, 0.023, shin);
    legs.push({ thigh, shin, i });
    const arm = w.group(0.31 * i, 0.47, 0, torso);
    oval(shirt, 0, -0.14, 0, 0.179, 0.368, 0.21, arm);
    post(linen, 0, -0.265, 0, 0.165, 0.052, arm);
    oval(skin, 0, -0.403, 0.018, 0.135, 0.315, 0.145, arm);
    oval(skin, 0, -0.556, 0.057, 0.142, 0.17, 0.155, arm);
    arms.push({ arm, i });
  }
  post(shirt, 0, 0.245, 0, 0.536, 0.56, torso, 0.594).scaling.z = 0.72;
  post("e8d8bd", 0, -0.02, 0, 0.55, 0.054, torso).scaling.z = 0.74;
  post(skin, 0, 0.565, 0, 0.219, 0.16, torso);
  post(linen, 0, 0.531, 0, 0.312, 0.052, torso);
  box(linen, 0.124, 0.347, 0.189, 0.128, 0.127, 0.035, torso);
  box(shirt, 0.124, 0.362, 0.21, 0.102, 0.069, 0.025, torso);
  const head = w.group(0, 0.823, 0, torso);
  oval(skin, 0, 0, 0, 0.553, 0.615, 0.536, head);
  oval(hair, 0, 0.162, -0.047, 0.628, 0.425, 0.597, head);
  oval(hair, 0, 0.009, -0.147, 0.581, 0.512, 0.36, head);
  for (let j = 0; j < 5; j++)
    oval(
      hair,
      (j - 2) * 0.103,
      0.227 + 0.058 * Math.cos(j),
      0.14,
      0.239,
      0.218,
      0.243,
      head,
    ).rotation.z = -0.5;
  const eyes: (typeof mouth)[] = [],
    mouth = oval("692e35", 0, -0.123, 0.246, 0.099, 0.055, 0.026, head);
  const lids: (typeof mouth)[] = [];
  for (const i of [-1, 1]) {
    oval(hair, i * 0.239, 0.105, 0.078, 0.09, 0.214, 0.16, head).rotation.z =
      i * 0.24;
    oval(skin, i * 0.274, -0.017, 0, 0.081, 0.14, 0.094, head);
    eyes.push(oval(linen, i * 0.102, 0.015, 0.243, 0.108, 0.124, 0.054, head));
    eyes.push(oval(eye, i * 0.102, 0.013, 0.264, 0.072, 0.096, 0.034, head));
    eyes.push(
      oval("ffffff", i * 0.102 - 0.01, 0.038, 0.282, 0.024, 0.027, 0.013, head),
    );
    lids.push(oval(hair, i * 0.102, 0.072, 0.253, 0.103, 0.013, 0.027, head));
    oval(hair, i * 0.106, 0.11, 0.23, 0.112, 0.026, 0.03, head).rotation.z =
      -i * 0.11;
    oval("e78468", i * 0.163, -0.068, 0.203, 0.085, 0.034, 0.033, head);
    oval(
      "8b3d38",
      i * 0.026,
      -0.115,
      0.243,
      0.061,
      0.015,
      0.022,
      head,
    ).rotation.z = i * 0.23;
  }
  oval(skin, 0, -0.048, 0.263, 0.077, 0.068, 0.063, head);
  oval("534944", 0, 0.052, 0, 0.594, 0.011, 0.417, p);
  let phase = 0;
  function animate(
    t: number,
    dt: number,
    moving: boolean,
    run: boolean,
    reach: boolean,
    sit: boolean,
    talking = false,
    sip = false,
  ) {
    const openness =
      1 - 0.94 * Math.pow(Math.max(0, Math.cos(t * 1.81 + x)), 130);
    for (const e of eyes) e.scaling.y = openness;
    for (const lid of lids) lid.position.y = 0.015 + 0.057 * openness;
    mouth.scaling.y = talking ? 0.75 + 0.46 * Math.sin(t * 20) : 0.13;
    head.rotation.x = sip
      ? -0.22
      : talking
        ? 0.078 * Math.sin(t * 6)
        : 0.024 * Math.sin(t * 3);
    torso.rotation.y = moving
      ? 0.093 * Math.cos(phase)
      : 0.02 * Math.sin(t * 2);
    phase += dt * (run ? 15 : 10);
    torso.position.y =
      (sit ? 0.58 : 0.81) +
      (moving ? Math.abs(Math.sin(phase)) * 0.043 : 0.01 * Math.sin(t * 3));
    torso.rotation.x = reach ? 0.2 : moving && run ? 0.16 : 0;
    head.rotation.y = 0.073 * Math.sin(t * 2);
    for (const { thigh, shin, i } of legs) {
      thigh.position.y = torso.position.y + 0.03;
      thigh.rotation.x = sit
        ? -1.42
        : moving
          ? Math.sin(phase) * i * (run ? 0.79 : 0.49)
          : 0;
      shin.rotation.x = sit
        ? 1.52
        : moving
          ? Math.max(0, Math.cos(phase) * i) * (run ? 0.84 : 0.42)
          : 0;
    }
    for (const { arm, i } of arms)
      arm.rotation.x =
        sip && i === 1
          ? -2.5
          : reach && i === 1
            ? -1.4
            : moving
              ? -Math.sin(phase) * i * (run ? 0.86 : 0.47)
              : 0.07 * Math.cos(t * 2);
  }
  return { p, animate };
}

export function puppy(w: World) {
  const { oval, post } = w,
    p = w.group(-0.87, 0, 0.75),
    body = w.group(0, 0.38, 0, p);
  const fur = "cf7737",
    cream = "ffedcb",
    brown = "88462c",
    ink = "302334";
  oval(fur, 0, 0, -0.045, 0.47, 0.424, 0.82, body);
  oval(cream, 0, -0.032, 0.203, 0.39, 0.404, 0.349, body);
  const neck = w.group(0, 0.076, 0.248, body);
  post("008888", 0, 0.052, 0, 0.375, 0.088, neck);
  oval("f7bf36", 0, 0, 0.204, 0.113, 0.117, 0.036, neck);
  oval(fur, 0, 0.258, 0.063, 0.559, 0.522, 0.489, neck);
  oval(cream, 0, 0.227, 0.293, 0.114, 0.297, 0.071, neck);
  oval(cream, 0, 0.167, 0.286, 0.326, 0.203, 0.267, neck);
  oval(ink, 0, 0.212, 0.409, 0.123, 0.08, 0.079, neck);
  oval("e78076", 0, 0.077, 0.362, 0.103, 0.121, 0.054, neck);
  const tail = w.group(0, 0.084, -0.368, body);
  oval(fur, 0, 0.157, 0, 0.129, 0.401, 0.128, tail);
  oval(cream, 0, 0.351, 0, 0.112, 0.146, 0.116, tail);
  oval("554b44", 0, 0.046, 0, 0.55, 0.015, 0.89, p);
  const ears: (typeof tail)[] = [];
  const legs: { leg: typeof p; i: number; j: number }[] = [];
  for (const i of [-1, 1]) {
    oval(ink, i * 0.122, 0.297, 0.281, 0.064, 0.084, 0.044, neck);
    oval("ffffff", i * 0.122, 0.311, 0.301, 0.022, 0.023, 0.011, neck);
    const ear = w.group(i * 0.23, 0.38, 0.018, neck);
    oval(brown, 0, -0.13, 0, 0.168, 0.377, 0.235, ear);
    ears.push(ear);
    oval(cream, i * 0.124, 0.364, 0.251, 0.089, 0.031, 0.037, neck);
    for (const j of [-1, 1])
      oval(
        brown,
        i * 0.075 + j * 0.017,
        0.18,
        0.403,
        0.015,
        0.016,
        0.019,
        neck,
      );
    for (const j of [-1, 1]) {
      const leg = w.group(i * 0.136, -0.056, j * 0.236, body);
      oval(fur, 0, -0.099, 0, 0.145, 0.284, 0.143, leg);
      oval(cream, 0, -0.249, 0.038, 0.149, 0.145, 0.206, leg);
      legs.push({ leg, j, i });
    }
  }
  p.rotation.y = Math.PI;
  w.mark("Milo", p, 0.6);
  let phase = 0,
    still = 0;
  function animate(
    dt: number,
    t: number,
    speed: number,
    drink: boolean,
    look = 0,
    called = false,
  ) {
    phase += dt * (speed > 4 ? 19 : 12);
    still = speed > 0.03 ? 0 : still + dt;
    const sniff = still > 1 && still < 2.6 && !called;
    const sit = still > 2.6 && !drink && !called;
    for (const [j, ear] of ears.entries())
      ear.rotation.z =
        (j ? 1 : -1) *
        ((called ? 0.97 : 0.38) + (speed ? 0.18 : 0.055) * Math.sin(phase));
    neck.rotation.y = drink || speed ? 0 : Math.sin(look) * 0.58;
    neck.rotation.z = called ? 0.26 : 0;
    body.rotation.x = sit ? -0.38 : drink ? 0.35 : 0;
    body.position.y = (sit ? 0.31 : 0.38) + Math.sin(t * 3) * 0.01;
    tail.rotation.x = -0.8;
    tail.rotation.z = Math.sin(t * 10) * 0.58;
    neck.rotation.x =
      sniff && !drink
        ? 0.83 + 0.07 * Math.sin(t * 17)
        : drink
          ? 0.89 + 0.13 * Math.sin(t * 7)
          : sit
            ? 0.34
            : 0.056 * Math.cos(t * 4);
    for (const { leg, i, j } of legs)
      leg.rotation.x = sit
        ? j < 0
          ? -1
          : 0.26
        : speed > 0.03
          ? i * j * Math.sin(phase) * 0.59
          : 0;
  }
  return { p, animate };
}
// Reuse the player's already traversed path, checking the swept segment for Milo's radius.
export class Trail {
  points: Vector3[] = [];
  follow(
    world: World,
    dog: Vector3,
    player: Vector3,
    dt: number,
    finish: boolean,
  ) {
    const q = this.points;
    if (!q.length || distance(player, q[q.length - 1]) > 0.095)
      q.push(player.clone());
    if (q.length > 300) q.splice(0, q.length - 300);
    while (q.length && distance(q[0], dog) < 0.05) q.shift();
    if (!q.length || (!finish && q.length < 10 && distance(player, dog) < 1.45))
      return;
    const aim = q[0],
      v = aim.subtract(dog);
    const speed = Math.min(finish ? 3 : 6.65, v.length() / dt);
    const move = v.normalize().scale(speed * dt);
    if (!world.blocked(dog.x + move.x, dog.z + move.z, 0.215)) {
      dog.addInPlace(move);
      return { speed, yaw: Math.atan2(move.x, move.z) };
    }
    // On reload the original trail can be missing. Take a visible waypoint only.
    const index = q.findIndex((a) => this.clear(world, dog, a));
    if (index > 0) q.splice(0, index);
  }
  clear(w: World, a: Point, b: Point) {
    const n = Math.ceil(distance(a, b) / 0.06);
    for (let j = 1; j <= n; j++)
      if (
        w.blocked(
          a.x + ((b.x - a.x) * j) / n,
          a.z + ((b.z - a.z) * j) / n,
          0.215,
        )
      )
        return false;
    return true;
  }
}
