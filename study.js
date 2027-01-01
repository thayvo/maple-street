import {
  BookOpen,
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  Volume2,
  Search,
  X,
  Check,
  GraduationCap,
  RotateCcw,
  createElement,
} from "lucide";

const PAGE_SIZE = 12;
const QUIZ_SIZE = 10;
const PROGRESS_KEY = "mapleStudyV1";

const css = `
.ms-study{padding:0;width:min(930px,96vw);height:min(805px,92dvh);max-height:94dvh;overflow:hidden;overscroll-behavior:contain}
.ms-study[open],.ms-study .ms-pane:not([hidden]){display:flex;flex-direction:column;min-height:0}
.ms-study .ms-pane{flex:1}
.ms-study :is(button,select,input){font:800 15px Nunito,sans-serif;min-height:40px;padding:8px 13px;border-radius:13px;color:inherit;line-height:1.35}
.ms-study :is(button,select,input):focus-visible{outline:3px solid #bd6413;outline-offset:1px}
.ms-study button:hover:not(:disabled){background:#ffe1a0;transform:none}
.ms-study button:disabled{cursor:default;transform:none;opacity:.55}
.ms-study svg{width:20px;height:20px}
.ms-study .ms-head,.ms-study .ms-flex,.ms-study .ms-bar,.ms-study .ms-filter,.ms-study .ms-pager,.ms-study .ms-item{display:flex;align-items:center;gap:9px}
.ms-study .ms-head,.ms-study .ms-pager{padding:12px 20px;justify-content:space-between}
.ms-study .ms-head h2{color:#24583e}
.ms-study .ms-head h2 svg{width:27px;height:27px}
.ms-study .ms-head button{background:#f5e6c5}
.ms-study .ms-filter{padding:2px 20px 12px}
.ms-study label{flex:1;position:relative;display:flex;align-items:center;min-width:0}
.ms-study label svg{position:absolute;left:12px;color:#88603d}
.ms-study label input{width:100%;padding-left:40px;min-width:0}
.ms-study input,.ms-study select{background:#fffdfa;border:1px solid #e3cca1}
.ms-study select{max-width:35%;cursor:pointer}
.ms-study .ms-bar{padding:0 20px 12px;gap:6px;flex-wrap:wrap}
.ms-study .ms-bar button{font-size:14px;min-height:36px;background:#f6e7c7}
.ms-study .ms-bar button[aria-pressed=true],.ms-study .ms-dark{background:#28684d;color:white}
.ms-study button.ms-dark:hover:not(:disabled){background:#194d37}
.ms-study button.ms-quiz{margin-left:auto;background:#ffca53}
.ms-study .ms-results,.ms-study .ms-practice{overflow-y:auto;overscroll-behavior:contain;min-height:0;flex:1;background:#fffdf7;border-block:1px solid #e9d5b0;scrollbar-color:#d2b07a transparent}
.ms-study .ms-item{padding:10px 18px;border-bottom:1px solid #f1e3c9;gap:7px}
.ms-study .ms-item button{background:transparent;padding:8px}
.ms-study .ms-item .ms-term{flex:1;display:grid;grid-template-columns:45% 1fr;align-items:center;justify-items:start;gap:6px;text-align:left;min-width:0;overflow-wrap:anywhere}
.ms-study .ms-item .ms-term:hover{background:#fff4dc}
.ms-study strong,.ms-study small{display:block}
.ms-study strong{font-size:18px;font-weight:950}
.ms-study small{font-size:13px;font-weight:750;line-height:1.5}
.ms-study .ms-item .ms-audio{background:#fff1cd}
.ms-study .ms-item .ms-save{color:#28684d}
.ms-study .ms-save:disabled{opacity:1;background:#e2f1df}
.ms-study .ms-pager{font-size:14px;gap:5px;flex-wrap:wrap}
.ms-study .ms-pager button{background:#f2e2bf}
.ms-study .ms-empty{text-align:center;margin:34px 14px}
.ms-study .ms-card{max-width:635px;margin:auto;padding:25px 24px;overflow-wrap:anywhere}
.ms-study .ms-card h1{font-size:clamp(28px,4vw,42px);margin:12px 0 4px;line-height:1.2}
.ms-study .ms-card h3{font-size:22px;margin:18px 0 10px}
.ms-study .ms-card small{font-size:15px}
.ms-study .ms-card .ms-flex{flex-wrap:wrap}
.ms-study .ms-example{padding:14px 16px;margin:17px 0;border-radius:12px;background:#f8efd9;font-size:18px}
.ms-study .ms-example small{padding-top:6px}
.ms-study .ms-answer{display:flex;justify-content:flex-start;text-align:left;width:100%;padding:13px 16px;margin:8px 0;background:#fff6df;border:1px solid #edd3a0;overflow-wrap:anywhere}
.ms-study button.ms-answer:disabled{opacity:1}
.ms-study .ms-answer.ms-miss{background:#ffe5db;color:#922e1d;border-color:#e6ad9c}
.ms-study .ms-answer.ms-good{background:#e0f6e4;color:#185939;border-color:#82b28a}
.ms-study .ms-progress{height:7px;background:#f0ddb6;border-radius:9px;margin-bottom:12px;overflow:hidden}
.ms-study .ms-progress div{height:100%;background:#468259}
.ms-study .ms-feedback{margin:14px 0}
.ms-study .ms-message{background:#fff0ca;padding:7px 14px;font-size:14px;color:#8b441a}
.ms-study .ms-message:empty{display:none}

.ms-study .ms-credits{font-size:13px;line-height:1.3;text-align:center;color:#76522f;padding:4px 10px 10px;text-underline-offset:2px}
.ms-study .ms-bar .ms-kind{margin-left:auto;max-width:100%;min-height:35px;font-size:14px}
.ms-study .ms-bar button.ms-quiz{margin-left:0}
.ms-study .ms-card form{display:flex;flex-wrap:wrap}
.ms-study .ms-card input{flex:1 1 185px}
.ms-study .ms-clue{color:#71411b}
@media(max-width:600px){
 .ms-study .ms-bar .ms-kind{flex:1}
 .ms-study .ms-credits{font-size:12px}

 .ms-study[open]{height:94dvh}
 .ms-study .ms-head,.ms-study .ms-pager{padding:9px 10px}
 .ms-study .ms-filter,.ms-study .ms-bar{padding:0 10px 9px}
 .ms-study .ms-filter{flex-wrap:wrap;gap:6px}
 .ms-study .ms-filter label{flex-basis:100%}
 .ms-study .ms-filter select{max-width:100%;width:100%}
 .ms-study .ms-bar{gap:5px}
 .ms-study .ms-bar button{flex:auto;font-size:13px;padding:6px 8px}
 .ms-study .ms-item{gap:4px;padding:7px}
 .ms-study .ms-item .ms-term{grid-template-columns:1fr;gap:2px;font-size:14px}
 .ms-study .ms-item strong{font-size:17px}
 .ms-study .ms-item small{font-size:12px}
 .ms-study .ms-card{padding:15px}
 .ms-study .ms-pager{font-size:13px}
 .ms-study .ms-pager button{padding:7px}
 .ms-study .ms-pager .ms-flex{gap:5px}
}
@media(max-height:520px){
 .ms-study{overflow:auto}
 .ms-study .ms-results,.ms-study .ms-practice{flex:none;overflow:visible}
}
`;

function el(tag, cls = "", text = "") {
  const node = document.createElement(tag);
  node.className = cls;
  node.textContent = text;
  return node;
}

function button(label, icon, action, cls = "", iconOnly = false) {
  const btn = el("button", cls);
  btn.type = "button";
  if (icon) btn.append(createElement(icon));
  if (iconOnly) {
    btn.title = label;
    btn.setAttribute("aria-label", label);
  } else btn.append(label);
  btn.onclick = action;
  return btn;
}

function fold(s) {
  return String(s ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("đ", "d")
    .trim();
}
function shuffled(items) {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
function phonetics(entry) {
  return entry.ipa ? "/" + String(entry.ipa).replace(/^\/|\/$/g, "") + "/" : "";
}
function metadata(entry) {
  return [entry.ielts ? "IELTS" : "", entry.topic, entry.pos]
    .filter(Boolean)
    .join(" · ");
}

// Only quiz outcomes belong here. The game owns saved vocabulary and its server sync.
function readHistory(key) {
  try {
    const stored = JSON.parse(localStorage.getItem(key));
    if (stored && typeof stored === "object" && !Array.isArray(stored))
      return new Map(Object.entries(stored));
  } catch {}
  return new Map();
}

export function openStudy({
  entries,
  saved = [],
  save,
  close,
  onCorrect,
  profile = "guest",
}) {
  const root = el("dialog", "ms-study");
  root.setAttribute("aria-label", "Kho từ vựng");
  const head = el("div", "ms-head"),
    heading = el("h2");
  heading.append(createElement(BookOpen), "Kho từ vựng");
  const topAction = button(
    "Đóng kho từ",
    X,
    () => root.close(),
    "ms-close",
    true,
  );
  head.append(heading, topAction);
  const browse = el("div", "ms-pane"),
    practice = el("div", "ms-practice");
  practice.hidden = true;
  const message = el("div", "ms-message");
  message.setAttribute("role", "status");
  root.append(el("style", "", css), head, message, browse, practice);
  const credits = el(
    "a",
    "ms-credits",
    "Từ điển Anh–Việt thichhoc.com (thichhoc-dict) · CC BY-SA 4.0 · Đã chỉnh sửa",
  );
  credits.href = "./ATTRIBUTION.txt";
  credits.target = "_blank";
  credits.rel = "noopener noreferrer";
  root.append(credits);
  const key =
    profile === "guest"
      ? PROGRESS_KEY
      : PROGRESS_KEY + ":" + String(profile).toLowerCase();
  const history = readHistory(key);
  const names = new Set(saved.map((n) => n.toLowerCase()));
  const words = entries.filter((o) => o.name && o.vi);
  const searchIndex = new Map(
    words.map((w) => [w, fold(w.name) + " " + fold(w.vi)]),
  );
  const matchesSaved = (w) => names.has(w.name.toLowerCase());
  const missed = (w) => history.get(w.name)?.retry;
  const filters = el("div", "ms-filter"),
    bar = el("div", "ms-bar");
  const label = el("label"),
    input = el("input");
  input.type = "search";
  input.placeholder = "Tìm từ tiếng Anh hoặc nghĩa tiếng Việt";
  input.setAttribute("aria-label", "Tìm từ hoặc nghĩa");
  label.append(createElement(Search), input);
  const topic = el("select");
  topic.setAttribute("aria-label", "Chủ đề");
  topic.add(new Option("Tất cả chủ đề", ""));
  const topics = [...new Set(words.map((w) => w.topic).filter(Boolean))].sort(
    (a, b) => String(a).localeCompare(String(b), "vi"),
  );
  topics.forEach((t) => topic.add(new Option(t, t)));
  filters.append(label, topic);
  const results = el("div", "ms-results"),
    pager = el("div", "ms-pager");
  browse.append(filters, bar, results, pager);
  const scope = ["Tất cả", "IELTS", "Đã lưu", "Cần ôn"];
  let mode = 0,
    page = 0,
    filtered = [],
    scroll = 0,
    lastFocus = null;
  const tabs = scope.map((text, i) =>
    button(text, null, () => {
      mode = i;
      filter();
    }),
  );
  const start = button(
    "Luyện tập",
    GraduationCap,
    () => quiz(filtered),
    "ms-quiz",
  );
  const kind = el("select", "ms-kind");
  kind.setAttribute("aria-label", "Cách luyện tập");
  kind.add(new Option("Trắc nghiệm", "quiz"));
  kind.add(new Option("Gõ từ / điền khuyết", "write"));
  kind.add(new Option("Nghe chép chính tả", "listen"));
  bar.append(...tabs, kind, start);
  function updateTabs() {
    tabs.forEach((b, i) => b.setAttribute("aria-pressed", String(mode === i)));
    tabs[2].textContent = "Đã lưu · " + words.filter(matchesSaved).length;
    tabs[3].textContent = "Cần ôn · " + words.filter(missed).length;
  }
  function filter(reset = true) {
    if (reset) page = 0;
    const q = fold(input.value);
    filtered = words.filter(
      (w) =>
        (!topic.value || w.topic === topic.value) &&
        (!q || searchIndex.get(w).includes(q)) &&
        [true, w.ielts, matchesSaved(w), missed(w)][mode],
    );
    if (q)
      filtered.sort(
        (a, b) =>
          Number(!fold(a.name).startsWith(q)) -
          Number(!fold(b.name).startsWith(q)),
      );
    page = Math.min(
      page,
      Math.max(0, Math.ceil(filtered.length / PAGE_SIZE) - 1),
    );
    updateTabs();
    render();
  }

  let clip,
    speechTicket = 0;
  function stopAudio() {
    speechTicket++;
    clip?.pause();
    window.speechSynthesis?.cancel();
  }
  function play(w) {
    stopAudio();
    const id = speechTicket;
    message.textContent = "";
    const fail = () => {
      if (id === speechTicket)
        message.textContent =
          "Không phát được âm thanh. Hãy kiểm tra giọng đọc tiếng Anh trên máy hoặc dùng gợi ý.";
    };
    const synth = () => {
      if (id !== speechTicket) return;
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
        fail();
        return;
      }
      const speech = new SpeechSynthesisUtterance(w.name);
      speech.lang = "en-US";
      speech.rate = 0.85;
      speech.onerror = (e) => {
        if (!["interrupted", "canceled"].includes(e.error)) fail();
      };
      speechSynthesis.speak(speech);
    };
    if (w.topic === "Maple Street") {
      clip = new Audio(
        "voice/" +
          encodeURIComponent(w.name.toLowerCase().replaceAll(" ", "-")) +
          ".mp3",
      );
      clip.play().catch(synth);
    } else synth();
  }
  function audioButton(w, compact = false) {
    return button(
      compact ? "Nghe " + w.name : "Phát âm",
      Volume2,
      () => play(w),
      "ms-audio",
      compact,
    );
  }
  function saveButton(w, compact = false) {
    const has = matchesSaved(w);
    const btn = button(
      (has ? "Đã lưu" : "Lưu từ") + (compact ? " " + w.name : ""),
      has ? BookmarkCheck : Bookmark,
      async () => {
        btn.disabled = true;
        try {
          await save(w.name);
          names.add(w.name.toLowerCase());
          btn.replaceWith(saveButton(w, compact));
          updateTabs();
        } catch {
          btn.disabled = false;
          message.textContent = "Chưa lưu được từ. Hãy thử lại.";
        }
      },
      "ms-save",
      compact,
    );
    btn.disabled = has;
    return btn;
  }
  function render() {
    results.replaceChildren();
    const total = filtered.length,
      offset = page * PAGE_SIZE;
    start.disabled = total === 0;
    if (!total) {
      const reset = button("Xem tất cả", RotateCcw, () => {
        topic.value = input.value = "";
        mode = 0;
        filter();
      });
      const empty = el("div", "ms-empty");
      empty.append(
        el(
          "p",
          "",
          mode === 3
            ? "Chưa có từ cần ôn trong nhóm này."
            : "Chưa tìm thấy từ phù hợp.",
        ),
        el("br"),
        reset,
      );
      results.append(empty);
    }
    for (const w of filtered.slice(offset, offset + PAGE_SIZE)) {
      const row = el("div", "ms-item");
      const term = button("", null, () => detail(w), "ms-term");
      const name = el("span");
      name.append(el("strong", "", w.name), el("small", "", phonetics(w)));
      const meaning = el("span", "", w.vi);
      meaning.append(el("small", "", metadata(w)));
      term.append(name, meaning);
      row.append(term, audioButton(w, true), saveButton(w, true));
      results.append(row);
    }
    results.scrollTop = 0;
    const prev = button(
      "Trang trước",
      ChevronLeft,
      () => {
        page--;
        render();
      },
      "",
      true,
    );
    const next = button(
      "Trang sau",
      ChevronRight,
      () => {
        page++;
        render();
      },
      "",
      true,
    );
    prev.disabled = !page;
    next.disabled = offset + PAGE_SIZE >= total;
    const nav = el("div", "ms-flex");
    nav.append(
      prev,
      el(
        "span",
        "",
        (total ? page + 1 : 0) + " / " + Math.ceil(total / PAGE_SIZE),
      ),
      next,
    );
    const count = el(
      "span",
      "",
      total
        ? offset +
            1 +
            "–" +
            Math.min(total, offset + PAGE_SIZE) +
            " / " +
            total.toLocaleString("vi") +
            " từ"
        : "0 từ",
    );
    count.setAttribute("role", "status");
    pager.replaceChildren(count, nav);
  }

  function showCard() {
    stopAudio();
    message.textContent = "";
    if (!browse.hidden) {
      scroll = results.scrollTop;
      lastFocus = document.activeElement;
    }
    browse.hidden = true;
    practice.hidden = false;
    heading.replaceChildren(button("Về danh sách", ChevronLeft, back));
    const card = el("div", "ms-card");
    practice.replaceChildren(card);
    practice.scrollTop = 0;
    return card;
  }
  function back() {
    stopAudio();
    practice.hidden = true;
    browse.hidden = false;
    heading.replaceChildren(createElement(BookOpen), "Kho từ vựng");
    message.textContent = "";
    const previous = [...results.querySelectorAll(".ms-term")].indexOf(
      lastFocus,
    );
    filter(false);
    results.scrollTop = scroll;
    (results.querySelectorAll(".ms-term")[previous] ?? start).focus({
      preventScroll: true,
    });
  }
  function example(w) {
    const box = el("div", "ms-example", w.line || "");
    if (w.tr) box.append(el("small", "", w.tr));
    return box;
  }
  function detail(w) {
    const card = showCard(),
      actions = el("div", "ms-flex");
    actions.append(audioButton(w), saveButton(w));
    card.append(
      el("small", "", metadata(w)),
      el("h1", "", w.name),
      el("small", "", phonetics(w)),
      el("h3", "", w.vi),
      actions,
    );
    if (w.line || w.tr) card.append(example(w));
    const record = history.get(w.name);
    if (record)
      card.append(
        el(
          "p",
          "ms-feedback",
          "Số lần đúng: " + record.right + " · Số lần sai: " + record.wrong,
        ),
      );
    actions.firstChild.focus({ preventScroll: true });
  }
  function remember(w, right, retry) {
    const record = history.get(w.name) ?? { right: 0, wrong: 0 };
    if (right) record.right++;
    else record.wrong++;
    record.retry = retry;
    history.set(w.name, record);
    if (right && onCorrect) {
      Promise.resolve()
        .then(() => onCorrect(w.name))
        .catch(() => {
          message.textContent = "Chưa đồng bộ được câu trả lời.";
        });
    }
    try {
      localStorage.setItem(key, JSON.stringify(Object.fromEntries(history)));
    } catch {
      message.textContent = "Kết quả chỉ được lưu trong lần mở này.";
    }
  }

  function quiz(pool) {
    const batch = shuffled(pool).slice(0, QUIZ_SIZE);
    const mistakes = new Set();
    let i = 0;
    function question() {
      const w = batch[i],
        card = showCard();
      const progress = el("div", "ms-progress"),
        fill = el("div");
      fill.style.width = (100 * i) / batch.length + "%";
      progress.append(fill);
      const listening = kind.value === "listen";
      const prompt = listening
        ? "Nghe và gõ từ tiếng Anh"
        : kind.value === "write"
          ? "Điền từ tiếng Anh"
          : "Chọn nghĩa tiếng Việt";
      card.append(
        progress,
        el(
          "small",
          "",
          "Câu " + (i + 1) + " / " + batch.length + " · " + prompt,
        ),
      );
      const feedback = el("div", "ms-feedback");
      feedback.setAttribute("role", "status");
      function nextButton() {
        const next = button(
          i + 1 < batch.length ? "Câu tiếp theo" : "Xem kết quả",
          ChevronRight,
          () => {
            if (++i === batch.length) summary();
            else question();
          },
          "ms-dark",
        );
        card.append(next);
        if (w.line || w.tr) card.append(example(w));
        next.focus();
      }

      if (kind.value !== "quiz") {
        const form = el("form"),
          answer = el("input");
        answer.placeholder = "Gõ đáp án…";
        answer.autocapitalize = "none";
        answer.autocomplete = "off";
        answer.spellcheck = false;
        answer.setAttribute("aria-label", "Đáp án tiếng Anh");
        answer.setAttribute("autocorrect", "off");
        const check = button("Kiểm tra", Check, null, "ms-dark");
        check.type = "submit";
        form.append(answer, check);
        const clues = el("div", "ms-clue");
        const actions = el("div", "ms-flex");
        let hints = 0,
          attempts = 0;
        const hint = button("Gợi ý", null, () => {
          hints++;
          if (listening && hints === 1) clues.textContent = w.vi;
          else if (hints < (listening ? 3 : 2))
            clues.textContent =
              "Bắt đầu bằng “" +
              w.name[0] +
              "” · " +
              w.name.replace(/\s/g, "").length +
              " ký tự";
          else {
            clues.textContent = "Từ cần gõ: " + w.name;
            hint.disabled = true;
            if (!mistakes.has(w)) {
              mistakes.add(w);
              remember(w, false, true);
            }
          }
          answer.focus();
        });
        if (listening) {
          card.append(el("h3", "", "Bạn nghe được từ gì?"));
          actions.append(button("Nghe lại", Volume2, () => play(w)));
          play(w);
        } else {
          card.append(el("h3", "", w.vi));
          if (w.pos) card.append(el("small", "", w.pos));
          if (w.line) {
            // Leave out the sample if it uses an inflection rather than the exact answer.
            const escaped = w.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const masked = w.line.replace(
              new RegExp("(?<![a-z])" + escaped + "(?![a-z])", "gi"),
              "_____",
            );
            if (masked !== w.line) card.append(example({ ...w, line: masked }));
          }
        }
        actions.append(hint);
        card.append(form, actions, clues, feedback);
        const clean = (s) =>
          s
            .toLowerCase()
            .trim()
            .replace(/[’‘]/g, "'")
            .replace(/\s+/g, " ")
            .replace(/[.!?]$/, "");
        form.onsubmit = (e) => {
          e.preventDefault();
          if (check.disabled || !answer.value.trim()) return;
          const right = clean(answer.value) === clean(w.name);
          remember(w, right, !right || mistakes.has(w));
          if (!right) {
            mistakes.add(w);
            attempts++;
            feedback.textContent =
              attempts === 1
                ? "Chưa đúng. Kiểm tra chính tả và thử lại nhé."
                : attempts === 2
                  ? "Gợi ý: " + w.name[0] + "… · " + w.vi
                  : "Hãy nhập lại từ “" + w.name + "”.";
            answer.focus();
            answer.select();
            return;
          }
          check.disabled = answer.disabled = true;
          feedback.textContent =
            "Đúng rồi! " + w.name + " " + phonetics(w) + " · " + w.vi;
          actions.replaceChildren(audioButton(w), saveButton(w));
          clues.remove();
          nextButton();
        };
        answer.focus({ preventScroll: true });
        return;
      }
      card.append(el("h1", "", w.name), el("small", "", phonetics(w)));
      const actions = el("div", "ms-flex");
      actions.append(audioButton(w), saveButton(w));
      card.append(actions);
      // Use filtered distractors first. A single search result can still be practiced.
      const choices = [w],
        seen = new Set([fold(w.vi)]);
      for (const d of [...shuffled(pool), ...shuffled(words)]) {
        const meaning = fold(d.vi);
        if (!seen.has(meaning) && d.name !== w.name) {
          seen.add(meaning);
          choices.push(d);
        }
        if (choices.length === 4) break;
      }
      const answers = [];
      for (const d of shuffled(choices)) {
        const choice = button(
          d.vi,
          null,
          () => {
            const right = d === w;
            remember(w, right, !right || mistakes.has(w));
            if (!right) {
              mistakes.add(w);
              choice.disabled = true;
              choice.classList.add("ms-miss");
              feedback.textContent =
                "“" +
                d.vi +
                "” là " +
                d.name +
                ". Hãy thử lại với " +
                w.name +
                ".";
              feedback.scrollIntoView({ block: "nearest" });
              return;
            }
            answers.forEach((b) => (b.disabled = true));
            choice.classList.add("ms-good");
            choice.prepend(createElement(Check));
            feedback.textContent = "Đúng rồi! " + w.name + " · " + w.vi;
            nextButton();
          },
          "ms-answer",
        );
        answers.push(choice);
        card.append(choice);
      }
      card.append(feedback);
      answers[0].focus({ preventScroll: true });
    }
    function summary() {
      const card = showCard(),
        actions = el("div", "ms-flex");
      card.append(
        el("h1", "", batch.length - mistakes.size + " / " + batch.length),
        el("p", "ms-feedback", "Số câu đúng ngay lần đầu"),
      );
      if (mistakes.size) {
        for (const w of mistakes)
          card.append(el("p", "", w.name + " · " + w.vi));
        actions.append(
          button(
            "Ôn lại từ sai",
            RotateCcw,
            () => quiz([...mistakes]),
            "ms-dark",
          ),
        );
      }
      actions.append(button("Về danh sách", BookOpen, back));
      card.append(actions);
      actions.firstChild.focus();
    }
    question();
  }
  input.oninput = topic.onchange = () => filter();
  root.onkeydown = (e) => {
    e.stopPropagation();
    if (e.key === "Escape" && !practice.hidden) {
      e.preventDefault();
      back();
    }
  };
  root.onkeyup = (e) => e.stopPropagation();
  root.onclose = () => {
    stopAudio();
    root.remove();
    close?.();
  };
  document.body.append(root);
  filter();
  root.showModal();
}
