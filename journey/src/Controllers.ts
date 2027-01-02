import { AbstractMesh } from "@babylonjs/core/Meshes/abstractMesh";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import "@babylonjs/core/Rendering/outlineRenderer";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { FreeCamera } from "@babylonjs/core/Cameras/freeCamera";
import type { World, Target } from "./World";
import { distance } from "./World";
import type { Node } from "@babylonjs/core/node";
import "@babylonjs/core/Culling/ray";
export class CameraController {
  sensitivity = 1;
  private arm = 5;
  zoom = 3.36;
  yaw = 0;
  pitch = 0.31;
  first = false;
  camera: FreeCamera;
  constructor(private world: World) {
    this.camera = new FreeCamera("view", Vector3.Zero(), world.scene);
    this.camera.minZ = 0.04;
    this.camera.fov = 1.13;
  }
  rotate(dx: number, dy: number) {
    this.yaw += dx * 0.005 * this.sensitivity;
    this.pitch = Math.min(
      1.18,
      Math.max(-0.88, this.pitch + dy * 0.004 * this.sensitivity),
    );
  }
  follow(p: Vector3) {
    const at = p.add(new Vector3(0, this.first ? 1.54 : 1.06, 0));
    const ahead = new Vector3(
      Math.sin(this.yaw) * Math.cos(this.pitch),
      -Math.sin(this.pitch),
      Math.cos(this.yaw) * Math.cos(this.pitch),
    );
    let length = 0;
    if (!this.first)
      for (let t = 0.08; t <= this.zoom; t += 0.08) {
        const q = at.subtract(ahead.scale(t));
        if (q.y < 0.19 || q.y > 3.04 || this.world.blocked(q.x, q.z, 0.14, q.y))
          break;
        length = t;
      }
    const engine = this.world.scene.getEngine();
    this.camera.fov =
      engine.getRenderWidth() < engine.getRenderHeight() ? 1.34 : 1.07;
    const factor = 1 - Math.exp(-Math.min(100, engine.getDeltaTime()) * 0.012);
    this.arm = Math.min(length, this.arm + (length - this.arm) * factor);
    length = this.arm;
    this.camera.position.copyFrom(at.subtract(ahead.scale(length)));
    this.camera.setTarget(at.add(ahead));
    return length > 0.64;
  }
}
export class CharacterController {
  position = new Vector3(0, 0, -1);
  keys = new Set<string>();
  constructor(private world: World) {}
  move(dt: number, yaw: number) {
    const held = (key: string) => Number(this.keys.has(key));
    const forward = held("w") - held("s"),
      right = held("d") - held("a");
    const amount =
      (dt * (held("shift") ? 5.8 : 3.35)) /
      Math.max(1, Math.hypot(forward, right));
    const dx = (forward * Math.sin(yaw) + right * Math.cos(yaw)) * amount;
    const dz = (forward * Math.cos(yaw) - right * Math.sin(yaw)) * amount;
    const p = this.position;
    if (!this.world.blocked(p.x + dx, p.z)) p.x += dx;
    if (!this.world.blocked(p.x, p.z + dz)) p.z += dz;
    return forward || right ? yaw + Math.atan2(right, forward) : null;
  }
}
export class InteractionSystem {
  constructor(private w: World) {}
  pick(x: number, y: number, player: Vector3) {
    let node: Node | null = this.w.scene.pick(x, y)?.pickedMesh ?? null;
    while (node && !node.metadata?.name) node = node.parent;
    const name: Target | undefined = node?.metadata?.name;
    if (name && this.w.canReach(player, this.w.targets.get(name)!)) return name;
  }
  private selected?: Target;
  highlight(name?: Target) {
    if (name === this.selected) return;
    for (const key of [this.selected, name]) {
      const root = key && this.w.roots.get(key);
      if (!root) continue;
      const parts = root.getChildMeshes();
      if (root instanceof AbstractMesh) parts.push(root);
      for (const mesh of parts) {
        mesh.renderOverlay = key === name;
        mesh.overlayColor = new Color3(1, 0.74, 0.16);
        mesh.overlayAlpha = 0.21;
      }
    }
    this.selected = name;
  }
  near(p: Vector3, goal: string) {
    const list = [...this.w.targets].filter(([, v]) => this.w.canReach(p, v));
    list.sort(([a, v], [b, u]) => score(a, v) - score(b, u));
    function score(name: Target, v: Vector3) {
      return name === goal
        ? -1
        : Math.hypot(distance(p, v), v.y - 1.1) + (name === "Milo" ? 2 : 0);
    }
    return list[0]?.[0];
  }
}
