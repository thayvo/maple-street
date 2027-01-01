import { districts, norm, periods } from "./city.js";
import { buildDistrict } from "./districts.js";
const x = [-6, 1, 9, 17];
export function buildScene(options) {
  const { index, s, item, person } = options;
  buildDistrict(options);
  return districts[index].staff.map((m, i) => {
    const root = item(
      s,
      x[i],
      0,
      -0.8,
      m.name + "|||" + m.prompt + "|" + m.role,
      "npc",
    );
    root.userData.employee = [index, i];
    const shirt = [
      0x2b8e81, 0x526cc3, 0xc85b41, 0x88548c, 0xb95e87, 0x445e78, 0x4c9844,
      0xda7331,
    ][(index * 3 + i) % 8];
    const hair = [0x4d271a, 0x2b2223, 0x95532a, 0xd49849, 0x736053][
      (index * 4 + i) % 5
    ];
    const cap =
      [0, 4, 6, 8, 10, 11].includes(index) && i % 2 === 0 ? shirt : null;
    const skin = [0xeab07e, 0xb16f49, 0x825239, 0xffc28b][(i + index) % 4];
    person(root, shirt, hair, cap, skin).scale.setScalar(
      0.93 + 0.035 * ((i * 3 + index) % 4),
    );
    return root;
  });
}
const places = [
  ["Xe bán tải", -6.6],
  ["Nhà riêng", 0],
  ["Maple Café", 7.55],
  ["Maple Park", 15.53],
];
const badges = { d: "Bạn của từ vựng", w: "Người kết nối", m: "Nhà thám hiểm" };
const targets = { d: 3, w: 5, m: 8, c: 5 };
const hints = [
  [
    "M là cỡ nằm giữa small và large.",
    "Hỏi giá bằng How much + are + cụm danh từ số nhiều.",
    "Tiền giảm là 80 × 25%. Lấy giá gốc trừ tiền giảm.",
    "Tìm mã sau Order, yêu cầu đổi hàng và lý do sau because.",
  ],
  [
    "Jordan là tên riêng. Điền họ, tên bộ phận và tầng.",
    "Ghi cả họ tên. Department là phòng ban, start day là ngày bắt đầu.",
    "Điền thiết bị, mã phòng và tình trạng kết nối.",
    "Giờ sau to là giờ hẹn mới.",
  ],
  [
    "Deadline là ngày chốt. Viết số tiền bằng chữ số.",
    "Đổi số tuần sang ngày bằng cách nhân với 7.",
    "Compulsory là bắt buộc, optional là tự chọn.",
    "Dùng danh từ an increase + giới từ chỉ lượng tăng.",
  ],
  [
    "Surname là họ. Tìm thêm ngày và giờ sau at.",
    "Tìm tầng và vật đối diện phòng nha sau opposite.",
    "Đổi giờ chiều tối sang giờ 24 giờ bằng cách cộng 12.",
    "Tìm tính từ đối nghĩa với active.",
  ],
  [
    "Điền mã chuyến bay, thành phố đích và số nhà ga.",
    "Lấy hạn mức hành lý trừ tổng cân nặng hai túi.",
    "Chọn cổng mới sau to.",
    "Ghi màu sắc, tên đồ vật và phương tiện bị bỏ quên đồ.",
  ],
  [
    "Bell là họ. Double là loại phòng. Ghi số đêm và ngày đến.",
    "Tìm địa điểm sau in.",
    "Room chỉ số phòng. Dùng danh từ số nhiều cho đồ cần thêm.",
    "Tiền hai đêm và chỉ một bữa sáng.",
  ],
  [
    "Nhân số pound với đơn giá.",
    "The latter chỉ lựa chọn thứ hai.",
    "Cộng số hộp sữa và số hộp sữa chua.",
    "Tách địa chỉ đường khỏi số căn hộ.",
  ],
  [
    "Điền giới từ chỉ lượng tăng sau động từ increase.",
    "Tính (mức mới − mức đầu) ÷ mức đầu × 100.",
    "Tìm tính từ bắt đầu bằng s mang nghĩa không đổi.",
    "Account cần một giới từ khi diễn tả tỷ trọng.",
  ],
  [
    "Lấy tổng chiều dài trừ quãng đường đã đi.",
    "Danh từ bắt đầu bằng h chỉ môi trường sống.",
    "Báo làm từ giấy. Tìm màu thùng đựng giấy.",
    "Noon là giữa trưa.",
  ],
  [
    "Hai vé người lớn. Trẻ em miễn phí.",
    "Sample size là số người được phỏng vấn.",
    "Đếm số phút từ 11 giờ 15 đến 12 giờ.",
    "Tính tổng rồi chia cho số giá trị.",
  ],
  [
    "So sánh giá hai vé một chiều với một vé khứ hồi.",
    "Chọn sân ga trước instead of.",
    "Cộng thêm hai mươi phút.",
    "Ghi mã tủ, tên đồ gửi và số giờ thuê.",
  ],
  [
    "Chia phí cả năm cho 12.",
    "Dùng phân từ quá khứ của call.",
    "Ghi thứ trong tuần và số làn bơi.",
    "Nhân số vòng mỗi dặm với số dặm cần chạy.",
  ],
];
const stamp = (m) => "city:staff:" + m.id;
const prefix = (k, date) => "city:tick:" + k + ":" + date + ":";
const badgeKey = (k, date) => "city:badge:" + k + ":" + date;
const badgePattern = /^city:badge:([dwm]):(\d{4}-\d{2}(?:-\d{2})?)$/;
function calendar(now) {
  const [d, w, m] = periods(now);
  return { d, w, m, c: m };
}
function counts(keys, dates) {
  const scores = {};
  for (const kind of Object.keys(targets)) {
    const p = prefix(kind, dates[kind]);
    scores[kind] = Math.min(
      targets[kind],
      [...keys].filter((k) => k.startsWith(p)).length,
    );
  }
  return scores;
}
// Preserve unrelated keys and staff stamps. Discard expired task counters
// and cap the badge history to stay well inside the account save budget.
export function recordActivity(previous, type, id, now = new Date()) {
  const dates = calendar(now);
  const current = Object.keys(targets).map((k) => prefix(k, dates[k]));
  const prior = new Set(previous || []);
  const keys = new Set(
    [...prior].filter(
      (k) =>
        !k.startsWith("city:tick:") || current.some((p) => k.startsWith(p)),
    ),
  );
  const earned = [];
  function add(k, token) {
    const key = prefix(k, dates[k]) + token;
    if (token && key.length <= 100 && counts(keys, dates)[k] < targets[k])
      keys.add(key);
  }
  if (type === "word") add("d", norm(id));
  if (type === "chart") add("c", norm(id));
  if (type === "employee") {
    const [d, i] = id.split("-"),
      member = districts[+d]?.staff[+i];
    if (member?.id === id) {
      keys.add(stamp(member));
      add("w", id);
      add("m", d);
    }
  }
  const tally = counts(keys, dates);
  for (const k of ["d", "w", "m"]) {
    const code = badgeKey(k, dates[k]);
    if (
      tally[k] >= targets[k] &&
      (k !== "m" || tally.c >= targets.c) &&
      !keys.has(code)
    ) {
      keys.add(code);
      earned.push(badges[k]);
    }
  }
  const archive = [...keys]
    .filter((k) => badgePattern.test(k))
    .sort((a, b) => b.slice(13).localeCompare(a.slice(13)));
  for (const key of archive.slice(120)) keys.delete(key);
  const completed = [...keys];
  return {
    completed,
    earned,
    tally,
    changed:
      completed.length !== prior.size || completed.some((k) => !prior.has(k)),
  };
}
export function gradeEmployee(member, replies) {
  return member.fields.map((f, j) =>
    f.values.some((v) => norm(v) === norm(String(replies[j] ?? ""))),
  );
}
const style = `<style>
#content .adv form{display:block}
#content .adv label{display:block;margin:10px 0 0;font-size:15px}
#content .adv input{display:block;width:100%;margin:4px 0 0;font-size:16px;padding:9px 12px}
#content .adv input[aria-invalid=true]{border-color:#b54a26;background:#fff4ef}
#content .adv input[readonly]{border-color:#609774;background:#eff8eb;color:#285340}
#content .adv .warn{color:#9b3819}
#content .adv .good{color:#226046}
#content .adv .meter{height:7px;border-radius:10px;background:#eee3ce;margin:6px 0 4px;overflow:hidden}
#content .adv .meter span{display:block;background:#4d9363;height:100%;border-radius:10px}
#content .adv .block{line-height:1.45}
#content .adv .prompt{border-left:4px solid #e7aa3e}
#content .adv .action{margin-top:9px;width:100%;color:#1e654c;background:#e2eedf;font-size:15px}
#content .adv small{font-size:14px;line-height:1.45;display:block}
#content .adv summary{font-weight:900;cursor:pointer;margin-top:10px}
#content .adv .hintbox{font-size:15px;padding:8px 10px;background:#ffebbf;border-radius:10px;margin-top:8px}
#content .adv .serial{font-size:13px;letter-spacing:.06em;color:#226046}
#content .adv button{overflow-wrap:anywhere}
</style>`;
function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function createAdventure({
  state,
  persist,
  travel,
  closePanel,
  openPanel,
  toast,
  openVocabulary,
  openWriting,
}) {
  const player = () => (typeof state === "function" ? state() : state);
  const keys = () => new Set(player().completed || []);
  const $ = (q) => document.querySelector("#content .adv " + q);
  function show(html) {
    openPanel(style + '<div class="adv">' + html + "</div>");
  }
  function navigate(fn) {
    closePanel();
    fn();
  }
  function record(type, id) {
    const p = player(),
      change = recordActivity(p.completed, type, id);
    if (change.changed) {
      p.completed = change.completed;
      persist();
    }
    if (change.earned.length) toast?.("★ " + change.earned.join(" · "));
    return change;
  }
  function openMap() {
    const done = keys();
    show(
      "<h2>Thành phố Maple</h2><small>Chọn một địa điểm rồi bấm vào nhân viên để thực hành. Mỗi nơi có bốn tình huống.</small>" +
        '<div class="hub-tabs">' +
        places
          .map(
            ([name], i) =>
              '<button data-home="' + i + '">' + name + "</button>",
          )
          .join("") +
        "</div>" +
        '<div class="hub-towns">' +
        districts
          .map((d) => {
            const score = d.staff.filter((m) => done.has(stamp(m))).length;
            return (
              '<button data-town="' +
              d.id +
              '">' +
              esc(d.name) +
              "<small>" +
              esc(d.vi) +
              "</small><strong>" +
              (score === 4 ? "✓ " : "") +
              score +
              "/4 tình huống</strong></button>"
            );
          })
          .join("") +
        '</div><button class="primary" data-goals>Thử thách định kỳ</button>',
    );
    places.forEach(
      ([, x], i) =>
        ($('[data-home="' + i + '"]').onclick = () =>
          navigate(() => travel(-1, x))),
    );
    districts.forEach(
      (d) =>
        ($('[data-town="' + d.id + '"]').onclick = () =>
          navigate(() => travel(d.id))),
    );
    $("[data-goals]").onclick = openMissions;
  }
  function openMissions() {
    const done = keys(),
      dates = calendar(new Date()),
      score = counts(done, dates);
    const archive = [...done]
      .map((k) => k.match(badgePattern))
      .filter(Boolean)
      .sort((a, b) => b[2].localeCompare(a[2]));
    const total = districts
      .flatMap((d) => d.staff)
      .filter((m) => done.has(stamp(m))).length;
    function meter(k, label) {
      return (
        '<div class="row"><span>' +
        label +
        "</span><b>" +
        score[k] +
        "/" +
        targets[k] +
        '</b></div><div class="meter"><span style="width:' +
        (100 * score[k]) / targets[k] +
        '%"></span></div>'
      );
    }
    function badge(k, label) {
      return (
        '<small class="serial">' +
        label +
        "</small><b>" +
        (done.has(badgeKey(k, dates[k])) ? "★ " : "☆ ") +
        badges[k] +
        "</b>"
      );
    }
    show(
      "<h2>Thử thách định kỳ</h2><small>Đã hoàn thành " +
        total +
        "/48 tình huống. Mỗi mục chỉ tính một lần trong kỳ theo giờ thiết bị.</small>" +
        '<div class="block">' +
        badge("d", "HÔM NAY · " + dates.d) +
        meter("d", "Trả lời đúng các từ khác nhau") +
        '<button data-vocab class="action">Mở kho từ để luyện</button></div>' +
        '<div class="block">' +
        badge("w", "TUẦN TỪ " + dates.w) +
        meter("w", "Hoàn tất yêu cầu của nhân viên") +
        '<button data-map class="action">Gặp nhân viên</button></div>' +
        '<div class="block">' +
        badge("m", "THÁNG " + dates.m) +
        meter("m", "Làm đúng tại các địa điểm khác nhau") +
        meter("c", "Giải đúng câu hỏi Task 1") +
        '<button data-chart class="action">Luyện đọc biểu đồ</button></div>' +
        "<details><summary>Huy hiệu đã nhận · " +
        archive.length +
        "</summary><small>Giữ tối đa 120 huy hiệu gần nhất.</small>" +
        archive
          .map(
            ([, k, date]) =>
              '<div class="block">★ ' +
              badges[k] +
              "<small>" +
              { d: "Ngày ", w: "Tuần từ ", m: "Tháng " }[k] +
              date +
              "</small></div>",
          )
          .join("") +
        "</details>" +
        '<button class="primary" data-back>Mở bản đồ</button>',
    );
    $("[data-vocab]").onclick = () => navigate(openVocabulary);
    $("[data-chart]").onclick = () => navigate(openWriting);
    $("[data-map]").onclick = openMap;
    $("[data-back]").onclick = openMap;
  }
  function talk(index, i) {
    const district = districts[index],
      member = district?.staff[i];
    if (!member) return;
    const ready = keys().has(stamp(member));
    const heading =
      "<h2>" +
      esc(member.name) +
      " · " +
      esc(member.role) +
      '</h2><small class="serial">' +
      esc(district.name) +
      " / " +
      esc(member.shop) +
      "</small>";
    show(
      heading +
        '<div class="block prompt" lang="en">' +
        esc(member.prompt) +
        "</div>" +
        "<small>" +
        (ready
          ? "✓ Đã hoàn thành trước đây. Có thể luyện lại cho kỳ mới. "
          : "") +
        "Điền bằng tiếng Anh theo đề. Chỉ dùng dữ kiện giả định trong tình huống.</small>" +
        '<form autocomplete="off" novalidate>' +
        member.fields
          .map(
            (f, n) =>
              '<label for="ms-field-' +
              n +
              '">' +
              esc(f.label) +
              '</label><input id="ms-field-' +
              n +
              '" autocomplete="off" maxlength="96" lang="en" required aria-describedby="ms-note-' +
              n +
              '"><small id="ms-note-' +
              n +
              '"></small>',
          )
          .join("") +
        '<div data-result role="status"></div><button class="primary" type="submit">Gửi câu trả lời</button></form>' +
        '<button data-hint class="hint" aria-expanded="false">Gợi ý</button><button class="hint" data-close>Để sau</button>' +
        '<div data-explain class="hintbox" hidden>' +
        esc(hints[index][i]) +
        "</div>",
    );
    const inputs = member.fields.map((_, n) => $("#ms-field-" + n));
    const hint = $("[data-hint]"),
      box = $("[data-explain]");
    hint.onclick = () => {
      box.hidden = !box.hidden;
      hint.setAttribute("aria-expanded", String(!box.hidden));
      hint.textContent = box.hidden ? "Gợi ý" : "Ẩn gợi ý";
    };
    $("[data-close]").onclick = closePanel;
    let tries = 0;
    $("form").onsubmit = (e) => {
      e.preventDefault();
      const verdict = gradeEmployee(
        member,
        inputs.map((el) => el.value),
      );
      tries++;
      verdict.forEach((ok, n) => {
        const el = inputs[n],
          note = $("#ms-note-" + n);
        el.readOnly = ok;
        el.setAttribute("aria-invalid", String(!ok));
        note.className = ok ? "good" : "warn";
        note.textContent = ok
          ? "✓ Đúng"
          : !el.value.trim()
            ? "Điền thông tin còn thiếu."
            : tries < 2
              ? "Chưa đúng. Kiểm tra lại dữ kiện."
              : "Thử viết “" + member.fields[n].values[0] + "”.";
      });
      if (verdict.includes(false)) {
        $("[data-result]").innerHTML =
          '<div class="hintbox">' + esc(hints[index][i]) + "</div>";
        $("button[type=submit]").textContent = "Sửa rồi gửi lại";
        inputs[verdict.indexOf(false)].focus();
        return;
      }
      const { earned, tally } = record("employee", member.id);
      show(
        heading +
          '<div class="block good"><b>✓ Hoàn thành sau ' +
          tries +
          " lần gửi</b>" +
          member.fields
            .map(
              (f) => "<p>" + esc(f.label) + " · " + esc(f.values[0]) + "</p>",
            )
            .join("") +
          "</div>" +
          "<small>Tuần này · " +
          tally.w +
          "/5 nhân viên. Tháng này · " +
          tally.m +
          "/8 địa điểm đã đạt.</small>" +
          earned.map((b) => '<p class="good">★ ' + b + "</p>").join("") +
          '<button class="primary" data-continue>Tiếp tục đi bộ</button><button class="action" data-score>Xem thử thách</button>',
      );
      $("[data-continue]").onclick = closePanel;
      $("[data-score]").onclick = openMissions;
    };
  }
  return {
    openMap,
    openMissions,
    talk,
    onWord: (name) => record("word", name),
    onChart: (id) => record("chart", id),
  };
}
