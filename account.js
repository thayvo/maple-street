import {
  CircleUserRound,
  Crown,
  KeyRound,
  LogOut,
  Trophy,
  X,
  ExternalLink,
  createElement,
} from "lucide";

const css = `
.ms-account{width:min(94vw,510px);padding:0;max-height:92dvh;overflow:auto;overscroll-behavior:contain;}
.ms-account .ma-head,.ms-account .ma-tabs,.ms-account .ma-score,.ms-account .ma-actions{display:flex;align-items:center;gap:9px}
.ms-account .ma-head{justify-content:space-between;padding:16px 20px 8px}
.ms-account .ma-head h2{color:#24583e;overflow-wrap:anywhere}
.ms-account :is(button,input){font:850 16px Nunito,sans-serif;padding:10px 13px;border-radius:14px;min-height:40px}
.ms-account button{background:#f5e4c0}
.ms-account button:disabled{cursor:wait;opacity:.65;transform:none}
.ms-account :is(button,input,a):focus-visible{outline:3px solid #b55f16;outline-offset:1px}
.ms-account .ma-tabs{margin:6px 20px;padding:4px;border-radius:16px;background:#efdfbc;gap:3px}
.ms-account .ma-tabs button{flex:1;min-width:0;background:transparent;font-size:14px;gap:5px;padding:9px 5px}
.ms-account .ma-tabs [aria-pressed=true]{background:#fffdf7;box-shadow:0 2px 3px #65462026;color:#21503e}
.ms-account .ma-panel{padding:12px 21px 21px}
.ms-account .ma-tabs svg,.ms-account a svg{width:18px;height:18px}
.ms-account .ma-primary{display:flex;justify-content:center;align-items:center;gap:8px;border-radius:14px;padding:12px;background:#276749;color:white;text-decoration:none;width:100%;margin-top:9px}
.ms-account form{margin:0;display:flex;flex-direction:column;gap:12px}
.ms-account label{display:grid;gap:5px;font-size:15px}
.ms-account input{min-width:0;width:100%;background:#fffefa;border:1px solid #ceac70;color:inherit}
.ms-account small{display:block;font-weight:700;line-height:1.42;font-size:14px}
.ms-account p{line-height:1.5;margin-bottom:12px}
.ms-account .ma-note{background:#ffedc5;padding:11px 14px;border-radius:14px;margin:10px 0}
.ms-account .ma-note:empty{display:none}
.ms-account .ma-error{background:#ffe1d4;color:#8d2b16}
.ms-account .ma-success{background:#e3f1dc;color:#215039}
.ms-account .ma-action{background:transparent;color:#225f46;text-decoration:underline;text-underline-offset:3px;padding:5px;margin-top:5px}
.ms-account .ma-score{overflow-wrap:anywhere;border-bottom:1px solid #ebd9b2;padding:12px;line-height:1.3}
.ms-account .ma-score strong{flex:1;min-width:0}
.ms-account .ma-score .ma-rank{width:35px;text-align:center;color:#835824;font-size:14px}
.ms-account .ma-score .ma-value{font-weight:950;color:#24583e}
.ms-account .ma-score svg{color:#a65e10;fill:#ffc233}
.ms-account .ma-leaders{background:#fffdf6;border-radius:16px;overflow:auto;max-height:48dvh;padding:0;list-style:none;margin:10px 0}
.ms-account .ma-me{background:#e6f1d9}
.ms-account .ma-user{border-radius:13px;padding:12px;background:#fffdf6;overflow-wrap:anywhere}
.ms-account .ma-actions{flex-wrap:wrap;margin-top:15px}
.ms-account .ma-actions button{flex:auto}
@media(max-width:400px){
 .ms-account .ma-head{padding:11px 12px 6px}
 .ms-account .ma-tabs{margin:6px 11px}
 .ms-account .ma-panel{padding:10px 13px 15px}
 .ms-account .ma-tabs button{font-size:13px}
 .ms-account .ma-tabs svg{display:none}
}
`;

function el(tag, cls = "", text = "") {
  const node = document.createElement(tag);
  node.className = cls;
  node.textContent = text;
  return node;
}
function button(title, icon, action, cls = "") {
  const btn = el("button", cls);
  btn.type = "button";
  if (icon) btn.append(createElement(icon));
  btn.append(title);
  btn.onclick = action;
  return btn;
}

function field(form, name, label, tip = "") {
  const field = el("label", "", label);
  const input = el("input");
  input.name = name;
  input.required = true;
  const isUser = name === "username";
  input.type = isUser ? "text" : "password";
  input.autocomplete = isUser
    ? "username"
    : name === "password" || name === "currentPassword"
      ? "current-password"
      : "new-password";
  input.minLength = isUser ? 3 : 10;
  input.maxLength = isUser ? 24 : 128;
  input.autocapitalize = "none";
  input.spellcheck = false;
  if (isUser) input.pattern = "[A-Za-z0-9_]{3,24}";
  field.append(input);
  if (tip) field.append(el("small", "", tip));
  form.append(field);
  return input;
}

const hints = {
  400: "Kiểm tra lại tên tài khoản và độ dài mật khẩu.",
  401: "Tên tài khoản hoặc mật khẩu chưa đúng. Hãy thử lại.",
  409: "Tên tài khoản này đã được sử dụng. Hãy chọn tên khác.",
  429: "Bạn đã thử nhiều lần. Vui lòng đợi rồi thử lại.",
};

export function openAccount({ online, username, flush }) {
  const dialog = el("dialog", "ms-account");
  dialog.setAttribute("aria-label", "Tài khoản và bảng xếp hạng");
  const head = el("div", "ma-head"),
    title = el("h2");
  title.append(createElement(CircleUserRound), "Tài khoản");
  const exit = button("", X, () => dialog.close());
  exit.setAttribute("aria-label", "Đóng tài khoản");
  head.append(title, exit);
  const tabs = el("div", "ma-tabs");
  const account = button(
    username ? "Cá nhân" : "Đăng nhập",
    CircleUserRound,
    home,
  );
  const scores = button("Xếp hạng", Trophy, leaderboard);
  tabs.append(account, scores);
  const panel = el("div", "ma-panel");
  const status = el("div", "ma-note");
  status.setAttribute("role", "status");
  dialog.append(el("style", "", css), head);
  if (online) dialog.append(tabs);
  dialog.append(panel);
  let busy = false,
    task;
  function notify(message = "", kind = "") {
    status.className = "ma-note " + kind;
    status.textContent = message;
  }
  function page(leader = false) {
    title.replaceChildren(createElement(CircleUserRound), "Tài khoản");
    task?.abort();
    notify();
    panel.replaceChildren();
    dialog.scrollTop = 0;
    account.setAttribute("aria-pressed", String(!leader));
    scores.setAttribute("aria-pressed", String(leader));
  }
  function setBusy(value) {
    busy = value;
    dialog.setAttribute("aria-busy", String(value));
    for (const control of dialog.querySelectorAll("input,button"))
      control.disabled = value;
  }
  async function post(path, body) {
    if (busy) return;
    setBusy(true);
    notify("Đang lưu tiến độ…");
    try {
      if ((await flush?.()) === false) throw new Error("save");
    } catch {
      setBusy(false);
      notify(
        "Chưa lưu được tiến độ. Hãy kiểm tra kết nối và thử lại.",
        "ma-error",
      );
      return;
    }
    notify("Đang xử lý…");
    try {
      const res = await fetch("/api/" + path, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const error =
          res.status === 401 && path === "password"
            ? "Mật khẩu hiện tại chưa đúng hoặc phiên đăng nhập đã hết hạn."
            : hints[res.status];
        notify(
          error || "Máy chủ chưa xử lý được yêu cầu. Hãy thử lại.",
          "ma-error",
        );
        return;
      }
      if (path === "password") {
        home();
        notify("Đã đổi mật khẩu. Phiên này vẫn đang đăng nhập.", "ma-success");
      } else {
        notify("Đang tải lại trò chơi…");
        location.reload();
      }
    } catch {
      notify(
        "Mất kết nối với máy chủ. Hãy tải lại để kiểm tra trạng thái tài khoản.",
        "ma-error",
      );
    } finally {
      setBusy(false);
    }
  }
  function fields(view) {
    page();
    const changing = view === "password",
      creating = view === "register";
    const form = el("form");
    const heading = creating
      ? "Tạo tài khoản"
      : changing
        ? "Đổi mật khẩu"
        : "Đăng nhập";
    if (creating || changing) panel.append(el("p", "", heading));
    const nameInput = changing
      ? null
      : field(
          form,
          "username",
          "Tên tài khoản",
          "3–24 chữ cái tiếng Anh, chữ số hoặc dấu gạch dưới. Không phân biệt hoa thường.",
        );
    const current = changing
      ? field(form, "currentPassword", "Mật khẩu hiện tại")
      : null;
    const password = field(
      form,
      changing || creating ? "newPassword" : "password",
      changing ? "Mật khẩu mới" : "Mật khẩu",
      creating || changing ? "10–128 ký tự, không chỉ gồm khoảng trắng." : "",
    );
    const confirmation =
      creating || changing
        ? field(form, "confirm", "Nhập lại mật khẩu" + (changing ? " mới" : ""))
        : null;
    const submit = button(heading, null, null, "ma-primary");
    submit.type = "submit";
    if (!changing)
      form.append(
        el(
          "small",
          "",
          "Tên tài khoản và số từ đã lưu có thể xuất hiện trên bảng xếp hạng. Dùng biệt danh để bảo vệ thông tin cá nhân.",
        ),
      );
    form.append(status, submit);
    form.onsubmit = (e) => {
      e.preventDefault();
      if (!password.value.trim() || (current && !current.value.trim())) {
        notify("Mật khẩu không thể chỉ gồm khoảng trắng.", "ma-error");
        return;
      }
      if (confirmation && confirmation.value !== password.value) {
        notify("Hai lần nhập mật khẩu không khớp.", "ma-error");
        confirmation.focus();
        return;
      }
      const credentials = changing
        ? { currentPassword: current.value, newPassword: password.value }
        : { username: nameInput.value, password: password.value };
      post(view, credentials);
    };
    const toggle = creating
      ? "Đã có tài khoản? Đăng nhập"
      : changing
        ? "Trở lại tài khoản"
        : "Chưa có tài khoản? Đăng ký";
    panel.append(
      form,
      button(
        toggle,
        null,
        creating || changing ? home : () => fields("register"),
        "ma-action",
      ),
    );
  }
  function home() {
    if (!username) {
      fields("login");
      return;
    }
    page();
    const profile = el("div", "ma-user");
    profile.append(
      el("small", "", "Đang đăng nhập"),
      el("strong", "", username),
    );
    const actions = el("div", "ma-actions");
    actions.append(
      button("Đổi mật khẩu", KeyRound, () => fields("password")),
      button("Đăng xuất", LogOut, () => post("logout", {})),
    );
    panel.append(
      profile,
      el(
        "small",
        "ma-note",
        "Tên tài khoản và số từ đã lưu có thể xuất hiện trên bảng xếp hạng.",
      ),
      status,
      actions,
    );
  }
  async function leaderboard() {
    page(true);
    title.replaceChildren(createElement(Trophy), "Bảng xếp hạng");
    panel.append(
      el("p", "", "100 người lưu nhiều từ nhất"),
      el(
        "small",
        "",
        "Mỗi từ đã lưu được tính một lần. Khách có thể xem bảng nhưng không được xếp hạng.",
      ),
      status,
    );
    notify("Đang tải…");
    const request = new AbortController();
    task = request;
    try {
      const res = await fetch("/api/leaderboard", {
        credentials: "same-origin",
        cache: "no-store",
        signal: request.signal,
      });
      if (!res.ok) throw new Error("leaderboard");
      const ranks = await res.json();
      if (request.signal.aborted) return;
      if (!Array.isArray(ranks)) throw new Error("format");
      if (!ranks.length) {
        notify("Chưa có người chơi trên bảng xếp hạng.");
        return;
      }
      notify();
      const list = el("ol", "ma-leaders");
      list.setAttribute("aria-label", "Xếp hạng theo số từ đã lưu");
      list.tabIndex = 0;
      for (const [i, player] of ranks.slice(0, 100).entries()) {
        const name = String(player.username);
        const me = username && name.toLowerCase() === username.toLowerCase();
        const row = el("li", me ? "ma-score ma-me" : "ma-score");
        const rank = el("span", "ma-rank", i + 1);
        if (i === 0) {
          rank.replaceChildren(createElement(Crown));
          rank.setAttribute("aria-label", "Hạng 1");
        }
        row.append(
          rank,
          el("strong", "", name + (me ? " (Bạn)" : "")),
          el(
            "span",
            "ma-value",
            Number(player.score).toLocaleString("vi") + " từ",
          ),
        );
        list.append(row);
      }
      panel.append(list);
    } catch {
      if (request.signal.aborted) return;
      notify("Chưa tải được bảng xếp hạng.", "ma-error");
      panel.append(button("Thử lại", null, leaderboard));
    }
  }
  dialog.oncancel = (e) => {
    if (busy) e.preventDefault();
  };
  dialog.onclose = () => {
    task?.abort();
    dialog.remove();
  };
  dialog.onkeydown = dialog.onkeyup = (e) => e.stopPropagation();
  if (online) {
    home();
  } else {
    panel.append(
      el("p", "", "Bạn đang chơi ở chế độ lưu trên trình duyệt."),
      el(
        "p",
        "",
        "Để đăng ký, đăng nhập và xem bảng xếp hạng, hãy chạy phiên bản có API .NET và MySQL bằng Docker Compose.",
      ),
    );
    const link = el("a", "ma-primary", "Xem hướng dẫn trên GitHub");
    link.href = "https://github.com/thayvo/maple-street#readme";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.append(createElement(ExternalLink));
    panel.append(link);
  }
  document.body.append(dialog);
  dialog.showModal();
}
