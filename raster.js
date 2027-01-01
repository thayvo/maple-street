import * as T from "three";
// Orthographic CPU renderer. Rasterize static geometry once, then reuse the color buffer.
export function software() {
  const canvas = document.createElement("canvas"),
    ctx = canvas.getContext("2d");
  return {
    domElement: canvas,
    setPixelRatio() {},
    setSize(w, h) {
      let scale = 1;
      canvas.width = w * scale;
      canvas.height = h * scale;
    },
    render(s, c) {
      s.updateMatrixWorld();
      c.updateMatrixWorld();
      const w = canvas.width,
        h = canvas.height,
        img = ctx.createImageData(w, h),
        pixels = img.data,
        zbuf = new Float32Array(w * h).fill(Infinity),
        pv = new T.Matrix4().multiplyMatrices(
          c.projectionMatrix,
          c.matrixWorldInverse,
        );
      let v = new T.Vector3(),
        light = new T.Vector3(0.42, 0.81, 0.39).normalize(),
        half = c.position.clone().normalize().add(light).normalize();
      s.traverse((m) => {
        if (!m.isMesh) return;
        let { position: P, normal: N } = m.geometry.attributes,
          ix = m.geometry.index?.array,
          M = new T.Matrix4().multiplyMatrices(pv, m.matrixWorld),
          nm = new T.Matrix3().getNormalMatrix(m.matrixWorld),
          col = m.material.color.clone().convertLinearToSRGB(),
          R = col.r * 255,
          G = col.g * 255,
          B = col.b * 255;
        let X = new Float32Array(P.count),
          Y = new Float32Array(P.count),
          Z = new Float32Array(P.count),
          L = new Float32Array(P.count),
          S = new Float32Array(P.count);
        for (let i = 0; i < P.count; i++) {
          v.fromBufferAttribute(P, i).applyMatrix4(M);
          X[i] = (v.x + 1) * w * 0.5;
          Y[i] = (1 - v.y) * h * 0.5;
          Z[i] = v.z * 50;
          v.fromBufferAttribute(N, i).applyNormalMatrix(nm);
          L[i] = 0.78 + 0.12 * v.y + 0.22 * Math.max(0, v.dot(light));
          S[i] = 55 * Math.pow(Math.max(0, v.dot(half)), 32);
        }
        for (let j = 0; j < (ix ? ix.length : P.count); j += 3) {
          let a = ix ? ix[j] : j,
            d = ix ? ix[j + 1] : j + 1,
            e = ix ? ix[j + 2] : j + 2,
            x = X[a],
            y = Y[a],
            u = X[d] - x,
            t = Y[d] - y,
            f = X[e] - x,
            g = Y[e] - y,
            det = u * g - t * f;
          if (det >= 0) continue;
          let x0 = Math.max(0, Math.ceil(Math.min(x, X[d], X[e]))),
            x1 = Math.min(w - 1, Math.max(x, X[d], X[e])),
            y0 = Math.max(0, Math.ceil(Math.min(y, Y[d], Y[e]))),
            y1 = Math.min(h - 1, Math.max(y, Y[d], Y[e]));
          for (let yy = y0; yy <= y1; yy++)
            for (let xx = x0; xx <= x1; xx++) {
              let l = ((xx - x) * g - (yy - y) * f) / det,
                n = ((yy - y) * u - (xx - x) * t) / det,
                h0 = 1 - l - n;
              if (l < -0.00001 || n < -0.00001 || h0 < -0.00001) continue;
              let z = h0 * Z[a] + l * Z[d] + n * Z[e],
                p = yy * w + xx;
              if (z >= zbuf[p]) continue;
              zbuf[p] = z;
              let q = h0 * L[a] + l * L[d] + n * L[e],
                spec = h0 * S[a] + l * S[d] + n * S[e];
              p *= 4;
              pixels[p] = R * q + spec;
              pixels[p + 1] = G * q + spec;
              pixels[p + 2] = B * q + spec;
              pixels[p + 3] = 255;
            }
        }
      });
      if (w < 250) {
        ctx.putImageData(img, 0, 0);
        return;
      }
      const samples = Array.from({ length: 16 }, (_, i) => {
        let r = (0.001 + (0.013 * i) / 16) * w;
        return [
          Math.round(r * Math.sin(i * 2.4)) +
            w * Math.round(r * Math.cos(i * 2.4)),
          (r * 2 * c.right) / w,
        ];
      });
      for (let i = 0; i < zbuf.length; i++) {
        let z = zbuf[i];
        if (z === Infinity) continue;
        let shade = 0;
        for (let j = 0; j < 16; j++) {
          let t = samples[j],
            delta = z - zbuf[i + t[0]];
          if (delta > t[1] * 0.7 && delta < t[1] * 6)
            shade += 1 - delta / (t[1] * 6);
        }
        let q = 1 - shade * 0.05;
        pixels[i * 4] *= q;
        pixels[i * 4 + 1] *= q;
        pixels[i * 4 + 2] *= q;
      }
      ctx.putImageData(img, 0, 0);
    },
  };
}
