// The walkable strip and actor coordinates are shared with game.js.
// All set pieces stay behind the actors. Text on the four fascia panels
// is drawn by the caller at y = 3.75, z = -3.1.
const palettes = [
  // floor, wall, panel, accent, trim
  [0xefd5b9, 0xf9bd8f, 0x693046, 0xe85853, 0xffdf9b], // mall
  [0xc0d1d1, 0x6a96ac, 0x15394c, 0x419b9a, 0xf8e2ae], // offices
  [0x9cc267, 0xb85a41, 0x203f62, 0xf5b24b, 0xffe9c5], // campus
  [0xd5e9e7, 0xe6f3ec, 0x134f59, 0x2aaca3, 0x8dd5c8], // hospital
  [0xb6cfdb, 0x83b8d1, 0x1a3555, 0xffab2b, 0xe2f2f9], // airport
  [0xc8885b, 0xe8b775, 0x572b38, 0xa63d46, 0xf2ca7b], // hotel
  [0xe6dbc6, 0xa5c681, 0x1e5745, 0xf06c36, 0xffe298], // supermarket
  [0xc3c1bb, 0xe8d7b8, 0x303c46, 0x4b8d74, 0xe1b55c], // financial district
  [0x9cc857, 0x986035, 0x224934, 0xb97536, 0xf7cf80], // park
  [0xadbfcc, 0x536288, 0x27264c, 0x9b78ce, 0x79dddf], // museum
  [0xbdc9c2, 0x798c86, 0x1c4244, 0xcf5447, 0xfbc857], // station
  [0x62b8b4, 0x3b778a, 0x233459, 0xf98732, 0xffdc69], // sports
];
const stations = [-6, 1, 9, 17];
export function buildDistrict({ s, index, b, ball, cyl, group, leaf, T }) {
  if (!Number.isInteger(index) || !palettes[index])
    throw new RangeError("Unknown district index");
  const [floor, wall, panel, accent, trim] = palettes[index];
  const white = 0xfff6e5,
    charcoal = 0x263544,
    wood = 0xb17343,
    navy = 0x27445a,
    green = 0x4b963b,
    glass = 0x80cde0;
  const mall = index === 0,
    office = index === 1,
    campus = index === 2,
    clinic = index === 3,
    airport = index === 4,
    hotel = index === 5,
    market = index === 6,
    bank = index === 7,
    park = index === 8,
    museum = index === 9,
    rail = index === 10,
    sport = index === 11;
  const exterior = campus || park || bank;
  const cube = (p, x, y, z, w, h, d, c) => b(p, x, y, z, w, h, d, c, 0);
  const both = [-1, 1];
  const circle = (p, x, y, z, r, c) => {
    const m = cyl(p, x, y, z, r, 0.08, c);
    m.rotation.x = Math.PI / 2;
    return m;
  };
  function ring(p, x, y, z, r, t, c) {
    const mesh = new T.Mesh(
      new T.TorusGeometry(r, t, 6, 24),
      new T.MeshStandardMaterial({ color: c }),
    );
    p.add(mesh);
    mesh.position.set(x, y, z);
    return mesh;
  }
  function clock(p, x, y, z) {
    circle(p, x, y, z, 0.48, panel);
    circle(p, x, y, z + 0.05, 0.404, white);
    cube(
      p,
      x - 0.07,
      y + 0.066,
      z + 0.111,
      0.05,
      0.24,
      0.035,
      charcoal,
    ).rotation.z = 0.81;
    cube(
      p,
      x + 0.13,
      y + 0.05,
      z + 0.111,
      0.05,
      0.315,
      0.035,
      charcoal,
    ).rotation.z = -1.22;
    circle(p, x, y, z + 0.14, 0.044, accent);
  }
  function plant(p, x, z, scale = 1) {
    const pot = group(p, x, 0, z);
    pot.scale.setScalar(scale);
    cyl(pot, 0, 0.32, 0, 0.34, 0.64, exterior ? wood : white, 0.25);
    cyl(pot, 0, 0.6, 0, 0.37, 0.115, trim);
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4,
        r = 0.26 * (i % 3 === 0 ? 0.4 : 1);
      const m = leaf(
        pot,
        Math.cos(a) * r,
        0.99 + (i % 3) * 0.13,
        Math.sin(a) * r,
        0.16,
        0.55,
        0.19,
        [0x45834b, 0x75b33c, 0x267160][i % 3],
      );
      m.rotation.order = "YXZ";
      m.rotation.y = a;
      m.rotation.x = 0.56;
    }
  }
  function tree(x, z, h, evergreen) {
    const t = group(s, x, 0, z);
    t.scale.setScalar(h);
    cyl(t, 0, 1.56, 0, 0.14, 3.12, 0x825434, 0.28);
    for (let i = 0; i < 3; i++) {
      if (evergreen)
        cyl(
          t,
          0,
          2.07 + i * 1.03,
          0,
          0.09,
          2.51,
          [0x296046, 0x337c4b, 0x499655][i],
          1.45 - i * 0.22,
        );
      else
        leaf(
          t,
          (i - 1) * 0.85,
          3.1 + (i === 1 ? 0.9 : 0),
          i * 0.27,
          1.46,
          1.72,
          1.47,
          [0x649735, 0x9ec438, 0x77b934][i],
        );
    }
  }
  function bench(p, x, z) {
    for (let a of both) cube(p, x + a * 0.71, 0.32, z, 0.13, 0.64, 0.56, panel);
    cube(p, x, 0.59, z, 1.89, 0.14, 0.65, wood);
    for (let y of [0.87, 1.1]) cube(p, x, y, z - 0.3, 1.89, 0.17, 0.12, wood);
  }
  function monitor(p, x, y, z) {
    cube(p, x, y + 0.17, z, 0.075, 0.36, 0.085, charcoal);
    cube(p, x, y + 0.47, z, 0.74, 0.45, 0.078, charcoal);
    cube(p, x, y + 0.47, z + 0.045, 0.66, 0.384, 0.03, glass);
    for (let j = 0; j < 3; j++)
      cube(
        p,
        x - 0.067,
        y + 0.56 - j * 0.09,
        z + 0.07,
        0.42 - j * 0.065,
        0.038,
        0.022,
        white,
      );
  }
  function desk(p, x, z, width, c) {
    b(p, x, 0.55, z, width, 1.07, 0.74, c, 0.085);
    cube(p, x, 1.1, z, width + 0.1, 0.105, 0.82, hotel ? wood : white);
    cube(p, x, 0.86, z + 0.38, width, 0.065, 0.03, trim);
  }
  function bag(p, x, z, c) {
    b(p, x, 0.56, z, 0.622, 0.84, 0.436, c, 0.085);
    for (let a of both) {
      cyl(p, x + a * 0.2, 0.105, z, 0.074, 0.157, charcoal).rotation.x =
        Math.PI / 2;
      cube(p, x + a * 0.113, 1.125, z, 0.038, 0.427, 0.04, charcoal);
      cube(p, x + a * 0.147, 0.57, z + 0.22, 0.037, 0.616, 0.03, white);
    }
    cube(p, x, 1.341, z, 0.278, 0.066, 0.066, charcoal);
  }
  function lamp(p, x, z) {
    cyl(p, x, 1.22, z, 0.053, 2.44, panel);
    cyl(p, x, 0.13, z, 0.144, 0.26, panel, 0.227);
    b(p, x, 2.52, z, 0.361, 0.471, 0.361, 0xffdd83, 0.065);
    cyl(p, x, 2.894, z, 0.031, 0.326, panel, 0.353);
  }
  // Floor and place-specific wayfinding. Keep all floor markings below y=.06.
  cube(s, 5, -0.2, 0, 54, 0.4, 41, floor);
  if (campus || park) {
    cube(s, 5, 0.012, 1.51, 53, 0.024, 4.5, park ? 0xe1b479 : 0xe8cfac);
    for (let x of stations)
      cube(s, x, 0.016, -2, 2.9, 0.03, 4.5, park ? 0xe1b479 : 0xe8cfac);
    for (let j = 0; j < 71; j++) {
      let x = -15 + j * 0.62;
      for (let z of [4.38 + (j % 5) * 0.33, -1.21]) {
        if (z < 0 && stations.some((a) => Math.abs(x - a) < 1.79)) continue;
        leaf(s, x, 0.065, z, 0.138, 0.165, 0.124, green);
        if (j % 2)
          leaf(
            s,
            x,
            0.237,
            z,
            0.074,
            0.074,
            0.077,
            j % 3 ? 0xffce47 : 0xfffcdf,
          );
      }
    }
    for (let x = -16; x < 29; x += 2.45)
      tree(x, -10, 1.28 + ((Math.round(x) + 20) % 4) * 0.13, park);
  } else {
    const seam = bank ? 0x949494 : 0xffffff;
    for (let x = -16; x < 29; x += 1.65)
      cube(s, x, 0.004, 2, 0.016, 0.008, 16, seam);
    for (let j = 0; j < 10; j++)
      cube(s, 5, 0.004, -4.2 + j * 1.65, 53, 0.008, 0.016, seam);
    for (let z of [-0.36, 4.8]) cube(s, 5, 0.016, z, 53, 0.023, 0.116, trim);
    if (hotel || museum) {
      cube(s, 5, 0.02, 2, 52, 0.029, 2.54, hotel ? 0xa23c48 : 0x5b5288);
      for (let a of both)
        cube(s, 5, 0.039, 2 + a * 1.12, 52, 0.013, 0.08, trim);
    }
    if (bank) {
      cube(s, 5, 0.02, 4.56, 52, 0.025, 4.52, 0x646b77);
      for (let j = 0; j < 21; j++)
        cube(s, -16 + j * 2.2, 0.04, 4.47, 1.05, 0.015, 0.09, white);
      for (let x of [-2.5, 13])
        for (let j = 0; j < 6; j++)
          cube(s, x, 0.04, 2.65 + j * 0.68, 1.72, 0.02, 0.31, white);
    }
    if (sport) {
      cube(s, 5, 0.018, 4.3, 53, 0.027, 4.15, 0xc9604a);
      for (let j = 0; j < 5; j++)
        cube(s, 5, 0.037, 2.24 + j, 53, 0.012, 0.055, white);
    }
    if (rail) {
      cube(s, 5, 0.023, 3.39, 52, 0.032, 0.49, trim);
      for (let j = 0; j < 86; j++)
        cube(s, -16 + j * 0.5, 0.046, 3.39, 0.045, 0.028, 0.36, 0xbf9135);
      cube(s, 5, 0.019, 6.12, 52, 0.022, 2.96, 0x605047);
      for (let j = 0; j < 63; j++)
        cube(s, -16 + j * 0.72, 0.052, 6.12, 0.204, 0.061, 2.84, 0x99714d);
      for (let z of [5.42, 6.83])
        cube(s, 5, 0.117, z, 52, 0.085, 0.14, 0x9cacb6);
    }
  }
  // Background skyline / building. The park leaves room for a pine forest.
  if (!park) {
    cube(s, 5, 3.5, -9, 53, 7, 9, wall);
    if (office || bank || airport || rail) {
      for (let j = 0; j < 31; j++) {
        const x = -16 + j * 1.42;
        for (let k = 0; k < 3; k++) {
          cube(
            s,
            x,
            1.56 + k * 2.22,
            -4.485,
            1.31,
            2.12,
            0.085,
            [glass, 0x6dabc1, 0x97cfde][(j + k) % 3],
          );
          cube(s, x, 1.97 + k * 2.22, -4.43, 1.25, 0.05, 0.07, 0xb5dde4);
        }
      }
    }
    if (!exterior)
      for (let j = 0; j < 5; j++)
        cube(s, 5, 4.68 + j * 0.39, -4.415, 51, 0.037, 0.05, trim);
  }
  for (const x of [-10, -2.54, 5, 13, 21]) {
    if (park || campus) {
      tree(x, -4.71, 0.96, park);
      lamp(s, x + 0.2, -1.5);
    } else if (bank) {
      lamp(s, x, -1.35);
      plant(s, x - 0.68, -1.87, 0.96);
    } else {
      cube(s, x, 2.51, -3.69, 0.46, 5.02, 0.78, hotel ? wood : white);
      cube(s, x, 0.26, -3.68, 0.68, 0.52, 0.97, panel);
      cube(s, x, 4.48, -3.63, 0.75, 0.22, 1.06, trim);
      if (!rail && !airport) plant(s, x, -2.45, 0.85);
    }
  }
  stations.forEach((station, i) => {
    const p = group(s, station, 0, 0);
    const local = [accent, 0x368b86, 0xc65e43, 0x6767a6][i];
    // Solid high contrast surface for app-rendered location names.
    b(p, 0, 3.75, -3.32, 6.19, 1, 0.32, panel, 0.08);
    for (let y of [3.26, 4.24]) cube(p, 0, y, -3.13, 6.2, 0.065, 0.055, trim);
    for (let a of both) circle(p, 2.915 * a, 3.75, -3.125, 0.058, trim);
    if (mall || market) {
      const shade = mall ? local : [0x559a45, 0xde513c, 0xf1a430, 0x367376][i];
      cube(p, 0, 1.54, -3.8, 6.42, 3.08, 0.44, market ? 0x76604c : navy);
      for (let j = 0; j < 14; j++) {
        const x = -2.99 + j * 0.46,
          c = j % 2 ? white : shade;
        cube(p, x, 3, -3.04, 0.46, 0.114, 1.33, c).rotation.x = 0.26;
        b(p, x, 2.738, -2.42, 0.46, 0.276, 0.14, c, 0.06);
      }
      for (let a of both) {
        const x = a * 1.97;
        if (market) {
          for (let j = 0; j < 3; j++) {
            cube(p, x, 0.449 + j * 0.694, -3, 2.04, 0.166, 0.93, wood);
            for (let k = 0; k < 5; k++) {
              const c = [0xe6503d, 0xf9bd3d, 0x63af50, 0xd78d53, 0x8d60a8][
                (i + j) % 5
              ];
              if (i === 1 || i === 3) {
                cyl(
                  p,
                  x + 0.379 * (k - 2),
                  0.74 + j * 0.694,
                  -2.92,
                  0.132,
                  0.39,
                  c,
                );
                cyl(
                  p,
                  x + 0.379 * (k - 2),
                  0.952 + j * 0.694,
                  -2.92,
                  0.122,
                  0.057,
                  white,
                );
              } else
                leaf(
                  p,
                  x + 0.381 * (k - 2),
                  0.708 + j * 0.694,
                  -2.95,
                  0.207,
                  0.207,
                  0.2,
                  c,
                );
            }
          }
        } else {
          cube(p, x, 1.43, -3.47, 2.14, 2.43, 0.14, 0xa9dce0);
          cube(p, x, 0.46, -3.04, 2.23, 0.52, 0.77, white);
          for (let k = 0; k < 3; k++) {
            const xc = x + (k - 1) * 0.639,
              h = 0.58 + (k % 2) * 0.27;
            b(
              p,
              xc,
              0.718 + h / 2,
              -2.98,
              0.496,
              h,
              0.335,
              [shade, trim, 0x3c9c79][k],
              0.04,
            );
            ring(p, xc, 0.72 + h, -2.98, 0.138, 0.02, wood);
          }
        }
      }
      cube(p, 0, 1.36, -3.35, 1.42, 2.63, 0.19, glass);
      cube(p, 0, 1.36, -3.23, 0.075, 2.63, 0.066, white);
      cube(p, 0, 0.032, -2.55, 1.74, 0.062, 1, shade);
    }
    if (office || clinic || hotel) {
      desk(p, 0, -2.31, 4.27, hotel ? 0x7e4733 : panel);
      monitor(p, -1.14, 1.154, -2.21);
      if (office) monitor(p, 1.22, 1.154, -2.21);
      if (clinic) {
        for (let a of both) {
          cube(p, 2.63 * a, 1.67, -4.03, 1.01, 2.8, 0.24, 0xa4dcd4);
          cube(p, 2.63 * a, 2.2, -3.882, 0.74, 0.211, 0.088, white);
          cube(p, 2.63 * a, 2.2, -3.882, 0.211, 0.74, 0.088, white);
        }
        for (let j = 0; j < 5; j++) {
          cyl(p, 0.417 + j * 0.29, 1.354, -2.25, 0.118, 0.364, white);
          cyl(
            p,
            0.417 + j * 0.29,
            1.556,
            -2.25,
            0.114,
            0.064,
            j % 2 ? accent : 0xe57052,
          );
        }
      } else if (hotel) {
        for (let a of both) {
          cyl(p, a * 2.58, 1.02, -2.75, 0.054, 2.04, wood);
          cyl(p, a * 2.58, 2.082, -2.75, 0.246, 0.512, trim, 0.42);
        }
        for (let row = 0; row < 3; row++)
          for (let col = 0; col < 5; col++) {
            const x = (col - 2) * 0.6,
              y = 1.53 + row * 0.506;
            cube(p, x, y, -4.216, 0.566, 0.466, 0.26, wood);
            circle(p, x, y, -4.042, 0.083, trim);
          }
        ball(p, 1.32, 1.191, -2.18, 0.176, 0.189, 0.176, trim);
        bag(p, 2.51, -1.86, local);
      } else {
        for (let j = 0; j < 5; j++)
          cube(
            p,
            -0.22,
            1.182 + j * 0.062,
            -2.06,
            0.61,
            0.05,
            0.43,
            j % 2 ? trim : white,
          );
        for (let a of both) {
          cyl(p, a * 1.72, 2.939, -3, 0.033, 0.75, charcoal);
          cyl(p, a * 1.72, 2.557, -3, 0.13, 0.276, trim, 0.294);
        }
      }
    }
    if (bank || campus) {
      cube(p, 0, 1.6, -3.9, 6.36, 3.2, 0.55, wall);
      for (let a of both) {
        const x = a * 2;
        cube(p, x, 1.7, -3.57, 1.48, 1.93, 0.17, white);
        cube(p, x, 1.7, -3.452, 1.31, 1.76, 0.098, navy);
        cube(p, x, 1.7, -3.38, 0.061, 1.76, 0.067, white);
        cube(p, x, 1.7, -3.38, 1.31, 0.061, 0.067, white);
        cube(p, x, 0.712, -3.38, 1.65, 0.145, 0.41, white);
        for (let u of bank ? [1.05, 2.94] : [2.94]) {
          cyl(p, a * u, 1.81, -2.99, 0.146, 2.84, white, 0.198);
          for (let y of [0.43, 3.11])
            cube(p, a * u, y, -2.99, 0.5, 0.22, 0.57, trim);
        }
        cube(p, a * 1.57, 4.67, -3.48, 3.44, 0.23, 0.82, white).rotation.z =
          -a * 0.263;
      }
      cube(p, 0, 1.46, -3.25, 1.58, 2.46, 0.216, bank ? navy : wood);
      for (let a of both)
        cube(p, a * 0.368, 1.989, -3.118, 0.56, 0.898, 0.08, glass);
      for (let j = 0; j < 3; j++)
        cube(
          p,
          0,
          0.064 + j * 0.11,
          -2.8 - j * 0.186,
          6.41,
          0.122,
          1.39,
          white,
        );
      if (campus) bench(p, 1.906, -1.578);
      else {
        cube(p, 2, 1.206, -2.243, 0.814, 1.64, 0.55, panel);
        cube(p, 2, 1.608, -1.95, 0.63, 0.41, 0.056, glass);
        cube(p, 2, 1.12, -1.93, 0.424, 0.08, 0.076, trim);
      }
    }
    if (airport || rail) {
      for (let a of both)
        cube(p, a * 2.92, 1.594, -3.524, 0.167, 3.19, 0.3, panel);
      if (rail) {
        bench(p, 1.48, -2.352);
        clock(p, 0, 2.55, -3.51);
        for (let k = 0; k < 2; k++)
          bag(p, -2.29 + k * 0.796, -2.31, k ? trim : accent);
      } else {
        desk(p, -0.8, -2.47, 2.27, navy);
        monitor(p, -1.16, 1.178, -2.492);
        cube(p, 1.39, 0.381, -2.454, 2.04, 0.582, 0.838, navy);
        for (let j = 0; j < 10; j++)
          cube(
            p,
            0.507 + j * 0.19,
            0.721,
            -2.454,
            0.15,
            0.127,
            0.837,
            0x85a5b3,
          );
        bag(p, 2.286, -1.587, local);
        cube(p, 0.56, 2.571, -3.66, 3.614, 0.944, 0.176, panel);
        for (let j = 0; j < 3; j++)
          for (let k = 0; k < 3; k++)
            cube(
              p,
              -0.55 + k * 1.126,
              2.845 - j * 0.272,
              -3.54,
              0.834,
              0.066,
              0.082,
              k === 2 ? trim : white,
            );
      }
    }
    if (park) {
      for (let a of both) cyl(p, a * 2.88, 1.712, -3.374, 0.153, 3.425, wood);
      for (let a of both)
        cube(
          p,
          a * 1.55,
          4.475,
          -3.512,
          3.45,
          0.18,
          1.13,
          0x704529,
        ).rotation.z = -a * 0.17;
      if (i % 2) bench(p, 1.53, -2.215);
      else {
        cube(p, 1.508, 0.79, -2.514, 2.19, 0.158, 1.063, wood);
        for (let a of both)
          cube(
            p,
            1.508 + a * 0.722,
            0.375,
            -2.514,
            0.125,
            0.833,
            0.72,
            panel,
          ).rotation.z = -a * 0.125;
      }
      for (let j = 0; j < 7; j++)
        leaf(
          p,
          -2.074 + Math.cos(j) * 0.326,
          0.21 + 0.071 * (j % 3),
          -2.55 + Math.sin(j) * 0.33,
          0.405,
          0.402,
          0.408,
          j % 2 ? 0x88b839 : green,
        );
      for (let j = 0; j < 8; j++)
        leaf(
          p,
          -2.074 + Math.cos(j) * 0.427,
          0.692,
          -2.55 + Math.sin(j) * 0.423,
          0.122,
          0.127,
          0.113,
          [0xffb430, 0xee736e, white][j % 3],
        );
    }
    if (museum) {
      for (let a of both) {
        const x = a * 1.747,
          r = 0.49 + (i % 2) * 0.083;
        cyl(p, x, 0.437, -2.834, 0.603, 0.868, white);
        cyl(p, x, 0.886, -2.834, 0.663, 0.128, trim);
        ball(p, x, 1.821, -2.834, r, r, r, a === 1 ? trim : 0xe4714d);
        for (let j = 0; j < (i % 2 === 0 ? 1 : 3); j++) {
          const m = ring(
            p,
            x,
            1.821,
            -2.834,
            r + 0.218,
            0.035,
            j % 2 ? white : 0xffc351,
          );
          m.rotation.set(0.98, j * 0.8, a * 0.34 + j * 0.94);
        }
      }
      for (let j = 0; j < 10; j++)
        circle(
          p,
          Math.sin(j * 2.4) * 2.9,
          1.24 + (j % 3) * 0.69,
          -4.228,
          0.052,
          j % 2 ? white : trim,
        );
    }
    if (sport) {
      cube(p, 0, 2.302, -3.606, 1.878, 1.2, 0.121, white);
      cube(p, 0, 2.287, -3.518, 0.955, 0.693, 0.074, accent);
      cube(p, 0, 2.287, -3.459, 0.824, 0.59, 0.055, white);
      ring(p, 0, 2.024, -3.09, 0.389, 0.045, accent).rotation.x = Math.PI / 2;
      for (let a of both)
        for (let j = 0; j < 3; j++) {
          const x = a * (1.28 + j * 0.62);
          b(
            p,
            x,
            1.11,
            -3.52,
            0.589,
            2.185,
            0.68,
            j % 2 ? local : panel,
            0.031,
          );
          for (let y of [1.823, 1.955])
            cube(p, x, y, -3.151, 0.31, 0.045, 0.031, white);
          cube(p, x + 0.166, 1.04, -3.136, 0.052, 0.24, 0.043, trim);
        }
      bench(p, 1.854, -2.436);
      ball(p, -1.701, 0.3, -2.27, 0.294, 0.296, 0.295, accent);
      ring(p, -1.701, 0.301, -2.27, 0.29, 0.018, panel).rotation.x = 0.47;
    }
  });
}
