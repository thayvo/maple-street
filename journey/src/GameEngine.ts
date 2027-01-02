import { monitor } from "./Performance";
import { household, initialHouse, type Household } from "./Household";
import { Engine } from "@babylonjs/core/Engines/engine";
import { Scene } from "@babylonjs/core/scene";
import { Color4, Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { DirectionalLight } from "@babylonjs/core/Lights/directionalLight";
import { CreateLines } from "@babylonjs/core/Meshes/Builders/linesBuilder";
import { World, distance, type Target } from "./World";
import { human, puppy, Trail } from "./Actors";
import { street } from "./Street";
import { furnish, annex } from "./Furnishings";
import { yard } from "./Yard";
import { home } from "./Home";
import {
  CharacterController,
  CameraController,
  InteractionSystem,
} from "./Controllers";
import ids from "../ids.json";
import { spawn, inside as inHouse, type Pose } from "./SaveSystem";
export interface Bridge {
  pose?: Pose;
  checkpoint: (pose: Pose) => void;
  stage: number;
  paused: boolean;
  report: (v: string) => void;
  interact: (name: Target) => void;
  returnHome: () => void;
  outside: () => void;
  status: (
    near: Target | undefined,
    inside: boolean,
    meters: number,
    angle: number,
  ) => void;
}
export function start(canvas: HTMLCanvasElement, events: Bridge) {
  const started = performance.now();
  const engine = new Engine(canvas, false, { stencil: false });
  if (engine.webGLVersion < 2) {
    engine.dispose();
    throw Error("Cần hỗ trợ WebGL2");
  }
  const scene = new Scene(engine);
  scene.clearColor = new Color4(0.52, 0.8, 0.96, 1);
  scene.fogMode = Scene.FOGMODE_LINEAR;
  scene.fogStart = 14;
  scene.fogEnd = 44;
  scene.fogColor = new Color3(0.67, 0.87, 0.94);
  const sky = new HemisphericLight("sky", new Vector3(0, 1, 0), scene);
  sky.intensity = 0.92;
  sky.groundColor = new Color3(0.49, 0.42, 0.38);
  const sun = new DirectionalLight("sun", new Vector3(-0.45, -1, 0.65), scene);
  sun.intensity = 0.66;
  sun.diffuse = new Color3(1, 0.94, 0.8);
  const world = new World(scene);
  home(world);
  const actors = street(world);
  furnish(world);
  annex(world);
  yard(world);
  world.batchScenery();
  const hero = human(world, 0, -1, "ffb432", "452835", "efa776"),
    dog = puppy(world);
  const player = new CharacterController(world),
    cam = new CameraController(world),
    interaction = new InteractionSystem(world);
  const p = player.position,
    dp = dog.p.position;
  const fallback = spawn(events.stage);
  const saved = events.pose ?? fallback;
  const house = household(world, hero.p, saved.house);
  const clearPoint = (a: { x: number; z: number }) => !world.blocked(a.x, a.z);
  const pos =
    [saved.player, saved.safeSpawn, fallback.player].find(
      (a) => clearPoint(a) && (events.stage !== 4 || !inHouse(a)),
    ) ?? fallback.player;
  p.set(pos.x, 0, pos.z);
  const pet =
    pos === saved.player && clearPoint(saved.milo)
      ? saved.milo
      : ([
          [-0.8, 0],
          [0.8, 0],
          [0, 0.8],
          [0, -0.8],
        ]
          .map(([x, z]) => ({ x: p.x + x, z: p.z + z }))
          .find((a) => clearPoint(a) && inHouse(a) === inHouse(p)) ?? pos);
  dp.set(pet.x, 0, pet.z);
  hero.p.rotation.y = saved.rotation;
  Object.assign(cam, saved.camera);
  let safeSpawn = pos;
  const coords = (v: Vector3) => ({ x: v.x, z: v.z });
  const trail = new Trail();
  trail.points = (saved.trail ?? []).map((a) => new Vector3(a.x, 0, a.z));
  let calledUntil = 0,
    sipUntil = 0,
    talking = "",
    reachUntil = 0,
    seated = false;
  function snapshot(): Pose {
    if (!world.blocked(p.x, p.z, 0.39) && Math.abs(p.z - 4) > 0.6)
      safeSpawn = coords(p);
    return {
      house: { ...house.state },
      player: coords(p),
      rotation: hero.p.rotation.y,
      milo: coords(dp),
      trail: trail.points.map(coords),
      location: inHouse(p) ? "home" : "street",
      safeSpawn,
      camera: {
        pitch: cam.pitch,
        yaw: cam.yaw,
        first: cam.first,
        zoom: cam.zoom,
      },
    };
  }
  let last = JSON.stringify(snapshot()),
    lastWrite = 0;
  function checkpoint() {
    const pose = snapshot(),
      data = JSON.stringify(pose);
    if (data !== last) {
      events.checkpoint(pose);
      last = data;
    }
    lastWrite = performance.now();
  }
  const rope = CreateLines(
    "leash",
    { points: Array.from({ length: 11 }, () => p.clone()), updatable: true },
    scene,
  );
  rope.color = new Color3(0.18, 0.13, 0.1);
  rope.isPickable = false;

  let near: Target | undefined,
    time = 0,
    lastStatus = "",
    wasOutside = !inHouse(p);
  function step(dt: number) {
    time += dt;
    if (player.keys.size) seated = false;
    const heading = player.move(dt, cam.yaw);
    sky.intensity = house.state.light ? 0.84 : 0.45;
    sun.intensity = house.state.light ? 0.54 : 0.32;
    if (heading !== null) hero.p.rotation.y = heading;
    hero.p.position.copyFrom(p);
    if (seated) {
      hero.p.position.set(2.41, 0.14, -1.8);
      hero.p.rotation.y = Math.PI;
    }
    hero.animate(
      time,
      dt,
      heading !== null,
      player.keys.has("shift"),
      time < reachUntil,
      seated,
      false,
      time < sipUntil,
    );
    if (p.z > 4.36) {
      wasOutside = true;
      if (events.stage === 1) events.outside();
    }
    if (wasOutside && p.z < 3.64 && Math.abs(p.x) < 1.17) {
      wasOutside = false;
      if (events.stage === 4) events.returnHome();
    }
    const bowl = world.targets.get("Bowl")!;
    const finish = events.stage === 6;
    const stop = new Vector3(bowl.x - 0.63, 0, bowl.z);
    const aim = finish ? stop : p;
    const motion =
      events.stage > 0 ? trail.follow(world, dp, aim, dt, finish) : undefined;
    const drink = finish && distance(dp, stop) < 0.13;
    if (drink) dog.p.rotation.y = Math.PI / 2;
    else if (motion) dog.p.rotation.y = motion.yaw;
    const bearing = Math.atan2(p.x - dp.x, p.z - dp.z);
    if (!motion && !drink && time < calledUntil) dog.p.rotation.y = bearing;
    dog.animate(
      dt,
      time,
      motion?.speed ?? 0,
      drink,
      bearing - dog.p.rotation.y,
      time < calledUntil,
    );
    actors.mia.animate(time, dt, false, false, false, false, talking === "Mia");
    actors.sam.animate(time, dt, false, false, false, false, talking === "Sam");
    world.targets.get("Milo")!.set(dp.x, 0.61, dp.z);
  }
  const perf = monitor(scene, started, events.report);
  perf.quality(innerWidth < 800 ? "Low" : "High");
  let hovered: Target | undefined,
    point: { x: number; y: number } | undefined,
    lastPick = 0;
  for (const m of hero.p.getChildMeshes()) m.isPickable = false;
  function draw() {
    if (events.paused) {
      player.keys.clear();
      if (talking) {
        const actor = talking === "Mia" ? actors.mia : actors.sam;
        actor.animate(
          performance.now() / 1000,
          0.016,
          false,
          false,
          false,
          false,
          true,
        );
        scene.render();
      }
      perf.resume();
      return;
    }
    talking = "";
    {
      let dt = Math.min(0.12, engine.getDeltaTime() / 1000);
      while (dt > 0) {
        const tick = Math.min(dt, 1 / 60);
        step(tick);
        dt -= tick;
      }
    }
    hero.p.setEnabled(cam.follow(p));
    rope.setEnabled(events.stage > 0 && events.stage < 6);
    if (rope.isEnabled())
      CreateLines(
        "leash",
        {
          points: Array.from({ length: 11 }, (_, i) => {
            const t = i / 10,
              a = Vector3.Lerp(p, dp, t);
            a.x += 0.28 * Math.cos(hero.p.rotation.y) * (1 - t);
            a.y = 0.83 - 0.32 * t - 0.27 * Math.sin(Math.PI * t);
            return a;
          }),
          instance: rope,
        },
        scene,
      );
    const goal =
      events.stage === 5 && house.state.bowl === "held"
        ? "Sink"
        : (ids.miloSteps[events.stage] as Target | undefined);
    near = interaction.near(p, goal ?? "");
    if (performance.now() - lastPick > 125) {
      const cursor = point ?? {
        x: canvas.clientWidth / 2,
        y: canvas.clientHeight / 2,
      };
      hovered = interaction.pick(cursor.x, cursor.y, p);
      lastPick = performance.now();
    }
    if (
      hovered &&
      near !== goal &&
      world.canReach(p, world.targets.get(hovered)!)
    )
      near = hovered;
    interaction.highlight(near);
    const inside = inHouse(p);
    const waypoint =
      goal &&
      ((inside && events.stage >= 1 && events.stage <= 4) ||
        (!inside && events.stage === 5))
        ? "Front door"
        : goal;
    const dest = waypoint ? world.targets.get(waypoint) : undefined;
    const angle = dest
      ? Math.round(
          ((Math.atan2(dest.x - p.x, dest.z - p.z) - cam.yaw) * 180) / Math.PI,
        )
      : 0;
    const meters = dest ? Math.ceil(distance(p, dest)) : 0;
    const status = [near, inside, meters, angle].join("/");
    if (status !== lastStatus) {
      events.status(near, inside, meters, angle);
      lastStatus = status;
    }
    scene.render();
    if (performance.now() - lastWrite > 750) checkpoint();
  }
  const ac = new AbortController(),
    options = { signal: ac.signal };
  const use = (target = near) => {
    if (target && !events.paused) {
      reachUntil = time + 0.7;
      if (target === "Mia" || target === "Sam") talking = target;
      if (target === "Milo") calledUntil = time + 2;
      events.interact(target);
    }
  };
  const clear = () => player.keys.clear();
  window.addEventListener("pagehide", checkpoint, options);
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden) {
        clear();
        checkpoint();
      }
    },
    options,
  );
  window.addEventListener("blur", clear, options);
  window.addEventListener("resize", () => engine.resize(), options);
  window.addEventListener(
    "keydown",
    (e) => {
      if (
        (e.target instanceof HTMLElement &&
          e.target.matches("input,textarea,select,[contenteditable=true]")) ||
        events.paused ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey
      )
        return;
      const k = e.key.toLowerCase();
      if (k === "e") {
        // The interaction mounts an autofocus input during keydown. Do not type the shortcut into it.
        e.preventDefault();
        if (!e.repeat) use();
        return;
      }
      if (!e.repeat && k === "v") cam.first = !cam.first;
      player.keys.add(k);
    },
    options,
  );
  window.addEventListener(
    "keyup",
    (e) => player.keys.delete(e.key.toLowerCase()),
    options,
  );
  let drag: { id: number; x: number; y: number; total: number } | undefined;
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      if (events.paused) return;
      canvas.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, total: 0 };
    },
    options,
  );
  canvas.addEventListener(
    "pointermove",
    (e) => {
      point =
        drag || e.pointerType === "touch"
          ? undefined
          : { x: e.offsetX, y: e.offsetY };
      if (!drag || drag.id !== e.pointerId) return;
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      drag.x = e.clientX;
      drag.y = e.clientY;
      drag.total += Math.hypot(dx, dy);
      cam.rotate(dx, dy);
    },
    options,
  );
  canvas.addEventListener(
    "pointerup",
    (e) => {
      if (drag?.id !== e.pointerId) return;
      if (drag.total < 6) {
        const target = interaction.pick(e.offsetX, e.offsetY, p);
        if (target) use(target);
      }
      drag = undefined;
    },
    options,
  );
  canvas.addEventListener(
    "pointercancel",
    () => {
      drag = undefined;
    },
    options,
  );
  canvas.addEventListener(
    "wheel",
    (e) => {
      if (!events.paused)
        cam.zoom = Math.max(1, Math.min(5, cam.zoom + e.deltaY * 0.003));
    },
    options,
  );
  canvas.addEventListener("pointerleave", () => (point = undefined), options);
  engine.runRenderLoop(draw);
  return {
    use,
    snapshot,
    call: () => {
      calledUntil = time + 2;
    },
    sip: () => {
      sipUntil = time + 1.6;
    },
    quality: perf.quality,
    view: cam,
    resources: () => ({
      meshes: scene.meshes.length,
      materials: scene.materials.length,
      textures: scene.textures.length,
    }),
    change: (change: Partial<Household>) => {
      const ok = house.set(change, p, dp);
      if (ok) checkpoint();
      return ok;
    },
    sit: () => {
      seated = true;
      player.keys.clear();
    },
    keys: player.keys,
    toggle: () => (cam.first = !cam.first),
    reset: () => {
      p.set(0, 0, -1);
      dp.set(-0.87, 0, 0.75);
      Object.assign(house.state, initialHouse());
      house.set({}, p, dp);
      safeSpawn = { x: 0, z: -1 };
      hero.p.rotation.y = 0;
      cam.first = false;
      cam.yaw = 0;
      cam.pitch = 0.31;
      wasOutside = false;
      clear();
      trail.points.length = 0;
      seated = false;
    },
    dispose() {
      ac.abort();
      engine.stopRenderLoop();
      perf.dispose();
      scene.dispose();
      engine.dispose();
    },
  };
}
