import data from "./speaking-data.json" with { type: "json" };
import {
  Mic,
  Square,
  Volume2,
  ChevronRight,
  ChevronLeft,
  Check,
  X,
  Shuffle,
  createElement,
} from "lucide";

const { topics, roles, limits, templates } = data;

const css = `
.ms-speaking{width:min(920px,96vw);max-height:94dvh;padding:0;overscroll-behavior:contain}
.ms-speaking .sp-head,.ms-speaking .sp-row,.ms-speaking .sp-controls,.ms-speaking .sp-mic{display:flex;align-items:center;gap:8px}
.ms-speaking .sp-row,.ms-speaking .sp-head{justify-content:space-between}
.ms-speaking .sp-head{padding:13px 20px;position:sticky;top:0;background:#fff5df;border-bottom:1px solid #f1dcae;z-index:1}
.ms-speaking .sp-head h2{color:#24583e}
.ms-speaking .sp-head h2 svg{width:27px;height:27px}
.ms-speaking .sp-panel{padding:12px 20px 18px}
.ms-speaking .sp-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:9px 15px;margin:13px 0}
.ms-speaking label{display:block;min-width:0;font-size:14px;font-weight:900}
.ms-speaking :is(button,select,textarea){font:800 15px Nunito,sans-serif;color:inherit;padding:9px 12px;min-height:40px;border-radius:13px}
.ms-speaking :is(button,select,textarea):focus-visible{outline:3px solid #b76114;outline-offset:1px}
.ms-speaking :is(select,textarea){background:#fffef9;border:1px solid #d7b878;width:100%;margin-top:4px}
.ms-speaking textarea{display:block;font-size:17px;line-height:1.45;resize:vertical;min-height:100px}
.ms-speaking button{background:#f6e4bf}
.ms-speaking button:disabled{opacity:.6;cursor:default;transform:none}
.ms-speaking button.sp-next{background:#28684d;color:white}
.ms-speaking button.sp-record{background:#ffcd62}
.ms-speaking button.sp-stop{color:#fff;background:#a3311c}
.ms-speaking small{display:block;line-height:1.48;font-size:14px}
.ms-speaking .sp-question{padding:17px 19px;border-radius:18px;background:#fffefa;border:1px solid #eed9ad;margin:14px 0;line-height:1.35}
.ms-speaking .sp-question p{font-weight:900;font-size:clamp(18px,2vw,22px);margin:10px 0;overflow-wrap:anywhere}
.ms-speaking .sp-turns{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:5px}
.ms-speaking .sp-turns button{padding:6px 2px;min-height:34px;gap:3px}
.ms-speaking .sp-turns svg{width:14px;height:14px}
.ms-speaking .sp-turns .sp-written{background:#d6eaca;color:#205838}
.ms-speaking .sp-turns button[aria-current=step]{background:#28684d;color:#fff}
.ms-speaking .sp-controls,.ms-speaking .sp-mic{flex-wrap:wrap}
.ms-speaking .sp-mic{margin:11px 0 5px}
.ms-speaking audio{height:38px;max-width:100%}
.ms-speaking .sp-error{color:#922e1f}
.ms-speaking .sp-status{margin-bottom:12px}
.ms-speaking .sp-status:empty{display:none}
.ms-speaking .sp-end{margin-top:14px}
@media(max-width:620px){
 .ms-speaking .sp-grid{grid-template-columns:1fr;gap:7px}
 .ms-speaking .sp-panel,.ms-speaking .sp-head{padding:10px 13px}
 .ms-speaking .sp-head h2{font-size:19px}
 .ms-speaking .sp-turns button{gap:1px;font-size:14px}
 .ms-speaking .sp-turns svg{width:11px}
 .ms-speaking :is(select,textarea){font-size:16px}
 .ms-speaking .sp-question{padding:10px 12px}
 .ms-speaking .sp-question .sp-row{flex-wrap:wrap}
 .ms-speaking .sp-end{flex-wrap:wrap}
 .ms-speaking .sp-end button{flex:auto}
}
`;

function el(tag, cls = "", text = "") {
  const node = document.createElement(tag);
  node.className = cls;
  node.textContent = text;
  return node;
}

function button(label, icon, action, cls = "") {
  const node = el("button", cls);
  node.type = "button";
  if (icon) node.append(createElement(icon));
  node.append(label);
  node.onclick = action;
  return node;
}

function select(label, parent) {
  const wrap = el("label", "", label),
    input = el("select");
  wrap.append(input);
  parent.append(wrap);
  return input;
}

function promptFor([topic, role, limit], turn) {
  const group = templates[(topic + role + limit) % templates.length];
  return group[turn]
    .replaceAll("{topic}", topics[topic].en)
    .replaceAll("{role}", roles[role])
    .replaceAll("{limit}", limits[limit]);
}

// Keep free-form answers out of the game save object and the network.
// Each profile owns its local drafts. Audio stays in this dialog only.
export function openSpeaking({ profile = "guest" } = {}) {
  if (document.querySelector("dialog.ms-speaking[open]")) return;
  const key = "maple.speaking.v1:" + profile.toLowerCase();
  let drafts = {};
  try {
    const old = JSON.parse(localStorage.getItem(key));
    if (old && typeof old === "object" && !Array.isArray(old)) drafts = old;
  } catch {}
  const dialog = el("dialog", "ms-speaking");
  dialog.setAttribute("aria-label", "Luyện IELTS Speaking");
  const head = el("div", "sp-head"),
    title = el("h2");
  title.append(createElement(Mic), "IELTS Speaking");
  const exit = button("", X, () => dialog.close());
  exit.setAttribute("aria-label", "Đóng phòng luyện nói");
  head.append(title, exit);
  const panel = el("div", "sp-panel");
  const info = el(
    "small",
    "",
    "24.000 lượt hỏi được phối từ 120 chủ đề, 5 góc nhìn, 5 điều kiện và 8 câu mỗi tình huống. Đây là bài tự luyện, không thuộc bộ đề IELTS chính thức và không chấm band.",
  );
  const grid = el("div", "sp-grid"),
    category = select("Nhóm chủ đề", grid),
    topic = select("Chủ đề", grid),
    role = select("Góc nhìn", grid),
    limit = select("Điều kiện", grid);
  const categories = [...new Set(topics.map((t) => t.category))];
  categories.forEach((c) => category.add(new Option(c, c)));
  function listTopics() {
    topic.replaceChildren();
    topics.forEach((t, i) => {
      if (t.category === category.value) topic.add(new Option(t.vi, String(i)));
    });
  }
  listTopics();
  roles.forEach((r, i) => role.add(new Option(r, String(i))));
  limits.forEach((r, i) => limit.add(new Option(r, String(i))));
  const turns = el("div", "sp-turns");
  const question = el("div", "sp-question");
  const promptTop = el("div", "sp-row");
  const count = el("small"),
    english = el("p"),
    vietnamese = el("small");
  english.lang = "en";
  english.tabIndex = -1;
  const status = el("small", "sp-status");
  status.setAttribute("role", "status");
  const read = button("Nghe câu hỏi", Volume2, () => {
    status.textContent = "";
    playback.pause();
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      status.textContent =
        "Trình duyệt chưa hỗ trợ giọng đọc. Bạn vẫn có thể đọc câu hỏi và tự luyện.";
      return;
    }
    speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(english.textContent);
    speech.lang = "en-US";
    speech.rate = 0.9;
    speech.onerror = (e) => {
      if (!["canceled", "interrupted"].includes(e.error))
        status.textContent =
          "Không phát được câu hỏi. Kiểm tra giọng tiếng Anh trên máy.";
    };
    speechSynthesis.speak(speech);
  });
  promptTop.append(count, read);
  question.append(promptTop, english, vietnamese);
  const typed = el("label", "", "Câu trả lời của bạn · tiếng Anh");
  const answer = el("textarea");
  answer.rows = 3;
  answer.lang = "en";
  answer.maxLength = 3500;
  answer.placeholder = "I think… because… For example…";
  typed.append(answer);
  const saved = el("small");
  saved.setAttribute("role", "status");
  const mic = el("div", "sp-mic");
  const record = button("Ghi âm", Mic, startRecording, "sp-record");
  const playback = el("audio");
  playback.controls = true;
  playback.hidden = true;
  const note = el(
    "small",
    "",
    "Ghi âm tùy chọn. Âm thanh chỉ phát trên máy và sẽ bị xóa khi đóng phòng. Bản nháp chỉ lưu trên trình duyệt này.",
  );
  mic.append(record, playback);
  const bottom = el("div", "sp-row sp-end");
  const prev = button("Câu trước", ChevronLeft, () => go(turn - 1));
  const next = button("Câu sau", ChevronRight, () => go(turn + 1), "sp-next");
  const random = button("Đổi tình huống", Shuffle, () => {
    const different = (current, size) =>
      (Number(current) + 1 + Math.floor(Math.random() * (size - 1))) % size;
    selectScene(
      [
        different(topic.value, topics.length),
        different(role.value, roles.length),
        different(limit.value, limits.length),
      ],
      0,
    );
  });
  bottom.append(prev, random, next);
  panel.append(
    info,
    grid,
    turns,
    question,
    typed,
    saved,
    mic,
    note,
    status,
    bottom,
  );
  dialog.append(el("style", "", css), head, panel);
  document.body.append(dialog);
  let turn = 0,
    scene = [],
    stream = null,
    recorder = null,
    generation = 0,
    timeout;
  const clips = new Map();
  function cardKey(index = turn) {
    return [...scene, index].join("-");
  }
  function playCurrent() {
    playback.pause();
    playback.removeAttribute("src");
    const url = clips.get(cardKey());
    playback.hidden = !url;
    if (url) playback.src = url;
  }
  function release() {
    clearTimeout(timeout);
    stream?.getTracks().forEach((track) => track.stop());
    stream = null;
    recorder = null;
    record.className = "sp-record";
    record.replaceChildren(createElement(Mic), "Ghi âm");
    record.onclick = startRecording;
    record.disabled = false;
    read.disabled = false;
  }
  function stopCurrent() {
    generation++;
    if (recorder && recorder.state !== "inactive") recorder.stop();
    release();
    playback.pause();
    window.speechSynthesis?.cancel();
  }
  async function startRecording() {
    const request = ++generation;
    const keyAtStart = cardKey();
    status.textContent = "Đang chờ quyền dùng mic…";
    playback.pause();
    window.speechSynthesis?.cancel();
    record.disabled = true;
    read.disabled = true;
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
        throw Error();
      const input = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (request !== generation || !dialog.open) {
        input.getTracks().forEach((track) => track.stop());
        return;
      }
      stream = input;
      const capture = new MediaRecorder(input);
      recorder = capture;
      const chunks = [];
      capture.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      capture.onstop = () => {
        if (!dialog.open) return;
        if (chunks.length) {
          const clip = new Blob(chunks, {
            type: capture.mimeType || chunks[0].type,
          });
          if (clips.has(keyAtStart)) URL.revokeObjectURL(clips.get(keyAtStart));
          clips.set(keyAtStart, URL.createObjectURL(clip));
          if (cardKey() === keyAtStart) playCurrent();
        }
        if (request === generation) {
          release();
          status.textContent = chunks.length
            ? "Đã dừng. Bấm phát để nghe lại."
            : "Chưa thu được âm thanh. Hãy thử lại.";
        }
      };
      capture.onerror = () => {
        if (request === generation) {
          stopCurrent();
          status.textContent = "Ghi âm bị gián đoạn.";
        }
      };
      capture.start();
      record.disabled = false;
      record.replaceChildren(createElement(Square), "Dừng ghi");
      record.className = "sp-stop";
      record.onclick = () => {
        record.disabled = true;
        if (capture.state !== "inactive") capture.stop();
        input.getTracks().forEach((track) => track.stop());
      };
      timeout = setTimeout(() => record.click(), 180000);
      status.textContent = "Đang ghi âm · Tự dừng sau 3 phút.";
    } catch {
      if (request !== generation) return;
      release();
      status.textContent =
        "Không mở được mic. Hãy kiểm tra quyền ghi âm và dùng HTTPS hoặc localhost. Bạn vẫn có thể gõ câu trả lời.";
    }
  }
  function marks() {
    turns.replaceChildren();
    for (let i = 0; i < 8; i++) {
      const done = Boolean(drafts[cardKey(i)]?.trim());
      const step = button(
        String(i + 1),
        done ? Check : null,
        () => go(i),
        done ? "sp-written" : "",
      );
      step.setAttribute(
        "aria-label",
        "Câu " + (i + 1) + (done ? " · có bản nháp" : ""),
      );
      if (i === turn) step.setAttribute("aria-current", "step");
      turns.append(step);
    }
  }
  function go(index, focus = true) {
    if (index < 0 || index > 7) return;
    stopCurrent();
    turn = index;
    status.textContent = "";
    scene = [Number(topic.value), Number(role.value), Number(limit.value)];
    count.textContent = "Câu " + (turn + 1) + " / 8 · Thảo luận";
    english.textContent = promptFor(scene, turn);
    vietnamese.textContent = topics[scene[0]].vi;
    answer.value = drafts[cardKey()] || "";
    saved.textContent = answer.value ? "Đã mở bản nháp." : "";
    prev.disabled = turn === 0;
    next.disabled = turn === 7;
    playCurrent();
    marks();
    if (focus) english.focus({ preventScroll: true });
    if (focus) english.scrollIntoView({ block: "nearest" });
  }
  function selectScene([t, r, l], index, focus = true) {
    category.value = topics[t].category;
    listTopics();
    topic.value = String(t);
    role.value = String(r);
    limit.value = String(l);
    go(index, focus);
  }
  category.onchange = () => {
    listTopics();
    go(0, false);
  };
  topic.onchange = role.onchange = limit.onchange = () => go(0, false);
  answer.oninput = () => {
    const id = cardKey();
    delete drafts[id];
    if (answer.value.trim()) drafts[id] = answer.value;
    marks();
    try {
      localStorage.setItem(key, JSON.stringify(drafts));
      saved.textContent = answer.value.trim()
        ? "Đã lưu bản nháp trên máy."
        : "Đã xóa bản nháp.";
      saved.className = "";
    } catch {
      saved.textContent =
        "Bộ nhớ không khả dụng. Hãy sao chép câu trả lời trước khi đóng.";
      saved.className = "sp-error";
    }
  };
  dialog.onkeydown = dialog.onkeyup = (e) => e.stopPropagation();
  dialog.onclose = () => {
    stopCurrent();
    for (const url of clips.values()) URL.revokeObjectURL(url);
    clips.clear();
    dialog.remove();
  };
  const recent = Object.keys(drafts).at(-1)?.split("-").map(Number);
  if (
    recent?.length === 4 &&
    topics[recent[0]] &&
    roles[recent[1]] &&
    limits[recent[2]] &&
    Number.isInteger(recent[3]) &&
    recent[3] >= 0 &&
    recent[3] < 8
  )
    selectScene(recent, recent[3], false);
  else go(0, false);
  dialog.showModal();
}
