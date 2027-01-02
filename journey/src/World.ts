import { Scene } from "@babylonjs/core/scene";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { CreateBox } from "@babylonjs/core/Meshes/Builders/boxBuilder";
import { CreateSphere } from "@babylonjs/core/Meshes/Builders/sphereBuilder";
import { CreateCylinder } from "@babylonjs/core/Meshes/Builders/cylinderBuilder";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import ids from "../ids.json";

export type Target = string;
export type Point = { x: number; z: number };
export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.z - b.z);
export class World {
  materials = new Map<string, StandardMaterial>();
  solids: { x: number; z: number; w: number; d: number; h: number }[] = [];
  roots = new Map<Target, TransformNode>();
  targets = new Map<Target, Vector3>();
  constructor(public scene: Scene) {}
  group(x: number, y: number, z: number, parent?: TransformNode) {
    const n = new TransformNode("group", this.scene);
    n.position.set(x, y, z);
    if (parent) n.parent = parent;
    return n;
  }
  paint(
    m: Mesh,
    c: string,
    x: number,
    y: number,
    z: number,
    parent?: TransformNode,
  ) {
    let mat = this.materials.get(c);
    if (!mat) {
      mat = new StandardMaterial(c, this.scene);
      mat.diffuseColor = Color3.FromHexString("#" + c);
      mat.specularColor = Color3.Black();
      this.materials.set(c, mat);
    }
    m.material = mat;
    m.position.set(x, y, z);
    if (parent) m.parent = parent;
    return m;
  }
  box = (
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    p?: TransformNode,
  ) =>
    this.paint(
      CreateBox("box", { width: w, height: h, depth: d }, this.scene),
      c,
      x,
      y,
      z,
      p,
    );
  oval = (
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    p?: TransformNode,
  ) =>
    this.paint(
      CreateSphere(
        "oval",
        { segments: 6, diameterX: w, diameterY: h, diameterZ: d },
        this.scene,
      ),
      c,
      x,
      y,
      z,
      p,
    );
  post = (
    c: string,
    x: number,
    y: number,
    z: number,
    diameter: number,
    height: number,
    p?: TransformNode,
    top = diameter,
  ) =>
    this.paint(
      CreateCylinder(
        "post",
        {
          diameterBottom: diameter,
          diameterTop: top,
          height,
          tessellation: 12,
        },
        this.scene,
      ),
      c,
      x,
      y,
      z,
      p,
    );
  // Merge only unparented scenery. Pickable roots and articulated models stay separate.
  batchScenery() {
    const groups = new Map<string, Mesh[]>();
    for (const m of this.scene.meshes) {
      if (!(m instanceof Mesh) || m.parent || m.metadata || !m.material)
        continue;
      const key = [
        m.material.uniqueId,
        Math.floor(m.position.x / 10),
        Math.floor(m.position.z / 10),
      ].join("/");
      const meshes = groups.get(key) ?? [];
      meshes.push(m);
      groups.set(key, meshes);
    }
    for (const meshes of groups.values()) {
      if (meshes.length > 1) Mesh.MergeMeshes(meshes, true, true);
    }
    for (const mesh of this.scene.meshes)
      if (!mesh.parent && !mesh.metadata) mesh.freezeWorldMatrix();
  }
  mark(name: Target, n: TransformNode, y = 0) {
    this.roots.set(name, n);
    const alias = name.toLowerCase();
    const id =
      (ids.objects as Record<string, number>)[name] ??
      (name === "Milo"
        ? "companion.milo"
        : "maple." + alias.replaceAll(" ", "-"));
    n.metadata = { objectId: id, vocabularyId: null, lookup: alias, name, id };
    this.targets.set(name, n.position.add(new Vector3(0, y, 0)));
  }
  block(x: number, z: number, w: number, d: number, h = 3.5) {
    this.solids.push({ x, z, w, d, h });
  }
  blocked(x: number, z: number, r = 0.32, y = 0) {
    return this.solids.some(
      (b) =>
        y < b.h &&
        Math.abs(b.x - x) < b.w / 2 + r &&
        Math.abs(b.z - z) < b.d / 2 + r,
    );
  }
  canReach(a: Point, b: Point) {
    if (distance(a, b) > 2.45) return false;
    for (let i = 1; i < 16; i++) {
      const t = i / 16;
      const x = a.x + (b.x - a.x) * t,
        z = a.z + (b.z - a.z) * t;
      // A solid target can be selected on its own face, never through another wall.
      if (
        this.solids.some(
          (s) =>
            s.h > 1.25 &&
            Math.abs(s.x - x) < s.w / 2 &&
            Math.abs(s.z - z) < s.d / 2 &&
            !(Math.abs(s.x - b.x) < s.w / 2 && Math.abs(s.z - b.z) < s.d / 2),
        )
      )
        return false;
    }
    return true;
  }
}
