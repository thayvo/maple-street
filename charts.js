// Fictional mini-datasets for guided Task 1 practice. Each answer is grounded
// in a displayed figure. Keep question IDs stable across copy edits.
const years = [2021, 2022, 2023, 2024, 2025];
const earnings = [15, 18, 18, 24, 30];
const routes = [
  ["Bus", 60],
  ["Rail", 45],
  ["Ferry", 15],
];
const modes = [
  ["Bus", 40],
  ["Car", 30],
  ["Bicycle", 20],
  ["On foot", 10],
];
const courses = [
  ["Science", 40, 55],
  ["Arts", 35, 25],
  ["Business", 25, 20],
];
const colors = ["#206a54", "#d57a30", "#5267a6", "#a64959"];
const guestKey = "maple.charts.v1";
const options = [
  {
    title: "Biểu đồ đường",
    heading: "Average monthly salary",
    unit: "Lương bình quân tháng · triệu VND",
    alt: years.map((year, i) => year + " — " + earnings[i]).join(", "),
    chart: line,
    questions: [
      [
        "salary-by",
        "Between 2021 and 2025, the average monthly salary increased ___ VND 15 million.",
        "Chọn giới từ chỉ mức tăng.",
        ["by", "to", "from"],
        "Lương tăng thêm 15 triệu đồng mỗi tháng.",
        "30 − 15 = 15. Động từ increase đi với by khi theo sau là lượng thay đổi. To sẽ chỉ mức cuối.",
      ],
      [
        "salary-to",
        "The average monthly salary rose ___ VND 30 million in 2025.",
        "Điền giới từ chỉ giá trị cuối.",
        ["to", "by", "at"],
        "Năm 2025, mức lương bình quân tháng tăng lên 30 triệu đồng.",
        "Điểm cuối là 30. Dùng rise to + mức đạt được. Rise by 30 million sẽ có nghĩa là tăng thêm 30 triệu.",
      ],
      [
        "salary-from",
        "From 2023 to 2024, the monthly figure rose ___.",
        "Chọn cả mức đầu và mức cuối.",
        [
          "from 18 to 24 million VND",
          "from 15 to 24 million VND",
          "from 18 to 30 million VND",
        ],
        "Từ 2023 đến 2024, mức lương tháng tăng từ 18 lên 24 triệu đồng.",
        "Đọc đúng hai mốc 2023 và 2024. Trong cấu trúc from A to B, A là giá trị đầu, B là giá trị cuối.",
      ],
      [
        "salary-of",
        "There was an increase ___ VND 6 million in the average monthly salary from 2024 to 2025.",
        "Chọn giới từ đi sau danh từ increase.",
        ["of", "by", "at"],
        "Từ 2024 đến 2025, mức lương bình quân tháng tăng thêm 6 triệu đồng.",
        "30 − 24 = 6. Với danh từ, dùng an increase of + lượng tăng. Với động từ, viết the salary increased by VND 6 million.",
      ],
    ],
  },
  {
    title: "Biểu đồ cột",
    heading: "Passenger trips in June",
    unit: "Lượt hành khách trong tháng Sáu · nghìn lượt",
    alt: routes.map(([k, v]) => k + " — " + v).join(", "),
    chart: bars,
    questions: [
      [
        "trips-difference",
        "The number of bus trips exceeded that of rail trips ___ 15,000.",
        "Điền giới từ chỉ phần chênh lệch.",
        ["by", "of", "to"],
        "Số lượt đi xe buýt nhiều hơn số lượt đi tàu 15.000 lượt.",
        "60.000 − 45.000 = 15.000. Cấu trúc A exceeds B by X chỉ mức A nhiều hơn B.",
      ],
      [
        "trips-ratio",
        "There were ___ as many rail trips as ferry trips.",
        "So sánh theo số lần.",
        ["three times", "twice", "four times"],
        "Số lượt đi tàu gấp ba lần số lượt đi phà.",
        "45.000 ÷ 15.000 = 3. So sánh số lượng đếm được bằng three times as many … as.",
      ],
      [
        "trips-respectively",
        "Rail and ferry services recorded ___ trips, respectively.",
        "Ghép số liệu theo thứ tự được nhắc đến.",
        ["45,000 and 15,000", "15,000 and 45,000", "60,000 and 15,000"],
        "Tàu và phà lần lượt ghi nhận 45.000 và 15.000 lượt đi.",
        "Respectively giữ nguyên thứ tự. Rail đứng trước nên số đầu là 45.000. Trục ghi nghìn lượt.",
      ],
    ],
  },
  {
    title: "Biểu đồ tròn",
    heading: "Main way of getting to work",
    unit: "Phương tiện đi làm chính · tỷ lệ người trả lời",
    alt: modes.map(([k, v]) => k + " — " + v + "%").join(", "),
    chart: pie,
    questions: [
      [
        "mode-account",
        "Bus users accounted ___ 40% of respondents.",
        "Chọn giới từ trong cụm mang nghĩa chiếm tỷ lệ.",
        ["for", "of", "to"],
        "Người đi xe buýt chiếm 40% số người trả lời.",
        "Account for + tỷ lệ diễn đạt phần đóng góp vào tổng số. 40% là nhóm lớn nhất nhưng chưa chiếm đa số tuyệt đối.",
      ],
      [
        "mode-fraction",
        "What proportion of respondents cycled to work?",
        "Diễn đạt tỷ lệ người đi xe đạp dưới dạng phân số.",
        ["One fifth", "One quarter", "One tenth"],
        "Một phần năm số người trả lời đi làm bằng xe đạp.",
        "20% = 20/100 = 1/5. One quarter là 25%, còn one tenth là 10%.",
      ],
      [
        "mode-combined",
        "The combined share of walking and cycling was ___ the share of car travel.",
        "So sánh hai nhóm gộp với nhóm đi ô tô.",
        ["equal to", "twice", "half"],
        "Tổng tỷ lệ đi bộ và đi xe đạp bằng tỷ lệ đi ô tô.",
        "10% + 20% = 30%. Ô tô cũng chiếm 30%, nên dùng equal to.",
      ],
    ],
  },
  {
    title: "Bảng số liệu",
    heading: "Students by field of study",
    unit: "Cơ cấu sinh viên theo ngành · % từng năm",
    chart: table,
    questions: [
      [
        "study-points",
        "The proportion of science students rose from 40% to 55%, a gain of ___.",
        "Phân biệt phần trăm với điểm phần trăm.",
        ["15 percentage points", "15 percent", "55 percentage points"],
        "Tỷ lệ sinh viên khoa học tăng 15 điểm phần trăm.",
        "55% − 40% = 15 điểm phần trăm. Mức tăng tương đối là 15 ÷ 40 × 100 = 37,5%, nên viết 15 percent sẽ sai.",
      ],
      [
        "study-relative",
        "Relative to its 2020 value, the share of business students fell by ___.",
        "Tính mức giảm tương đối so với tỷ lệ ban đầu.",
        ["20%", "5%", "25%"],
        "So với năm 2020, tỷ trọng sinh viên kinh doanh giảm 20%.",
        "Mức giảm là 25 − 20 = 5 điểm phần trăm. Chia 5 cho mức gốc 25 rồi nhân 100 được 20%.",
      ],
      [
        "study-overview",
        "Which overview is supported by the table?",
        "Chọn nhận định khái quát có căn cứ.",
        [
          "Science had the largest share in both years.",
          "The share of arts students rose.",
          "The total number of students doubled.",
        ],
        "Khoa học chiếm tỷ trọng cao nhất trong cả hai năm.",
        "40% và 55% đều đứng đầu cột tương ứng. Arts giảm từ 35% xuống 25%. Bảng chỉ có tỷ lệ nên không suy ra được tổng số sinh viên.",
      ],
    ],
  },
];

function plot(alt, content) {
  return (
    '<svg viewBox="0 0 360 238" role="img" aria-label="' +
    alt +
    '" style="width:100%;height:auto;display:block" fill="#574933" font-size="13" font-weight="800">' +
    content +
    "</svg>"
  );
}
function grid(ticks, y) {
  return ticks
    .map(
      (v) =>
        '<path stroke="#d8dfd7" stroke-dasharray="' +
        (v ? "4 3" : "0") +
        '" d="M40 ' +
        y(v) +
        'H342"/><text x="30" y="' +
        (y(v) + 4) +
        '" text-anchor="end">' +
        v +
        "</text>",
    )
    .join("");
}
function line(alt) {
  const x = (i) => 56 + i * 67,
    y = (v) => 202 - v * 5.6;
  const path = earnings.map((v, i) => x(i) + "," + y(v)).join(" ");
  return plot(
    alt,
    grid([0, 5, 10, 15, 20, 25, 30], y) +
      '<polygon points="56,202 ' +
      path +
      ' 324,202" fill="#d7ecdf" opacity=".7"/><polyline points="' +
      path +
      '" fill="none" stroke="#206a54" stroke-width="4" stroke-linejoin="round"/>' +
      earnings
        .map(
          (v, i) =>
            '<g text-anchor="middle"><circle cx="' +
            x(i) +
            '" cy="' +
            y(v) +
            '" r="5.5" fill="#fff" stroke="#206a54" stroke-width="3"/><text x="' +
            x(i) +
            '" y="' +
            (y(v) - 12) +
            '">' +
            v +
            '</text><text x="' +
            x(i) +
            '" y="226">' +
            years[i] +
            "</text></g>",
        )
        .join(""),
  );
}
function bars(alt) {
  const y = (v) => 202 - v * 2.8;
  return plot(
    alt,
    grid([0, 15, 30, 45, 60], y) +
      routes
        .map(([k, v], i) => {
          const x = 96 + i * 96;
          return (
            '<g text-anchor="middle"><rect x="' +
            (x - 28) +
            '" y="' +
            y(v) +
            '" width="56" height="' +
            (202 - y(v)) +
            '" rx="5" fill="' +
            colors[i] +
            '"/><text x="' +
            x +
            '" y="' +
            (y(v) - 10) +
            '">' +
            v +
            '</text><text x="' +
            x +
            '" y="226">' +
            k +
            "</text></g>"
          );
        })
        .join(""),
  );
}
function pie(alt) {
  let start = 0;
  const pt = (v) =>
    [
      104 + 93 * Math.sin((v * Math.PI) / 50),
      119 - 93 * Math.cos((v * Math.PI) / 50),
    ].join(" ");
  return plot(
    alt,
    modes
      .map(([k, v], i) => {
        const path =
          "M104 119 L" + pt(start) + " A93 93 0 0 1 " + pt(start + v) + " Z";
        start += v;
        return (
          '<path d="' +
          path +
          '" fill="' +
          colors[i] +
          '" stroke="white" stroke-width="2"/><circle cx="216" cy="' +
          (55 + i * 42) +
          '" r="6" fill="' +
          colors[i] +
          '"/><text x="230" y="' +
          (60 + i * 42) +
          '">' +
          k +
          '</text><text x="355" y="' +
          (60 + i * 42) +
          '" text-anchor="end">' +
          v +
          "%</text>"
        );
      })
      .join(""),
  );
}
function table() {
  return (
    "<table><thead><tr><th>Field</th><th>2020</th><th>2025</th></tr></thead><tbody>" +
    courses
      .map(
        ([k, v, w]) =>
          '<tr><th scope="row">' +
          k +
          "</th><td>" +
          v +
          "%</td><td>" +
          w +
          "%</td></tr>",
      )
      .join("") +
    "</tbody></table>"
  );
}
const all = options.flatMap((section, group) =>
  section.questions.map(([id, en, vi, answers, tr, why]) => ({
    id,
    en,
    vi,
    answers,
    tr,
    why,
    group,
  })),
);
const css = `
dialog.ms-chart {box-sizing:border-box;padding:0;border:2px solid #fff4d2;background:#fff7e8;color:#452f20;width:min(960px,96vw);max-height:92dvh;overflow:auto;overscroll-behavior:contain;border-radius:24px;box-shadow:0 16px 60px #251b1250;text-align:left;font:700 16px/1.45 Nunito,system-ui,sans-serif;user-select:text}
.ms-chart::backdrop{background:#27211780;backdrop-filter:blur(4px)}
.ms-chart *{box-sizing:border-box}
.ms-chart button{display:inline-flex;cursor:pointer;align-items:center;justify-content:center;text-align:left;border:1px solid #e8d5b8;padding:10px 13px;gap:8px;color:#533a23;background:#fffdf8;font:800 15px/1.35 Nunito,system-ui,sans-serif;border-radius:14px;transition:none;transform:none}
.ms-chart button:focus-visible{outline:3px solid #386ba2;outline-offset:2px}
.ms-chart button:disabled{cursor:default;opacity:1}
.ms-chart button:not(:disabled):hover{filter:brightness(.96)}
.ms-chart button.primary-chart,.ms-chart button[aria-current="true"]{color:#fff;background:#246247;border-color:#246247}
.ms-chart .heading-chart{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:17px 21px 10px}
.ms-chart .heading-chart b{display:block;font-size:22px;font-weight:1000;letter-spacing:-.5px}
.ms-chart .heading-chart small{font-size:14px;color:#805831}
.ms-chart .groups-chart{display:flex;gap:6px;flex-wrap:wrap;padding:4px 20px 14px}
.ms-chart .groups-chart button{flex:1 0 auto;font-size:14px;padding:8px 9px}
.ms-chart .grid-chart{display:grid;grid-template-columns:1fr 1.08fr;align-items:start;gap:22px;padding:17px 21px 22px;border-top:1px solid #eddabd}
.ms-chart .fig-chart{border-radius:18px;padding:18px 14px 12px;background:white;border:1px solid #eddabd}
.ms-chart .fig-chart b{font-weight:950;font-size:18px;display:block}
.ms-chart .fig-chart small,.ms-chart .caption-chart{font-size:14px;color:#82603b;display:block;}
.ms-chart .fig-chart svg{margin:8px auto 0;max-height:285px}
.ms-chart table{border-collapse:collapse;width:100%;margin:18px 0;text-align:left}
.ms-chart td,.ms-chart th{padding:12px 8px;border-bottom:1px solid #dfded6}
.ms-chart thead{background:#e1f1e6;color:#18533e}
.ms-chart .tag-chart{font-size:14px;color:#27674f;font-weight:950}
.ms-chart .q-chart{font-size:20px;font-weight:950;margin:6px 0;line-height:1.34}
.ms-chart .answers-chart{display:grid;gap:7px;margin:15px 0}
.ms-chart .answers-chart button{justify-content:flex-start;font-size:16px}
.ms-chart .answers-chart span{display:inline-block;font-size:13px;padding:3px 7px;border-radius:8px;background:#f9e9ce}
.ms-chart .answers-chart .wrong-chart,.ms-chart .warn-chart{background:#fde5d9;color:#89351b;border-color:#cc6d4c}
.ms-chart .answers-chart .right-chart,.ms-chart .ok-chart{background:#dff2de;color:#145338;border-color:#6ca889}
.ms-chart .feedback-chart{padding:12px 14px;border-radius:13px;font-size:15px;margin:9px 0}
.ms-chart .feedback-chart b{display:block;margin-bottom:4px}
.ms-chart .finish-chart{padding:18px 24px 28px}
.ms-chart .foot-chart{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap}
@media(max-width:740px){
.ms-chart .grid-chart{display:block;padding:10px 14px 18px}
.ms-chart .fig-chart{padding:10px 12px;margin-bottom:12px}
.ms-chart .fig-chart svg{max-height:205px}
.ms-chart .groups-chart{display:grid;grid-template-columns:1fr 1fr;padding:4px 14px 8px}
.ms-chart .groups-chart button{font-size:13px;padding:7px 5px}
.ms-chart .heading-chart{padding:10px 14px}
.ms-chart .heading-chart b{font-size:19px}
.ms-chart .heading-chart small,.ms-chart .fig-chart small{font-size:13px}
.ms-chart .q-chart{font-size:18px}
}
`;

export function openCharts({ onCorrect, profile="guest" } = {}) {
  const storageKey=profile==="guest"?guestKey:guestKey+":"+String(profile).toLowerCase();
  if (document.querySelector("dialog.ms-chart[open]")) return;
  const dialog = document.createElement("dialog");
  dialog.className = "ms-chart";
  dialog.setAttribute("aria-label", "Luyện IELTS Writing Task 1");
  document.body.append(dialog);
  dialog.addEventListener("close", () => dialog.remove(), { once: true });
  let progress = {};
  try {
    progress = JSON.parse(localStorage.getItem(storageKey)) || {};
  } catch {}
  function validSet(key) {
    const valid = Array.isArray(progress[key]) ? progress[key] : [];
    return new Set(all.filter((q) => valid.includes(q.id)).map((q) => q.id));
  }
  let solved = validSet("solved"),
    missed = validSet("missed");
  let index = all.findIndex((q) => !solved.has(q.id));
  function persist() {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ solved: [...solved], missed: [...missed] }),
      );
    } catch {}
  }
  function choose(i) {
    index = i;
    render();
    dialog.scrollTop = 0;
    dialog
      .querySelector(".q-chart, .finish-chart")
      ?.focus({ preventScroll: true });
  }
  function next() {
    if (solved.size === all.length) return choose(-1);
    let n = (index + 1) % all.length;
    while (solved.has(all[n].id)) n = (n + 1) % all.length;
    choose(n);
  }
  function render() {
    const q = all[index],
      section = q && options[q.group];
    dialog.innerHTML =
      "<style>" +
      css +
      '</style><div class="heading-chart"><div><b>IELTS Writing · Task 1</b><small>Đã giải ' +
      solved.size +
      "/" +
      all.length +
      ' câu · Số liệu minh họa</small></div><button type="button" data-close aria-label="Đóng bài tập">✕</button></div>' +
      '<div class="groups-chart">' +
      options
        .map((opt, i) => {
          const count = opt.questions.filter(([id]) => solved.has(id)).length;
          return (
            '<button type="button" aria-current="' +
            (q?.group === i) +
            '">' +
            opt.title +
            " · " +
            count +
            "/" +
            opt.questions.length +
            "</button>"
          );
        })
        .join("") +
      "</div><div data-area></div>";
    const target = dialog.querySelector("[data-area]");
    dialog.querySelector("[data-close]").onclick = () => dialog.close();
    dialog.querySelectorAll(".groups-chart button").forEach(
      (b, i) =>
        (b.onclick = () => {
          const n = all.findIndex((x) => x.group === i && !solved.has(x.id));
          choose(n < 0 ? all.findIndex((x) => x.group === i) : n);
        }),
    );
    if (!q) {
      target.innerHTML =
        '<div class="finish-chart" tabindex="-1"><b>Hoàn thành cả ' +
        all.length +
        " câu!</b><p>Bạn đúng ngay lần đầu " +
        (all.length - missed.size) +
        "/" +
        all.length +
        " câu.</p>" +
        (missed.size
          ? "<p>Cần ôn thêm</p><ul>" +
            all
              .filter((x) => missed.has(x.id))
              .map((x) => "<li>" + x.vi + "</li>")
              .join("") +
            "</ul>"
          : "") +
        '<div class="foot-chart">' +
        (missed.size
          ? "<button data-retry>Ôn lại " + missed.size + " câu sai</button>"
          : "") +
        '<button class="primary-chart" data-restart>Luyện lại từ đầu</button></div></div>';
      const retry = target.querySelector("[data-retry]");
      if (retry)
        retry.onclick = () => {
          for (const id of missed) solved.delete(id);
          persist();
          choose(all.findIndex((x) => missed.has(x.id)));
        };
      target.querySelector("[data-restart]").onclick = () => {
        solved.clear();
        missed.clear();
        persist();
        choose(0);
      };
      return;
    }
    const complete = solved.has(q.id);
    const choices = [...q.answers];
    for (let i = choices.length - 1; i > 0; i--) {
      const t = Math.floor(Math.random() * (i + 1));
      [choices[i], choices[t]] = [choices[t], choices[i]];
    }
    target.innerHTML =
      '<div class="grid-chart"><div class="fig-chart"><b>' +
      section.heading +
      "</b><small>" +
      section.unit +
      "</small>" +
      section.chart(section.alt) +
      "</div>" +
      '<div><div class="tag-chart">Câu ' +
      (index + 1) +
      " / " +
      all.length +
      '</div><div class="q-chart" tabindex="-1">' +
      q.en +
      '</div><div class="caption-chart">' +
      q.vi +
      "</div>" +
      '<div class="answers-chart">' +
      choices
        .map(
          (a, i) =>
            "<button><span>" +
            String.fromCharCode(65 + i) +
            "</span>" +
            a +
            "</button>",
        )
        .join("") +
      "</div>" +
      '<div aria-live="polite" data-feedback></div><div class="foot-chart"><button data-prev>← Câu trước</button><button class="primary-chart" data-next>Câu tiếp →</button></div></div></div>';
    const prev = target.querySelector("[data-prev]"),
      advance = target.querySelector("[data-next]");
    const feedback = target.querySelector("[data-feedback]");
    const buttons = [...target.querySelectorAll(".answers-chart button")];
    prev.style.visibility = index === 0 ? "hidden" : "visible";
    prev.onclick = () => choose(index - 1);
    advance.style.visibility = "hidden";
    function success() {
      buttons.forEach((b, i) => {
        b.disabled = true;
        if (choices[i] === q.answers[0]) b.className = "right-chart";
      });
      feedback.innerHTML =
        '<div class="feedback-chart ok-chart"><b>✓ ' +
        q.tr +
        "</b>" +
        q.why +
        "</div>";
      advance.style.visibility = "visible";
      if (complete && index + 1 < all.length) {
        advance.onclick = () => choose(index + 1);
        return;
      }
      if (solved.size === all.length) advance.textContent = "Xem kết quả";
      advance.onclick = next;
    }
    if (complete) {
      success();
      return;
    }
    buttons.forEach(
      (b, i) =>
        (b.onclick = () => {
          if (choices[i] !== q.answers[0]) {
            missed.add(q.id);
            persist();
            b.disabled = true;
            b.className = "wrong-chart";
            feedback.innerHTML =
              '<div class="feedback-chart warn-chart"><b>Chưa khớp. Thử lại nhé!</b>' +
              q.why +
              "</div>";
          } else {
            solved.add(q.id);
            persist();
            success();
            onCorrect?.(q.id);
          }
          advance.scrollIntoView({ block: "nearest" });
        }),
    );
  }
  dialog.addEventListener("keydown", (event) => event.stopPropagation());
  render();
  dialog.showModal();
}
