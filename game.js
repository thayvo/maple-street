import { openStudy } from "./study.js";
import { openAccount } from "./account.js";
import { openSpeaking } from "./speaking.js";
import { openCharts } from "./charts.js";
import { catalog } from "./catalog.js";
import { districts } from "./city.js";
import { createAdventure, buildScene } from "./adventure.js";
import { software } from "./raster.js";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {
  Map,
  BookOpen,
  MapPin,
  Sun,
  Flag,
  Volume2,
  X,
  PawPrint,
  ArrowRight,
  House,
  MessageCircle,
  createElement,
  HelpCircle,
  Star,
  Check,
  GraduationCap,
  ChartNoAxesCombined,
  Mic,
  ClipboardCheck,
  CircleUserRound,
} from "lucide";
const icons = {
  Map,
  BookOpen,
  MapPin,
  Sun,
  Flag,
  Volume2,
  X,
  PawPrint,
  ArrowRight,
  House,
  MessageCircle,
  HelpCircle,
  Star,
  Check,
  GraduationCap,
  ChartNoAxesCombined,
  Mic,
  ClipboardCheck,
  CircleUserRound,
};
const $ = (s) => document.querySelector(s);
function decorate() {
  document
    .querySelectorAll("i[data]")
    .forEach((i) =>
      i.replaceWith(createElement(icons[i.getAttribute("data")])),
    );
}
const street = new T.Scene(),
  objects = [],
  V = T.Vector3;
let scene = street;
const dark = 0x39302b,
  wood = 0xd8995d,
  oak = 0xf1bc80,
  white = 0xfff5e1,
  sage = 0x90aa78,
  metal = 0x938f8a,
  gold = 0xf4ae38,
  orange = 0xff7008;
function add(p, m, x, y, z) {
  p.add(m);
  m.position.set(x, y, z);
  return m;
}
const group = (p, x = 0, y = 0, z = 0) => add(p, new T.Group(), x, y, z);
function mesh(p, g, c, x, y, z) {
  let m = add(
    p,
    new T.Mesh(g, new T.MeshStandardMaterial({ color: c, roughness: 0.55 })),
    x,
    y,
    z,
  );
  m.castShadow = m.receiveShadow = true;
  return m;
}
function b(p, x, y, z, w, h, d, c, r = 0.025) {
  return mesh(
    p,
    r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d),
    c,
    x,
    y,
    z,
  );
}
function ball(p, x, y, z, w, h, d, c) {
  let m = mesh(p, new T.SphereGeometry(1, 12, 9), c, x, y, z);
  m.scale.set(w, h, d);
  return m;
}
function cyl(p, x, y, z, r, h, c, base = r) {
  return mesh(p, new T.CylinderGeometry(r, base, h, 16), c, x, y, z);
}
function arc(p, x, y, z, r, t, c, a = Math.PI * 2) {
  return mesh(p, new T.TorusGeometry(r, t, 12, 48, a), c, x, y, z);
}
function item(p, x, y, z, info, kind = "word") {
  const root = group(p, x, y, z);
  root.userData.id = objects.length;
  const [name, ipa, vi, line, tr] = info.split("|");
  objects.push({ root, name, ipa, vi, line, tr, kind, scene });
  return root;
}
const red = 0xe74e37,
  cream = 0xfff2ce,
  brown = 0x804728,
  green = 0x569539,
  blue = 0x538ccc,
  glass = 0x344e66;
let seed = 38;
function rnd() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
function leaf(p, x, y, z, w, h, d, c) {
  let m = mesh(p, new T.DodecahedronGeometry(1, 0), c, x, y, z);
  m.scale.set(w, h, d);
  return m;
}
function tree(x, z, s = 1) {
  let q = group(street, x, 0, z);
  q.scale.setScalar(s);
  cyl(q, 0, 1.76, 0, 0.18, 3.5, brown, 0.34);
  for (let a of [-1, 1])
    b(q, a * 0.38, 2.28, 0, 0.2, 1.86, 0.25, brown).rotation.z = -0.57 * a;
  for (let i = 0; i < 9; i++)
    leaf(
      q,
      Math.cos(i * 2.4) * 1.14,
      3.1 + rnd() * 1.75,
      Math.sin(i * 2.4),
      1.52,
      1.48,
      1.5,
      [0x78ad2d, 0x569321, 0x9ec92c, 0xb1cc39][i % 4],
    );
}
b(street, 4, -0.18, 0, 54, 0.35, 36, 0x9cc953, 0);
for (let x = -17; x < 30; x += 1.3) {
  b(street, x, 0.01, 0.5, 1.29, 0.1, 2.2, 0xe4cbb4, 0.02);
  b(street, x, 0, 1.72, 1.275, 0.12, 0.23, 0xf6e3c9);
  b(street, x, 0.01, 8.55, 1.29, 0.1, 2.2, 0xe4cbb4);
  if (x % 2 < 1) tree(x, -12, 0.8 + rnd() * 0.55);
}
b(street, 4, -0.05, 4.62, 55, 0.1, 5.6, 0x777883);
for (let x = -17; x < 30; x += 2.2)
  b(street, x, 0.012, 4.62, 1.24, 0.018, 0.085, cream, 0);
for (let x = -14; x < 26; x += 0.41)
  b(street, x, 0.01, 0.5, 0.04, 0.003, 2, 0xb8aa94, 0);
for (let x of [4.5, 17])
  for (let j = 0; j < 8; j++)
    b(street, x, 0.015, 2.16 + j * 0.69, 1.79, 0.018, 0.32, white, 0);
for (let x of [-11, -3.95, 3.72, 12.45, 16, 21, 24])
  tree(x, x === -11 ? -2 : -5.7, 1.02);
function fence(x, z, n) {
  for (let j = 0; j < n; j++) {
    let a = x + j * 0.31;
    b(street, a, 0.54, z, 0.21, 1.05, 0.12, white);
    b(street, a, 1.07, z, 0.15, 0.15, 0.12, white).rotation.z = Math.PI / 4;
  }
  for (let y of [0.3, 0.78])
    b(street, x + n * 0.155 - 0.15, y, z - 0.08, n * 0.31, 0.105, 0.095, white);
}
fence(-3.6, -1.4, 9);
fence(1.25, -1.42, 9);
fence(12, -2, 10);
fence(20, -2, 12);
fence(-12, -1.4, 7);
function flowers(x, z, n) {
  for (let j = 0; j < n; j++) {
    let a = x + rnd() * 1.45,
      t = z + rnd() * 0.45;
    leaf(
      street,
      a,
      0.42,
      t,
      0.45,
      0.5,
      0.43,
      [0x71a223, 0x47832b, 0x326c37][j % 3],
    );
    for (let i = 0; i < 3; i++)
      ball(
        street,
        a + rnd() * 0.43 - 0.21,
        0.72 + rnd() * 0.17,
        t + 0.15,
        0.115,
        0.12,
        0.1,
        [0xff86aa, 0xffc129, white, 0xcc88ed][j % 4],
      );
  }
}
for (let x of [-4, -2.9, 1.55, 3.2, 11.8, 13, 19.85, 21]) flowers(x, -2.37, 10);
function windowFrame(p, x, y, z, w, h) {
  b(p, x, y, z, w + 0.22, h + 0.22, 0.2, white);
  b(p, x, y, z + 0.11, w, h, 0.1, glass);
  for (let a of [-1, 1])
    b(
      p,
      x + a * w * 0.24,
      y + 0.23 * h,
      z + 0.17,
      w * 0.43,
      h * 0.415,
      0.03,
      0x8abace,
    );
  b(p, x, y, z + 0.19, 0.065, h, 0.055, white);
  b(p, x, y, z + 0.19, w, 0.075, 0.055, white);
  b(p, x, y - h * 0.5 - 0.12, z + 0.12, w + 0.36, 0.14, 0.36, white);
}
function house(x, z, color) {
  let q = group(street, x, 0, z);
  b(q, 0, 1.8, -2.6, 6.45, 3.6, 5.15, color);
  for (let j = 0; j < 14; j++)
    b(q, 0, 0.18 + j * 0.25, 0, 6.38, 0.225, 0.07, color, 0.015);
  for (let a of [-1, 1]) {
    b(q, a * 3.13, 1.8, 0.07, 0.17, 3.6, 0.13, white);
    windowFrame(q, a * 1.93, 1.94, 0.11, 1.26, 1.46);
    b(q, a * 1.92, 1.04, 0.29, 1.56, 0.3, 0.38, brown);
    for (let j = 0; j < 8; j++) {
      leaf(q, a * 1.92 + j * 0.17 - 0.6, 1.27, 0.38, 0.17, 0.19, 0.17, green);
      ball(
        q,
        a * 1.92 + j * 0.17 - 0.6,
        1.41,
        0.4,
        0.102,
        0.1,
        0.1,
        j % 2 ? red : gold,
      );
    }
  }
  for (let j = 0; j < 14; j++)
    b(q, 0, 3.49 + j * 0.16, -0.12, 6.45 - j * 0.451, 0.17, 0.25, color);
  for (let a of [-1, 1]) {
    b(q, a * 1.72, 4.53, -2.45, 4.38, 0.22, 6, 0x465978).rotation.z = -a * 0.61;
    b(q, a * 1.72, 4.51, 0.57, 4.48, 0.22, 0.24, white).rotation.z = -a * 0.61;
    for (let j = 0; j < 12; j++)
      b(
        q,
        a * (0.18 + j * 0.295),
        5.7 - j * 0.205,
        -2.43,
        0.355,
        0.1,
        5.84,
        0x53657c,
      ).rotation.z = -a * 0.61;
  }
  windowFrame(q, 0, 4.38, 0.07, 1.02, 1.04);
  b(q, 2.23, 4.69, -2.5, 0.68, 2.09, 0.68, 0xba6040);
  b(q, 2.23, 5.78, -2.5, 0.84, 0.19, 0.84, brown);
  b(q, 0, 0.22, 0.62, 6.58, 0.42, 1.46, white);
  b(q, 0, 0.13, 1.56, 2.03, 0.26, 0.45, 0xe2cbb3);
  for (let a of [-2.93, -1.03, 1.03, 2.93]) {
    b(q, a, 1.75, 1.14, 0.19, 2.87, 0.19, white);
    b(q, a, 0.67, 1.14, 0.31, 0.56, 0.31, white);
  }
  b(q, 0, 3.11, 0.75, 6.86, 0.24, 1.92, 0x53617c).rotation.x = 0.18;
  b(q, 0, 2.96, 1.68, 6.88, 0.18, 0.16, white);
  let door =
    x === 0
      ? item(
          q,
          0,
          1.54,
          0.15,
          "Front door|ˌfrʌnt ˈdɔr|Cửa chính|Let’s head inside.|Mình vào nhà thôi.",
          "door",
        )
      : group(q, 0, 1.54, 0.15);
  b(door, 0, 0, 0, 1.6, 2.4, 0.21, white);
  b(door, 0, 0, 0.14, 1.35, 2.28, 0.13, 0xb74a30);
  b(door, 0, 0.49, 0.23, 0.83, 0.72, 0.055, glass);
  for (let a of [-1, 1])
    b(door, a * 0.284, -0.45, 0.22, 0.49, 0.84, 0.05, 0xa23b26);
  ball(door, 0.49, -0.06, 0.31, 0.089, 0.089, 0.089, gold);
}
house(0, -4.38, 0x81b0da);
house(-12.65, -5, 0xf1bd73);
for (let i = 0; i < 4; i++)
  b(street, 0, 0.02, -2.46 + i * 0.55, 1.75, 0.08, 0.51, 0xe5c7a0);
b(street, -6.78, 0.01, -4, 4.48, 0.08, 7.12, 0xc8b9ac);
let moss = item(
  street,
  -1.96,
  0.24,
  -1.03,
  "Moss|mɔs|Rêu|Moss grows on damp rocks.|Rêu mọc trên những tảng đá ẩm.",
);
leaf(moss, 0, 0, 0, 0.86, 0.59, 0.63, 0x99938c);
for (let j = 0; j < 14; j++)
  leaf(
    moss,
    rnd() - 0.5,
    0.41 + rnd() * 0.1,
    rnd() * 0.42 - 0.16,
    0.255,
    0.16,
    0.193,
    j % 2 ? 0x8ab722 : 0x699622,
  );
let mail = item(
  street,
  1.78,
  0,
  -0.79,
  "Mailbox|ˈmeɪl.bɑːks|Hộp thư|Check the mailbox on your way home.|Trên đường về nhớ kiểm tra hộp thư nhé.",
);
b(mail, 0, 0.66, 0, 0.13, 1.34, 0.15, brown);
b(mail, 0, 1.38, 0, 0.59, 0.55, 0.77, red, 0.14);
b(mail, 0, 1.35, 0.39, 0.45, 0.37, 0.045, 0xab3022);
b(mail, 0, 1.43, 0.43, 0.22, 0.046, 0.05, white);
b(mail, 0.33, 1.61, 0, 0.05, 0.54, 0.05, gold);
b(mail, 0.33, 1.86, 0.12, 0.06, 0.17, 0.28, red);
function vehicle(pickup, x, z) {
  let q = item(
    street,
    x,
    0.04,
    z,
    pickup
      ? "Pickup truck|ˈpɪk.ʌp trʌk|Xe bán tải|Load the boxes into the pickup truck.|Hãy chất các thùng lên xe bán tải."
      : "Car|kɑr|Ô tô|I parked my car across the street.|Tôi đỗ xe bên kia đường.",
  );
  q.rotation.y = pickup ? 0.42 : -1.57;
  let c = pickup ? 0xff8124 : 0x23abbe;
  b(q, 0, 0.72, 0, 2.18, 0.86, 4.32, c, 0.2);
  b(q, 0, 1.49, 0.29, 2, 0.98, pickup ? 1.84 : 2.38, c, 0.2);
  b(q, 0, 1.54, pickup ? 1.2 : 1.47, 1.82, 0.64, 0.07, glass, 0.05);
  for (let a of [-1, 1]) {
    b(q, a, 1.53, 0.28, 0.06, 0.61, pickup ? 1.4 : 1.94, glass);
    b(q, a * 0.79, 0.84, 2.14, 0.41, 0.26, 0.09, cream, 0.05);
    for (let l of [-1, 1]) {
      cyl(q, a * 1.04, 0.45, l * 1.38, 0.465, 0.3, dark).rotation.z = 1.57;
      cyl(q, a * 1.21, 0.45, l * 1.38, 0.255, 0.07, 0xb3bac0).rotation.z = 1.57;
    }
    if (pickup) b(q, a * 0.98, 1.17, -1.36, 0.17, 0.39, 1.65, c);
  }
  b(q, 0, 0.49, 2.18, 2.21, 0.18, 0.17, 0xd5d6d6);
  b(q, 0, 0.84, 2.16, 1.04, 0.4, 0.07, dark);
  for (let y of [0.72, 0.84, 0.96]) b(q, 0, y, 2.22, 1, 0.037, 0.04, metal);
  if (pickup) b(q, 0, 1.16, -2, 0.18 + 1.83, 0.41, 0.17, c);
}
vehicle(true, -6.69, -3.68);
vehicle(false, 9.7, 6.41);
let cafe = item(
  street,
  8.31,
  0,
  -3.61,
  "Coffee shop|ˈkɑː.fi ʃɑːp|Quán cà phê|I’ll meet you at the coffee shop.|Mình sẽ gặp bạn ở quán cà phê.",
);
b(cafe, 0, 2.15, -2.42, 5.84, 4.3, 4.9, 0xc3724b);
b(cafe, 0, 4.3, -2.46, 6.1, 0.3, 5.12, cream);
b(cafe, 0, 3.61, 0.07, 4.14, 0.93, 0.19, 0x663e2a);
for (let i of [-1, 1]) windowFrame(cafe, i * 1.72, 1.45, 0.1, 1.55, 1.92);
b(cafe, 0, 1.26, 0.2, 1.23, 2.52, 0.2, brown);
b(cafe, 0, 1.54, 0.31, 1, 1.84, 0.05, glass);
for (let j = 0; j < 14; j++) {
  let x = j * 0.42 - 2.73,
    c = j % 2 ? red : cream;
  b(cafe, x, 2.83, 0.69, 0.427, 0.12, 1.53, c).rotation.x = 0.32;
  b(cafe, x, 2.46, 1.4, 0.424, 0.41, 0.11, c, 0.052);
}
for (let a of [5.98, 10.58]) {
  cyl(street, a, 0.86, -1.48, 0.56, 0.1, wood);
  cyl(street, a, 0.43, -1.48, 0.069, 0.85, dark);
  cyl(street, a, 1.03, -1.48, 0.12, 0.24, cream);
}
for (let x of [-9.51, 4.24, 12.39, 20.18]) {
  let lamp = group(street, x, 0, -0.65);
  cyl(lamp, 0, 1.6, 0, 0.064, 3.2, glass, 0.1);
  cyl(lamp, 0, 0.23, 0, 0.18, 0.5, glass, 0.24);
  b(lamp, 0, 3.37, 0, 0.43, 0.66, 0.44, 0xffdb77);
  cyl(lamp, 0, 3.81, 0, 0.08, 0.26, glass, 0.46);
  cyl(lamp, 0, 3, 0, 0.36, 0.13, glass);
}
let bench = item(
  street,
  17.83,
  0,
  -2.4,
  "Bench|bentʃ|Ghế dài|Let’s sit on the bench.|Mình ngồi trên ghế dài nhé.",
);
for (let x of [-1, 1]) b(bench, x, 0.4, 0, 0.14, 0.8, 0.67, glass);
for (let y of [0.77, 1.12, 1.41])
  b(
    bench,
    0,
    y,
    y === 0.77 ? 0 : -0.31,
    2.85,
    0.19,
    y === 0.77 ? 0.77 : 0.16,
    wood,
  );
for (let j = 0; j < 100; j++) {
  let x = rnd() * 38 - 13;
  let z = rnd() * 3 - 1;
  leaf(street, x, 0.082, z, 0.083, 0.018, 0.05, j % 2 ? gold : 0xe8802a);
}
function person(p, shirt, hair, cap, skin = 0xffc28b) {
  let q = group(p);
  for (let a of [-1, 1]) {
    b(q, a * 0.169, 0.389, 0, 0.262, 0.63, 0.29, 0x38546a, 0.08);
    b(q, a * 0.17, 0.125, 0.048, 0.307, 0.24, 0.44, brown, 0.085);
    ball(q, a * 0.337, 0.86, 0, 0.126, 0.244, 0.16, shirt);
    ball(q, a * 0.35, 0.66, 0.06, 0.108, 0.136, 0.12, skin);
  }
  b(q, 0, 0.842, 0, 0.61, 0.68, 0.42, shirt, 0.15);
  b(q, 0, 0.881, 0.225, 0.032, 0.56, 0.028, white);
  b(q, 0, 0.93, -0.256, 0.54, 0.53, 0.26, brown, 0.1);
  for (let a of [-1, 1]) b(q, a * 0.197, 1.02, 0.19, 0.066, 0.39, 0.062, brown);
  ball(q, 0, 1.54, -0.06, 0.51, 0.526, 0.463, hair);
  ball(q, 0, 1.498, 0.046, 0.468, 0.45, 0.44, skin);
  for (let a of [-1, 1]) {
    ball(q, a * 0.17, 1.505, 0.458, 0.044, 0.073, 0.036, dark);
    ball(q, a * 0.269, 1.4, 0.401, 0.062, 0.028, 0.023, 0xf48765);
    ball(q, a * 0.444, 1.49, 0.069, 0.082, 0.111, 0.065, skin);
    ball(q, a * 0.23, 1.818, 0.247, 0.245, 0.14, 0.18, hair).rotation.z =
      a * 0.42;
  }
  arc(q, 0, 1.398, 0.476, 0.067, 0.012, brown, Math.PI).rotation.z = Math.PI;
  if (cap) {
    cyl(q, 0, 1.879, 0.04, 0.615, 0.072, cap);
    ball(q, 0, 1.899, 0, 0.467, 0.296, 0.427, cap);
    cyl(q, 0, 1.96, 0, 0.458, 0.099, brown);
  }
  return q;
}
let mia = item(
  street,
  7.55,
  0,
  -0.77,
  "Mia|||Hey there! What can I get you?|Chào bạn! Bạn muốn gọi gì nào?",
  "npc",
);
person(mia, 0x419e87, 0x663718, null, 0xcf8857);
let sam = item(
  street,
  15.53,
  0,
  -0.8,
  "Sam|||Morning! Is that your dog?|Chào buổi sáng! Chó của bạn đấy à?",
  "npc",
);
person(sam, 0x5890ca, dark, 0xf26636);
function puppy(p) {
  let q = group(p);
  let tan = 0xe28433;
  ball(q, 0, 0.37, -0.15, 0.25, 0.247, 0.49, tan);
  ball(q, 0, 0.38, 0.18, 0.214, 0.245, 0.23, white);
  for (let a of [-1, 1]) {
    for (let l of [-1, 1])
      b(
        q,
        0.146 * a,
        0.171,
        -0.154 + l * 0.294,
        0.133,
        0.328,
        0.142,
        white,
        0.055,
      );
    cyl(q, 0.205 * a, 0.872, 0.21, 0.022, 0.37, tan, 0.137).rotation.z =
      -a * 0.21;
  }
  cyl(q, 0, 0.513, 0.18, 0.268, 0.11, red);
  ball(q, 0, 0.702, 0.201, 0.341, 0.313, 0.33, tan);
  for (let a of [-1, 1])
    ball(q, a * 0.142, 0.723, 0.49, 0.035, 0.054, 0.04, dark);
  ball(q, 0, 0.625, 0.483, 0.18, 0.122, 0.133, white);
  ball(q, 0, 0.684, 0.59, 0.061, 0.044, 0.041, dark);
  ball(q, 0, 0.536, 0.575, 0.045, 0.074, 0.022, 0xfa6863);
  ball(q, 0, 0.61, -0.563, 0.103, 0.258, 0.095, white).rotation.x = 0.54;
  return q;
}
const kitchen = new T.Scene();
scene = kitchen;
{
  let k = item(
    scene,
    0.45,
    1.98,
    -2.35,
    "Kettle|ˈket̬.əl|Ấm đun nước|I boiled some water in the kettle.|Tôi đã đun một ít nước trong ấm.",
  );
  const shape = [
    [0, 0],
    [0.41, 0],
    [0.45, 0.04],
    [0.45, 0.18],
    [0.43, 0.32],
    [0.39, 0.42],
    [0.33, 0.5],
    [0.22, 0.56],
    [0, 0.56],
  ];
  mesh(
    k,
    new T.LatheGeometry(
      shape.map((v) => new T.Vector2(...v)),
      56,
    ),
    orange,
    0,
    0,
    0,
  );
  arc(k, 0, 0.04, 0, 0.445, 0.018, metal).rotation.x = Math.PI / 2;
  ball(k, 0, 0.57, 0, 0.235, 0.058, 0.235, orange);
  ball(k, 0, 0.66, 0, 0.07, 0.06, 0.07, dark);
  arc(k, 0, 0.41, 0, 0.37, 0.023, metal, Math.PI);
  arc(k, 0, 0.41, 0, 0.37, 0.058, dark, 2.33).rotation.z = 0.4;
  let sp = group(k, -0.39, 0.38, 0);
  sp.rotation.z = 0.91;
  cyl(sp, 0, 0.09, 0, 0.085, 0.3, metal, 0.13);
  cyl(sp, 0, 0.25, 0, 0.105, 0.055, dark);
  k.rotation.y = 0.3;
  b(scene, 0, -0.16, 0, 8.35, 0.34, 7.35, 0xe2b886, 0.14);
  for (let i = 0; i < 18; i++)
    b(
      scene,
      0,
      0.02,
      i * 0.39 - 3.31,
      8,
      0.055,
      0.387,
      [0xe9b67e, 0xf1c593, 0xeabb88][i % 3],
      0.009,
    );
  function wall(p, w) {
    b(p, 0, 2.58, -0.1, w, 5.3, 0.2, 0xc9d1a7, 0.09).castShadow = false;
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < Math.floor(w / 0.51); i++)
        b(
          p,
          -w / 2 + 0.26 + i * 0.51,
          1.95 + j * 0.32,
          0.025,
          0.504,
          0.315,
          0.06,
          white,
          0.012,
        ).castShadow = false;
  }
  const back = group(scene, 0, 0, -3.5),
    left = group(scene, -4, 0, 0);
  left.rotation.y = Math.PI / 2;
  wall(back, 8.22);
  wall(left, 7.12);
  function cabinet(p, x, z, w) {
    b(p, x, 0.92, z, w, 1.76, 1.54, sage);
    b(p, x, 1.82, z, w + 0.08, 0.14, 1.65, oak, 0.045);
    let n = Math.round(w / 1.2);
    for (let i = 0; i < n; i++) {
      let a = x - w / 2 + (w / n) * (i + 0.5);
      b(p, a, 0.98, z + 0.78, w / n - 0.04, 1.51, 0.07, 0x789362);
      b(p, a, 0.98, z + 0.82, w / n - 0.13, 1.43, 0.05, sage);
      b(p, a, 0.95, z + 0.85, w / n - 0.31, 1.12, 0.04, 0x849f70);
      ball(p, a, 1.55, z + 0.9, 0.07, 0.07, 0.07, gold);
    }
  }
  cabinet(left, 0.51, 0.8, 5.98);
  cabinet(back, 0.04, 0.8, 4.84);
  let oven = item(
    back,
    0.45,
    0.08,
    0.89,
    "Oven|ˈʌv.ən|Lò nướng|The bread is in the oven.|Bánh mì đang ở trong lò nướng.",
  );
  b(oven, 0, 0.93, 0.12, 1.56, 1.74, 1.44, white, 0.075);
  b(oven, 0, 0.79, 0.86, 1.34, 1.06, 0.07, dark, 0.08);
  b(oven, 0, 1.22, 0.94, 1.29, 0.085, 0.09, metal);
  for (let x of [-0.55, -0.19, 0.19, 0.55])
    cyl(oven, x, 1.55, 0.9, 0.09, 0.1, metal).rotation.x = 1.57;
  b(oven, 0, 1.83, 0.12, 1.54, 0.09, 1.35, dark);
  for (let z of [-0.21, 0.48])
    for (let x of [-0.4, 0.4])
      arc(oven, x, 1.89, z, 0.25, 0.035, metal).rotation.x = 1.57;
  let hood = group(back, 0.45, 0, 0.62);
  b(hood, 0, 4.72, -0.22, 0.86, 1, 0.72, 0x819567);
  cyl(hood, 0, 3.93, 0, 0.62, 0.81, 0x99ac83, 1.25).geometry =
    new T.CylinderGeometry(0.62, 1.25, 0.81, 4);
  hood.children[1].rotation.y = 0.785;
  b(hood, 0, 3.5, 0, 1.85, 0.21, 1.78, 0x809364);
  b(hood, 0, 3.51, 0.9, 0.58, 0.06, 0.05, white);
  let fridge = item(
    back,
    3.12,
    0.07,
    1,
    "Fridge|frɪdʒ|Tủ lạnh|Put the milk in the fridge.|Hãy cho sữa vào tủ lạnh.",
  );
  b(fridge, 0, 2, 0, 1.77, 4, 1.83, 0xe2cbaa, 0.14);
  for (let [y, h] of [
    [0.88, 1.72],
    [2.88, 2.21],
  ]) {
    b(fridge, 0, y, 0.93, 1.78, h, 0.33, 0xffebcb, 0.13);
    b(fridge, -0.35, y < 1 ? 1.45 : 2.11, 1.15, 0.71, 0.09, 0.11, metal, 0.04);
  }
  for (let x of [-0.29, 0.39]) {
    let n = group(fridge, x, x > 0 ? 2.83 : 3.32, 1.11);
    n.rotation.z = x * 0.6;
    b(n, 0, 0, 0, 0.49, 0.56, 0.03, white);
    b(n, 0, 0, 0.021, 0.4, 0.35, 0.01, x < 0 ? 0x78b9ce : sage);
    ball(n, 0, 0.24, 0.06, 0.085, 0.085, 0.05, gold);
  }
  let win = item(
    left,
    0.06,
    3.55,
    0.1,
    "Window|ˈwɪn.doʊ|Cửa sổ|Can you open the window?|Bạn mở cửa sổ được không?",
  );
  b(win, 0, 0, 0, 3.02, 2.18, 0.09, 0xb8e7ff).material.emissive.setHex(
    0x455550,
  );
  for (let i = 0; i < 12; i++)
    ball(
      win,
      -1.32 + i * 0.24,
      -0.88,
      0.06,
      0.24,
      0.2 + 0.18 * Math.sin(i) ** 2,
      0.03,
      [0xaccd65, 0x80b751, 0xd6e884][i % 3],
    );
  for (let x of [-1.5, 0, 1.5]) b(win, x, 0, 0.13, 0.1, 2.31, 0.16, white);
  for (let y of [-1.1, 0, 1.1]) b(win, 0, y, 0.14, 3.15, 0.1, 0.16, white);
  b(win, 0, -1.17, 0.2, 3.52, 0.13, 0.45, oak);
  b(win, 0, 1.28, 0.21, 3.77, 0.07, 0.07, wood);
  for (let s of [-1, 1])
    for (let i = 0; i < 5; i++) {
      let a = s * (1.24 + i * 0.116);
      cyl(
        win,
        a,
        0.22,
        0.29,
        0.121,
        1.98,
        i % 2 ? white : 0xf2ad50,
        0.063,
      ).rotation.z = s * 0.08;
      cyl(
        win,
        a + s * 0.08,
        -0.94,
        0.29,
        0.065,
        0.38,
        i % 2 ? white : 0xf2ad50,
        0.12,
      );
    }
  let sink = item(
    left,
    0,
    1.9,
    1.03,
    "Sink|sɪŋk|Bồn rửa|Wash the dishes in the sink.|Hãy rửa bát trong bồn rửa.",
  );
  b(sink, 0, -0.22, 0.1, 1.89, 0.54, 1.34, white, 0.09);
  b(sink, 0, 0.06, 0.12, 1.64, 0.04, 1, 0xb5c6c4);
  for (let x of [-0.88, 0.88]) b(sink, x, 0.09, 0.1, 0.12, 0.11, 1.26, white);
  for (let z of [-0.48, 0.7]) b(sink, 0, 0.09, z, 1.85, 0.11, 0.12, white);
  cyl(sink, 0, 0.31, -0.56, 0.046, 0.59, metal);
  arc(sink, 0, 0.59, -0.35, 0.21, 0.046, metal, Math.PI).rotation.y = 1.57;
  function plant(p, x, y, z, s) {
    let o = group(p, x, y, z);
    o.scale.setScalar(s);
    cyl(o, 0, 0.29, 0, 0.37, 0.58, 0xc78043, 0.28);
    cyl(o, 0, 0.55, 0, 0.4, 0.1, oak);
    cyl(o, 0, 0.61, 0, 0.34, 0.02, dark);
    for (let i = 0; i < 19; i++) {
      let q = group(o, 0, 0.57, 0);
      q.rotation.y = i * 2.4;
      let a = ball(
        q,
        0.24,
        0.24 + (i % 4) * 0.088,
        0,
        0.15,
        0.39,
        0.105,
        [0x609133, 0x97bb39, 0x45793d, 0x799f27][i % 4],
      );
      a.rotation.z = -1.23 + (i % 4) * 0.23;
    }
    return o;
  }
  plant(fridge, 0, 4, 0, 0.79);
  plant(left, 1.99, 1.9, 0.68, 0.76);
  plant(left, -2, 1.9, 0.68, 0.8);
  let pl = item(
    scene,
    -3.17,
    0.06,
    2.98,
    "Plant|plænt|Cây cảnh|Water the plant every morning.|Hãy tưới cây mỗi sáng.",
  );
  plant(pl, 0, 0, 0, 1.25);
  for (let y of [3, 4.04]) b(back, -1.44, y, 0.4, 1.93, 0.13, 0.81, wood);
  plant(back, -0.95, 4.1, 0.4, 0.75);
  let jars = item(
    back,
    -1.9,
    4.1,
    0.43,
    "Jar|dʒɑr|Hũ đựng|The jar is full of sugar.|Hũ đựng đầy đường.",
  );
  cyl(jars, 0, 0.28, 0, 0.255, 0.55, white);
  cyl(jars, 0, 0.57, 0, 0.27, 0.1, wood);
  b(jars, 0, 0.3, 0.25, 0.29, 0.18, 0.02, oak);
  for (let x of [-1.92, -1.1])
    for (let y of [3.18, 3.29, 3.4])
      cyl(back, x, y, 0.44, 0.35, 0.21, white, 0.22);
  plant(back, -1.94, 1.9, 1, 0.75);
  let mug = item(
    back,
    -1.06,
    1.91,
    1.23,
    "Mug|mʌɡ|Ca uống nước|This is my favorite mug.|Đây là chiếc ca yêu thích của tôi.",
  );
  cyl(mug, 0, 0.22, 0, 0.21, 0.44, 0xeb6445);
  cyl(mug, 0, 0.44, 0, 0.18, 0.01, dark);
  arc(mug, 0.22, 0.25, 0, 0.13, 0.035, 0xeb6445);
  let table = group(scene, 0.96, 0, 1.6);
  cabinet(table, 0, 0, 3.46);
  b(table, 0, 1.84, 0, 3.71, 0.17, 2.03, oak, 0.07);
  for (let x of [-0.73, 0.72]) {
    let st =
      x < 0
        ? item(
            table,
            x,
            0.05,
            1.44,
            "Stool|stuːl|Ghế đẩu|Sit on the stool.|Hãy ngồi lên ghế đẩu.",
          )
        : group(table, x, 0.05, 1.44);
    st.userData.id = objects.length - 1;
    for (let j = 0; j < 4; j++) {
      let l = group(st);
      l.rotation.y = j * 1.57 + 0.78;
      cyl(l, 0.32, 0.51, 0, 0.053, 1.06, wood, 0.069).rotation.z = 0.14;
    }
    arc(st, 0, 0.32, 0, 0.35, 0.032, wood).rotation.x = 1.57;
    cyl(st, 0, 1.08, 0, 0.49, 0.15, wood);
    ball(st, 0, 1.19, 0, 0.49, 0.15, 0.49, sage);
  }
  let bowl = item(
    table,
    -0.86,
    1.95,
    0.1,
    "Bowl|boʊl|Cái bát|Fill the bowl with water.|Hãy đổ nước vào bát.",
  );
  cyl(bowl, 0, 0.15, 0, 0.53, 0.31, white, 0.31);
  for (let i = 0; i < 6; i++)
    ball(
      bowl,
      0.29 * Math.sin(i * 1.26),
      i === 5 ? 0.51 : 0.34,
      0.29 * Math.cos(i * 1.26),
      0.18,
      0.18,
      0.18,
      i % 2 ? orange : gold,
    );
  let bread = item(
    table,
    0.83,
    1.95,
    0.02,
    "Bread|bred|Bánh mì|Would you like some bread?|Bạn có muốn ăn bánh mì không?",
  );
  b(bread, 0, 0.06, 0, 1.31, 0.12, 0.94, wood, 0.06);
  for (let i = 0; i < 6; i++) {
    b(bread, -0.4 + i * 0.16, 0.34, 0, 0.18, 0.45, 0.52, 0xbc6824, 0.08);
    b(bread, -0.405 + i * 0.16, 0.34, 0, 0.185, 0.37, 0.43, 0xffd797, 0.08);
  }
  for (let j = 0; j < 14; j++)
    for (let i = 0; i < 5; i++)
      b(
        scene,
        -2.06 + i * 0.25,
        0.07,
        -1.24 + j * 0.25,
        0.25,
        0.025,
        0.25,
        [white, 0xb3b982, white, 0x91a375][(i % 2) + 2 * (j % 2)],
        0,
      );
}
const waterBowl = group(kitchen, 3.27, 0.09, 1.56);
waterBowl.userData.id = objects.findIndex((o) => o.name === "Bowl");
cyl(waterBowl, 0, 0.15, 0, 0.4, 0.29, 0x1e91bc, 0.52);
cyl(waterBowl, 0, 0.298, 0, 0.336, 0.016, 0x154969);
const homeDog = puppy(kitchen);
homeDog.position.set(3.25, 0.07, 0.35);
homeDog.rotation.y = 0.25;
scene = street;
const canvas = $("canvas"),
  ctx = canvas.getContext("2d"),
  pitch = 0.465,
  angle = 0.139,
  cos = Math.cos,
  sin = Math.sin;
function raster(s, w, h, center, scale, az, el) {
  let cam = new T.OrthographicCamera(
    -w / scale / 2,
    w / scale / 2,
    h / scale / 2,
    -h / scale / 2,
    0.01,
    140,
  );
  cam.position.setFromSphericalCoords(54, Math.PI / 2 - el, az).add(center);
  cam.lookAt(center);
  let renderer = software();
  renderer.setSize(w, h);
  renderer.render(s, cam);
  return { canvas: renderer.domElement, cam, scale, w, h };
}
function streetView(target) {
  return raster(target, 3264, 1360, new V(5, 1, 0), 75, angle, pitch);
}
const originalAtlas = streetView(street);
const streetObjectCount = objects.length;
let atlas = originalAtlas,
  districtIndex = -1;
const residents = () => objects.slice(streetObjectCount);
function chapterDone(o) {
  return state.completed.includes(
    "city:staff:" + o.root.userData.employee.join("-"),
  );
}
function travel(index, x = 0) {
  if (index !== -1 && !districts[index]) return;
  closePanel();
  freeze();
  if (index !== districtIndex) {
    // Release the previous district's geometry and pixels before moving on.
    objects.length = streetObjectCount;
    districtIndex = index;
    if (index === -1) {
      scene = street;
      atlas = originalAtlas;
    } else {
      scene = new T.Scene();
      buildScene({
        s: scene,
        index,
        b,
        ball,
        cyl,
        group,
        leaf,
        person,
        T,
        item,
      });
      scene.updateMatrixWorld();
      for (const o of residents()) locate(o);
      atlas = streetView(scene);
      const names = atlas.canvas.getContext("2d");
      names.textBaseline = "middle";
      names.font = "1000 32px Nunito, sans-serif";
      names.fillStyle = "#fff8dc";
      names.textAlign = "center";
      for (const o of residents()) {
        const [, i] = o.root.userData.employee;
        const label = districts[index].staff[i].shop;
        const [x, y] = loc(o.pos.x, -3.1, 3.75);
        names.save();
        names.translate(x, y);
        names.rotate(0.061);
        names.fillText(label, 0, 0, 335);
        names.restore();
      }
    }
  }
  if (index === -1) {
    outside();
    go(x);
  } else {
    indoor = null;
    player.x = -6.95;
    player.z = 0.85;
    player.dir = 0;
    dog.x = player.x + 1.26;
    dog.z = 0.98;
    $("#action").hidden = false;
    $("#keys").hidden = false;
  }
  update();
  draw(performance.now());
}
let indoor;
const sprites = [[], []];
for (let t = 0; t < 2; t++) {
  let world = new T.Scene(),
    o = t ? puppy(world) : person(world, 0xffbe18, 0x532d22, 0xffbd34);
  for (let j = 0; j < 8; j++) {
    o.rotation.y = (j * Math.PI) / 4;
    sprites[t].push(
      raster(world, 164, 212, new V(0, 1, 0), 81, 0, pitch).canvas,
    );
  }
}
let player = { x: 0, z: 0.62, dir: 0 },
  dog = { x: 1.22, z: 0.85, dir: 7 },
  dest = null,
  keys = {},
  pending = null,
  focus = null;
let state = { stage: 0, words: [], completed: [] };
let ready = false,
  online = false,
  username = null,
  profile = "guest",
  cacheKey = "mapleV1";
let chain = Promise.resolve(true),
  syncFailed = false,
  stale = false;
let adventure;
function paused() {
  return !ready || !!document.querySelector("dialog[open]");
}
function freeze() {
  keys = {};
  dest = pending = null;
  hover = null;
}
function unique(strings, length, limit) {
  const seen = new Set(),
    out = [];
  for (const value of strings) {
    if (typeof value !== "string") continue;
    const item = value.trim(),
      id = item.toLowerCase();
    if (
      !item ||
      item.length > length ||
      /[\u0000-\u001f\u007f]/.test(item) ||
      seen.has(id)
    )
      continue;
    seen.add(id);
    out.push(item);
    if (out.length >= limit) break;
  }
  return out;
}
function normalize(save) {
  const list = (v) => (Array.isArray(v) ? v : []);
  return {
    stage: Number.isInteger(save?.stage)
      ? Math.max(0, Math.min(6, save.stage))
      : 0,
    words: unique(list(save?.words), 45, 5000),
    completed: unique(list(save?.completed), 100, 2000),
  };
}
function readLocal() {
  try {
    return JSON.parse(localStorage.getItem(cacheKey));
  } catch {
    return null;
  }
}
function writeLocal(dirty = false) {
  try {
    localStorage.setItem(cacheKey, JSON.stringify({ ...state, dirty }));
  } catch {
    if (!online) toast("Không thể lưu tiến độ trên trình duyệt này.");
  }
}
const tasks = [
  ["Gặp Milo", "Chọn Milo để đeo dây dắt.", "Milo"],
  ["Tìm rêu", "Bấm vào rêu trên đá bên trái hộp thư.", "Moss"],
  ["Ghé quán cà phê", "Hỏi Mia xin nước cho Milo.", "Mia"],
  ["Đến công viên", "Đi sang phải và giới thiệu Milo với Sam.", "Sam"],
  ["Đưa Milo về nhà", "Trở về và mở cửa nhà màu xanh.", "Front door"],
  ["Về tới bếp", "Tìm chiếc bát để cho Milo uống nước.", "Bowl"],
  ["Hoàn thành!", "Bạn và Milo đã về nhà. Mở sổ để ôn từ.", ""],
];
const modal = $("dialog"),
  content = $("#content");
function task() {
  return tasks[state.stage];
}
function update() {
  if (districtIndex >= 0) {
    const employees = residents();
    const n = employees.filter(chapterDone).length;
    $("#location").textContent = districts[districtIndex].name;
    $("#title").textContent = districts[districtIndex].vi;
    $("#goal").textContent =
      n === 4
        ? "Hoàn tất! Mở bản đồ để đi tiếp."
        : "Chọn nhân viên để luyện hội thoại.";
    $("#step").textContent = n + "/4";
    $("#fill").style.width = 25 * n + "%";
    $("#count").textContent = state.words.length;
    $("#leave").hidden = true;
    $("#action span").textContent = n === 4 ? "Bản đồ" : "Gặp NPC";
    return;
  }
  $("#action span").textContent =
    state.stage === 6 ? "Kết quả" : "Đi cùng Milo";
  $("#title").textContent = task()[0];
  $("#goal").textContent = task()[1];
  $("#step").textContent = state.stage + "/6";
  $("#fill").style.width = (state.stage / 6) * 100 + "%";
  $("#count").textContent = state.words.length;
  $("#location").textContent =
    scene === kitchen
      ? "Home · Kitchen"
      : player.x > 13
        ? "Maple Park"
        : player.x > 5
          ? "Maple Café"
          : "Maple Street";
  $("#leave").hidden = scene !== kitchen;
}
function rejectStale() {
  if (stale) return;
  stale = true;
  // A different tab signed in or out. Never post into the new session.
  location.reload();
}
async function fetchBounded(url, opts = {}) {
  const timeout = new AbortController();
  const timer = setTimeout(() => timeout.abort(), 10000);
  try {
    return await fetch(url, {
      cache: "no-store",
      credentials: "same-origin",
      ...opts,
      signal: timeout.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}
const profileHeader = () => ({ "X-Maple-User": username ?? "" });
function persist() {
  update();
  writeLocal(online);
  if (!online || stale) return;
  const body = JSON.stringify(state);
  const request = chain.then(async () => {
    if (stale) return false;
    try {
      const res = await fetchBounded("/api/save", {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...profileHeader() },
        body,
      });
      if (res.status === 409) {
        rejectStale();
        return false;
      }
      if (!res.ok) throw Error();
      syncFailed = false;
      if (chain === request) writeLocal(false);
      return true;
    } catch {
      syncFailed = true;
      toast("Đã lưu trên máy. Chưa đồng bộ được.");
      return false;
    }
  });
  chain = request;
}
async function flush() {
  await chain;
  if (stale) return false;
  if (syncFailed) persist();
  return chain;
}
async function sync() {
  try {
    const mode = await fetchBounded("/mode.txt");
    if (!mode.ok || (await mode.text()).trim() !== "server") {
      state = normalize(readLocal());
      return;
    }
    const me = await fetchBounded("/api/me");
    if (!me.ok) throw Error();
    const data = await me.json();
    if (!(
      data.username === null ||
      (typeof data.username === "string" &&
        /^[a-zA-Z0-9_]{3,24}$/.test(data.username))
    ))
      throw Error();
    username = data.username;
    if (username) {
      profile = "user:" + username.toLowerCase();
      cacheKey += ":" + profile;
    }
    const res = await fetchBounded("/api/save", { headers: profileHeader() });
    if (res.status === 409) {
      rejectStale();
      return;
    }
    if (!res.ok) throw Error();
    const remote = await res.json(),
      cached = readLocal(),
      local = normalize(cached);
    state = normalize(remote);
    // Keep old guest progress. Only include a signed-in account cache for pending retries.
    if (!username || cached?.dirty) {
      state = normalize({
        stage: Math.max(local.stage, state.stage),
        words: [...state.words, ...local.words],
        completed: [...state.completed, ...local.completed],
      });
    }
    online = true;
    if (JSON.stringify(normalize(remote)) !== JSON.stringify(state)) persist();
    else writeLocal();
  } catch {
    online = false;
    state = normalize(readLocal());
    toast("Máy chủ chưa sẵn sàng. Đang dùng dữ liệu lưu trên máy.");
  }
}
async function checkSession() {
  if (!ready || !online || stale) return;
  try {
    const r = await fetchBounded("/api/me");
    if (r.ok && (await r.json()).username !== username) rejectStale();
  } catch {}
}
window.addEventListener("focus", checkSession);
let notice;
function toast(msg) {
  $("#notice").textContent = msg;
  $("#notice").hidden = false;
  clearTimeout(notice);
  notice = setTimeout(() => ($("#notice").hidden = true), 3100);
}
function advance(n) {
  if (n === state.stage) {
    state.stage++;
    persist();
    toast("✓ " + tasks[n][0] + "  ·  " + task()[0]);
  }
}
function project(v, a = atlas) {
  let p = v.clone().project(a.cam);
  return [((1 + p.x) * a.w) / 2, ((1 - p.y) * a.h) / 2];
}
function loc(x, z, y = 0) {
  return project(new V(x, y, z));
}
function world(px, py) {
  let v = new V((px * 2) / atlas.w - 1, 1 - (2 * py) / atlas.h, 0).unproject(
      atlas.cam,
    ),
    d = atlas.cam.getWorldDirection(new V());
  return v.addScaledVector(d, -v.y / d.y);
}
street.updateMatrixWorld();
kitchen.updateMatrixWorld();
function locate(obj) {
  let bounds = new T.Box3().setFromObject(obj.root);
  obj.pos = bounds.getCenter(new V());
  obj.top = bounds.max.y;
  if (obj.name === "Bowl") obj.pos.set(3.27, 0.29, 1.56);
}
for (const obj of objects) locate(obj);
let W,
  H,
  dx,
  dy,
  scale,
  activeMap,
  hover,
  walk = false;
function resize() {
  W = innerWidth;
  H = innerHeight;
  canvas.width = W * devicePixelRatio;
  canvas.height = H * devicePixelRatio;
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
}
resize();
onresize = resize;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function actor(t, u, bob) {
  let [x, y] = loc(u.x, u.z, 0.08);
  ctx.fillStyle = "#42240942";
  ctx.beginPath();
  ctx.ellipse(x, y, t ? 31 : 34, 11, 0, 0, 7);
  ctx.fill();
  ctx.drawImage(
    sprites[t][u.dir],
    x - 76,
    y - 98 - 75 * cos(pitch) - bob,
    152,
    196,
  );
}
function label(text, x, y, c = "#fff9e9", fg = "#422b1b", size = 16) {
  ctx.font = "900 " + size + "px Nunito, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  let w = ctx.measureText(text).width + 24;
  ctx.fillStyle = "#52310630";
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - 15, w, 35, 16);
  ctx.fill();
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - 18, w, 35, 16);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.fillText(text, x, y);
}
const milo = { name: "Milo", kind: "dog" };
function goalObject() {
  return state.stage === 0 ? milo : objects.find((o) => o.name === task()[2]);
}
function draw(t) {
  const home = scene === kitchen;
  activeMap = home ? indoor : atlas;
  let a = activeMap;
  if (home) {
    scale = Math.min(W / a.w, (H * 0.82) / a.h);
    dx = (W - a.w * scale) / 2;
    dy = (H - a.h * scale) / 2;
  } else {
    scale = Math.min(Math.max(W / 1310, H / 805), H / 652, W / 475);
    const [cx, cy] = loc(player.x, player.z);
    dx = clamp(W * 0.48 - cx * scale, W - atlas.w * scale, 0);
    dy = clamp(H * 0.716 - cy * scale, H - atlas.h * scale, 0);
  }
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  ctx.translate(dx, dy);
  ctx.scale(scale, scale);
  ctx.drawImage(a.canvas, 0, 0);
  if (!home) {
    if (districtIndex < 0) {
      let [x, y] = loc(8.31, -3.39, 3.6);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(0.061);
      ctx.font = "1000 37px Nunito";
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff5ca";
      ctx.fillText("MAPLE CAFÉ", 0, 12);
      ctx.restore();
    }
    if (state.stage > 0) {
      let [x, y] = loc(player.x + 0.25, player.z, 0.88),
        [u, v] = loc(dog.x, dog.z, 0.54);
      ctx.strokeStyle = "#6c3e29";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo((x + u) / 2, Math.max(y, v) + 25, u, v);
      ctx.stroke();
    }
    let hop = walk ? Math.abs(sin(t / 108)) * 8 : 0;
    actor(0, player, hop);
    if (districtIndex < 0 || state.stage) actor(1, dog, hop * 0.75);
    if (dest) {
      let [x, y] = loc(dest.x, dest.z);
      ctx.strokeStyle = "white";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(x, y, 15, 7, 0, 0, 7);
      ctx.stroke();
    }
  }
  ctx.restore();
  let target = districtIndex < 0 ? goalObject() : null;
  for (let o of [...objects, milo]) {
    if ((o === milo ? street : o.scene) !== scene) continue;
    let v = o === milo ? new V(dog.x, 1.27, dog.z) : o.pos.clone();
    if (o.name === "Coffee shop") v.set(8.31, 2.4, -2.15);
    if (o.kind === "npc") v.y = o.top + 0.31;
    let [x, y] = project(v, a);
    x = x * scale + dx;
    y = y * scale + dy;
    o.xy = [x, y];
    if (o === target && (x < 26 || x > W - 26 || y < 72 || y > H - 75)) {
      label(
        (x < 26 ? "← " : "") + o.name + (x > W - 26 ? " →" : ""),
        clamp(x, 70, W - 70),
        clamp(y, 120, H - 155),
        "#ffcf4a",
      );
      continue;
    }
    if (
      o === hover ||
      o.kind === "npc" ||
      o === milo ||
      o.kind === "door" ||
      o === target
    ) {
      let name = o.kind === "door" ? "Về nhà" : o.name;
      if (o.root?.userData.employee && chapterDone(o)) name = "✓ " + name;
      label(
        (o === target ? "!  " : "") + name,
        x,
        y,
        o === target ? "#ffcc42" : "#fff9ed",
        "#4a2e1e",
        15,
      );
    } else {
      ctx.fillStyle = "#6b3b233d";
      ctx.beginPath();
      ctx.arc(x, y + 2, 10, 0, 7);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(x, y, 9, 0, 7);
      ctx.fill();
      ctx.fillStyle = "#ef8a19";
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, 7);
      ctx.fill();
    }
  }
}
function go(x, z = 0.55, obj = null) {
  dest = { x: clamp(x, -9.6, 21), z: clamp(z, -0.21, 5.1) };
  pending = obj;
}
function move(u, x, z, d) {
  let dist = Math.hypot(x, z);
  if (dist < 0.015) return;
  u.dir = (Math.round(((Math.atan2(x, z) - angle) * 4) / Math.PI) + 8) % 8;
  let step = Math.min(d, dist);
  u.x += (x * step) / dist;
  u.z += (z * step) / dist;
}
function tick(dt) {
  walk = false;
  if (paused() || scene === kitchen) return;
  let x =
      +(keys.d || keys.arrowright || false) -
      +(keys.a || keys.arrowleft || false),
    z =
      +(keys.s || keys.arrowdown || false) - +(keys.w || keys.arrowup || false);
  if (x || z) {
    pending = dest = null;
  } else if (dest) {
    x = dest.x - player.x;
    z = dest.z - player.z;
    if (Math.hypot(x, z) < 0.08) {
      dest = null;
      let o = pending;
      pending = null;
      if (o) interact(o);
      return;
    }
  }
  if (x || z) {
    walk = true;
    move(player, x, z, dt * 4.2);
    player.x = clamp(player.x, -9.6, 21);
    player.z = clamp(player.z, -0.21, 5.1);
  }
  let ax = player.x - dog.x,
    az = player.z - dog.z;
  if (state.stage && Math.hypot(ax, az) > 1.03)
    move(dog, ax, az, Math.min(dt * 5, Math.hypot(ax, az) - 1.02));
  update();
}
let last = 0;
function frame(t) {
  tick(Math.min((t - last) / 1000, 0.07));
  last = t;
  draw(t);
  requestAnimationFrame(frame);
}
function openPanel(html) {
  keys = {};
  dest = pending = null;
  content.innerHTML = html;
  decorate();
  modal.showModal();
  modal.scrollTop = 0;
}
function closePanel() {
  modal.close();
  keys = {};
}
$("#close").onclick = closePanel;
modal.onclick = (e) => {
  if (e.target === modal && e.clientX < modal.getBoundingClientRect().left)
    closePanel();
};
const extra = [
  {
    name: "Dog",
    ipa: "dɔɡ",
    vi: "Chó",
    line: "I walk my dog every morning.",
    tr: "Tôi dắt chó đi dạo mỗi sáng.",
  },
  {
    name: "Leash",
    ipa: "liːʃ",
    vi: "Dây dắt chó",
    line: "Keep your dog on a leash.",
    tr: "Hãy giữ chó bằng dây dắt.",
  },
];
const lexicon = [...objects.filter((o) => o.kind !== "npc"), ...extra];
const vocabulary = catalog(lexicon);
function addWord(name) {
  if (!state.words.some((n) => n.toLowerCase() === name.toLowerCase())) {
    if (state.words.length === 5000) throw Error("Notebook full");
    state.words.push(name);
    persist();
  }
}
function learn(o) {
  addWord(o.name);
}
function openVocabulary(backToBook = false) {
  freeze();
  if (modal.open) closePanel();
  openStudy({
    entries: vocabulary,
    saved: state.words,
    save: addWord,
    profile,
    onCorrect: (name) => adventure.onWord(name),
    close: backToBook ? book : undefined,
  });
}
function openWriting() {
  freeze();
  if (modal.open) closePanel();
  openCharts({ profile, onCorrect: (id) => adventure.onChart(id) });
}
let sound;
function listen(o) {
  sound?.pause();
  sound = new Audio(
    "voice/" + o.name.toLowerCase().replaceAll(" ", "-") + ".mp3",
  );
  sound.play().catch(() => {
    if ("speechSynthesis" in window) {
      let u = new SpeechSynthesisUtterance(o.name);
      u.lang = "en-US";
      speechSynthesis.speak(u);
    } else toast("Trình duyệt chưa hỗ trợ âm thanh");
  });
}
function card(o, review = false) {
  learn(o);
  if (!review && o.name === "Moss") advance(1);
  let bowl = !review && o.name === "Bowl" && state.stage === 5;
  openPanel(
    '<h2><i data="BookOpen"></i>Sổ từ · Danh từ</h2><div class="row"><h1>' +
      o.name +
      '</h1><button class="sound" id="speak" title="Nghe phát âm"><i data="Volume2"></i> US</button></div><small>/' +
      o.ipa +
      "/</small><p>" +
      o.vi +
      '</p><div class="block">' +
      o.line +
      "<br><small>" +
      o.tr +
      '</small></div><button class="primary" id="ok">' +
      (bowl
        ? "Give Milo some water · Cho Milo uống nước"
        : review
          ? "Trở lại sổ từ"
          : "Đã ghi vào sổ · Tiếp tục") +
      "</button>",
  );
  $("#speak").onclick = () => listen(o);
  $("#ok").onclick = () => {
    closePanel();
    if (bowl) {
      cyl(waterBowl, 0, 0.313, 0, 0.333, 0.025, 0x89daff);
      indoor = null;
      advance(5);
      enter();
      finish();
    } else if (review) book();
  };
}
function finish() {
  openPanel(
    "<h2>🐾 Good job!</h2><p>Milo đã uống nước và nghỉ ngơi ở nhà. Bạn hoàn thành cả 6 bước và đã khám phá " +
      state.words.length +
      ' từ.</p><button class="primary" id="again">Đi dạo lần nữa · Giữ sổ từ</button>',
  );
  $("#again").onclick = () => {
    state.stage = 0;
    if (waterBowl.children.length > 2) waterBowl.remove(waterBowl.children[2]);
    persist();
    outside();
    player.x = 0;
    player.z = 0.62;
    dog.x = 1.22;
    dog.z = 0.85;
    closePanel();
  };
}
function book() {
  const saved = new Set(state.words.map((n) => n.toLowerCase()));
  const entries = lexicon.filter((o) => saved.has(o.name.toLowerCase()));
  openPanel(
    "<h2>Sổ từ · " +
      saved.size +
      "/" +
      vocabulary.length +
      "</h2>" +
      "<small>" +
      (online && !syncFailed ? "Lưu với MySQL" : "Lưu trên trình duyệt") +
      "</small>" +
      '<button class="primary" id="open-all"><i data="GraduationCap"></i>Mở kho từ vựng</button>' +
      "<p>Chọn “Đã lưu” trong kho để ôn sổ từ. Bảng xếp hạng tính số từ đã lưu.</p>" +
      '<small>Dữ liệu từ điển: Từ điển Anh–Việt thichhoc.com (thichhoc-dict), giấy phép CC BY-SA 4.0.<br><a href="https://github.com/thichhoc-org/thichhoc-dict" target="_blank" rel="noopener noreferrer">https://github.com/thichhoc-org/thichhoc-dict</a><br>Nguồn gốc: WordNet 3.1 (Princeton), CMUdict (CMU), Wiktionary.<br>Đã chỉnh sửa dữ liệu. <a href="./ATTRIBUTION.txt" target="_blank" rel="noopener noreferrer">Nguồn và giấy phép</a></small>' +
      '<h3 style="margin-top:16px">Đã gặp ở Maple Street · ' +
      entries.length +
      "/" +
      lexicon.length +
      "</h3>" +
      (entries.length ? "" : "<p>Chọn chấm cam để khám phá từ trên phố.</p>") +
      entries
        .map(
          (o) =>
            '<button class="list">' +
            o.name +
            "<small>" +
            o.vi +
            "</small></button>",
        )
        .join(""),
  );
  $("#open-all").onclick = () => openVocabulary(true);
  content
    .querySelectorAll(".list")
    .forEach((btn, i) => (btn.onclick = () => card(entries[i], true)));
}
$("#book").onclick = book;
$("#study").onclick = () => openVocabulary();
$("#charts").onclick = () => {
  openPanel(
    '<h2>Góc IELTS</h2>' +
    '<button class="list" id="speak-english"><i data="Mic"></i>Speaking<small>Phòng luyện nói →</small></button>' +
    '<button class="list" id="write-english"><i data="ChartNoAxesCombined"></i>Writing<small>Biểu đồ Task 1 →</small></button>'
  );
  $("#write-english").onclick = openWriting;
  $("#speak-english").onclick = () => {
    closePanel();
    openSpeaking({ profile });
  };
};
$("#account").onclick = () => {
  freeze();
  openAccount({ online, username, flush });
};
function outside() {
  scene = street;
  indoor = null;
  hover = null;
  $("#action").hidden = false;
  $("#keys").hidden = false;
  update();
}
$("#leave").onclick = outside;
function enter() {
  homeDog.visible = state.stage > 0;
  if (!indoor)
    indoor = raster(kitchen, 1160, 1010, new V(0, 2.2, 0), 100, 0.73, 0.45);
  scene = kitchen;
  hover = null;
  $("#action").hidden = true;
  $("#keys").hidden = true;
  advance(4);
  update();
}
function chat(o) {
  let bar = o.name === "Mia",
    choices = bar
      ? [
          "Hi, how are you?",
          "Could I get some water for Milo?",
          "Where is the park?",
        ]
      : ["Hi, Sam!", "Yes, this is Milo.", "How do I get home?"];
  openPanel(
    '<h2><i data="MessageCircle"></i>' +
      o.name +
      '</h2><div id="log" aria-live="polite"></div><form><input maxlength="180" placeholder="Gõ câu tiếng Anh…" required><button class="sound" title="Gửi"><i data="ArrowRight"></i></button></form><small>Gợi ý · Hội thoại theo kịch bản</small><br>' +
      choices.map((c) => '<button class="hint">' + c + "</button>").join("") +
      '<button id="bye" class="primary">See you! · Tạm biệt</button>',
  );
  function say(s, v = "", self = false) {
    let p = document.createElement("div");
    p.className = self ? "you" : "block";
    p.textContent = s;
    if (v) {
      let sub = document.createElement("small");
      sub.textContent = v;
      p.append(document.createElement("br"), sub);
    }
    $("#log").append(p);
    $("#log").scrollTop = $("#log").scrollHeight;
  }
  say(o.line, o.tr);
  function reply(t) {
    if (!t.trim()) return;
    say(t, "", true);
    t = t.toLowerCase();
    if (/\b(bye|see you)\b/.test(t))
      say("Have a great day!", "Chúc bạn một ngày vui!");
    else if (/\b(park|direction)\b/.test(t))
      say(
        "The park is just past the café, to the right.",
        "Công viên nằm ngay qua quán, phía bên phải.",
      );
    else if (/\b(home|house)\b/.test(t))
      say(
        "Head left. Look for the blue house.",
        "Đi về bên trái, tìm căn nhà màu xanh.",
      );
    else if (bar && /\bwater\b/.test(t) && !/\b(no|not|don.t)\b/.test(t)) {
      say(
        "Of course! Here’s some water for your dog.",
        "Tất nhiên rồi! Nước cho cún của bạn đây.",
      );
      advance(2);
    } else if (
      !bar &&
      /\bmilo\b/.test(t) &&
      /\b(is|name|called|meet|this|my|he.s|it.s)\b/.test(t)
    ) {
      say(
        "Hi, Milo! What a good dog! Enjoy your walk home.",
        "Chào Milo! Cún ngoan quá! Chúc hai bạn về nhà vui vẻ.",
      );
      advance(3);
    } else if (/\b(hi|hello|hey|morning|how are you)\b/.test(t))
      say(
        bar
          ? "Hi! Doing great. Does your dog need water?"
          : "Hello! What’s your dog’s name?",
        bar ? "Mình khỏe. Cún cần nước không?" : "Cún của bạn tên gì?",
      );
    else if (/thank/.test(t)) say("You’re welcome!", "Không có gì!");
    else if (/coffee|menu/.test(t))
      say(
        bar
          ? "We have iced coffee and muffins."
          : "Try the café down the street.",
        bar
          ? "Quán có cà phê đá và bánh muffin."
          : "Thử quán cà phê ở cuối phố nhé.",
      );
    else
      say(
        "Sorry, could you say that another way?",
        bar
          ? "Thử hỏi xin nước với từ “water”."
          : "Thử giới thiệu Milo với “This is …”.",
      );
  }
  $("form").onsubmit = (e) => {
    e.preventDefault();
    reply($("input").value);
    $("input").value = "";
  };
  content
    .querySelectorAll(".hint")
    .forEach((b) => (b.onclick = () => reply(b.textContent)));
  $("#bye").onclick = closePanel;
}
function interact(o) {
  if (!o) return;
  if (o === milo) {
    learn(extra[0]);
    learn(extra[1]);
    openPanel(
      '<h2>🐶 Milo</h2><p>Let’s go for a walk!</p><small>Mình đi dạo thôi!</small><div class="block">Dog /dɔɡ/ · Chó<br>Leash /liːʃ/ · Dây dắt chó</div><button id="walk" class="primary">' +
        (state.stage
          ? "Pet Milo · Xoa đầu Milo"
          : "Put on the leash · Đeo dây dắt") +
        "</button>",
    );
    $("#walk").onclick = () => {
      closePanel();
      if (state.stage) toast("Milo vẫy đuôi vui vẻ!");
      else advance(0);
    };
    return;
  }
  if (o.kind === "door") {
    learn(o);
    enter();
    return;
  }
  if (o.root?.userData.employee)
    return adventure.talk(...o.root.userData.employee);
  if (o.kind === "npc") chat(o);
  else card(o);
}
function approach(o) {
  if (!o) return;
  if (scene === kitchen) return interact(o);
  let x = o === milo ? dog.x : o.pos.x;
  if (o.kind === "word" || (Math.abs(player.x - x) < 1.55 && player.z < 1.85))
    return interact(o);
  go(x - (o.kind === "npc" ? 0.95 : 0), 0.43, o);
}
function hit(x, y) {
  let candidates = [...objects, milo].filter(
    (o) => (o === milo ? street : o.scene) === scene && o.xy,
  );
  let d = (o) => Math.hypot(o.xy[0] - x, o.xy[1] - y);
  let close = candidates
    .sort((a, b) => d(a) - d(b))
    .find(
      (o) =>
        d(o) < (o.kind === "npc" || o === milo || o.kind === "door" ? 32 : 17),
    );
  if (close) return close;
  if (
    scene === street &&
    Math.hypot(x - milo.xy[0], y - milo.xy[1] - 45 * scale) < 33 * scale
  )
    return milo;
  let a = activeMap,
    ray = new T.Raycaster();
  ray.setFromCamera(
    {
      x: ((x - dx) / scale / a.w) * 2 - 1,
      y: 1 - ((y - dy) / scale / a.h) * 2,
    },
    a.cam,
  );
  let m = ray.intersectObject(scene)[0]?.object;
  while (m && m.userData.id == null) m = m.parent;
  return m ? objects[m.userData.id] : null;
}
canvas.onclick = (e) => {
  let o = hit(e.clientX, e.clientY);
  if (o) approach(o);
  else if (scene === street) {
    let p = world((e.clientX - dx) / scale, (e.clientY - dy) / scale);
    go(p.x, p.z);
  }
};
canvas.onpointermove = (e) => {
  if (e.pointerType === "mouse") {
    hover = hit(e.clientX, e.clientY);
    canvas.style.cursor = hover ? "pointer" : "default";
  }
};
canvas.onpointerleave = () => (hover = null);
function mission() {
  if (districtIndex >= 0) {
    const next = residents().find((o) => !chapterDone(o));
    if (next) approach(next);
    else adventure.openMap();
    return;
  }
  if (state.stage === 1) {
    if (scene === kitchen) outside();
    go(-1.3);
    toast("Tìm lớp màu xanh trên tảng đá cạnh hàng rào.");
    return;
  }
  if (state.stage === 5 && scene === kitchen) {
    toast("Tìm bát màu xanh trên sàn cạnh Milo.");
    return;
  }
  if (state.stage === 6) return finish();
  if (scene === kitchen && state.stage !== 5) outside();
  if (state.stage === 5 && scene !== kitchen)
    return approach(objects.find((o) => o.kind === "door"));
  let o = goalObject();

  approach(o);
}
$("#quest").onclick = $("#action").onclick = mission;
$("#quest").onkeydown = (e) => {
  if (["Enter", " "].includes(e.key)) {
    e.preventDefault();
    mission();
  }
};
$("#map").onclick = () => adventure.openMap();
$("#missions").onclick = () => adventure.openMissions();
$("#help").onclick = () =>
  openPanel(
    "<h2>Cách chơi</h2><p>Đi bằng WASD, phím mũi tên hoặc chạm mặt đường. Phím E tương tác gần bạn. Chọn chấm cam để học từ.</p><p>Bấm thẻ nhiệm vụ để đến mục tiêu. Mở bản đồ để đi xa hoặc về nhà. Chạm cửa nhà xanh để khám phá bếp.</p><p>Dùng Bản đồ để khám phá 12 địa điểm. Nói chuyện với nhân viên và tự điền câu trả lời. Mục Nhiệm vụ ghi nhận kết quả luyện tập.</p><p>Thử tự gõ câu tiếng Anh khi gặp Mia và Sam. Hai nhân vật hiểu một số chủ đề định sẵn. Từ vựng được lưu tự động.</p>",
  );
onkeydown = (e) => {
  if (paused() || e.ctrlKey || e.metaKey) return;
  let k = e.key.toLowerCase();
  keys[k] = true;
  if (k === "e" && !e.repeat) {
    if (scene === kitchen) return mission();
    if (districtIndex >= 0) {
      const closest = residents().sort(
        (a, b) => Math.abs(a.pos.x - player.x) - Math.abs(b.pos.x - player.x),
      )[0];
      return approach(closest);
    }
    let near = [
      milo,
      ...objects.filter((o) => o.kind === "door" || o.kind === "npc"),
    ]
      .map((o) => [
        o,
        Math.hypot(
          player.x - (o === milo ? dog.x : o.pos.x),
          player.z - (o === milo ? dog.z : 0),
        ),
      ])
      .sort((a, b) => a[1] - b[1]);
    let n = near.find(([o, d]) => d < 1.8 && (o !== milo || !state.stage));
    n ? interact(n[0]) : mission();
  }
};
onkeyup = (e) => (keys[e.key.toLowerCase()] = false);
onblur = () => (keys = {});
function clock() {
  let n = Math.floor(performance.now() / 10000) + 540;
  $("#clock").textContent =
    String(Math.floor(n / 60) % 24).padStart(2, "0") +
    ":" +
    String(n % 60).padStart(2, "0");
}
setInterval(clock, 10000);
async function start() {
  decorate();
  await sync();
  if (stale) return;
  adventure = createAdventure({
    state,
    persist,
    travel,
    closePanel,
    openPanel,
    toast,
    openVocabulary: () => openVocabulary(),
    openWriting,
  });
  if (username) {
    $("#account span").textContent =
      username.length > 9 ? username.slice(0, 8) + "…" : username;
    $("#account").title = username + " · Tài khoản và bảng xếp hạng";
  }
  ready = true;
  update();
  $("#loading").hidden = true;
  requestAnimationFrame(frame);
}
start();
