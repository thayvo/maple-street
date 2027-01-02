import { SceneInstrumentation } from "@babylonjs/core/Instrumentation/sceneInstrumentation";
import type { Scene } from "@babylonjs/core/scene";
export const scales = { Low: 0.65, Medium: 0.82, High: 1 };
export function monitor(
  scene: Scene,
  start: number,
  report: (v: string) => void,
) {
  const counters = new SceneInstrumentation(scene);
  const engine = scene.getEngine();
  let last = 0,
    ready = 0,
    frames = 0;
  scene.executeWhenReady(() => {
    ready = performance.now() - start;
    last = performance.now();
  });
  const observer = scene.onAfterRenderObservable.add(() => {
    if (!ready) return;
    frames++;
    const now = performance.now(),
      ms = now - last;
    if (ms < 700) return;
    const active = scene.getActiveMeshes(),
      textures = new Set();
    let indices = 0;
    for (let i = 0; i < active.length; i++) {
      const mesh = active.data[i];
      if (mesh.name !== "leash") indices += mesh.getTotalIndices();
      for (const tex of mesh.material?.getActiveTextures() ?? [])
        textures.add(tex);
    }
    report(
      [
        ((1000 * frames) / ms).toFixed(1) + " FPS",
        (ms / frames).toFixed(1) + " ms",
        counters.drawCallsCounter.current + " calls",
        active.length + " meshes",
        Math.floor(indices / 3) + " tris",
        textures.size + " textures",
        "Ready " + Math.round(ready) + " ms",
      ].join(" · "),
    );
    last = now;
    frames = 0;
  });
  return {
    quality: (q: keyof typeof scales) =>
      engine.setHardwareScalingLevel(1 / scales[q]),
    resume: () => {
      last = performance.now();
      frames = 0;
    },
    dispose: () => {
      scene.onAfterRenderObservable.remove(observer);
      counters.dispose();
    },
  };
}
