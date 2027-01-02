import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/nunito";
import "./style.css";
import { start, type Bridge } from "./GameEngine";
import { learning } from "./Learning";
import { modes, fresh, evidence, type Mode, type Attempt } from "./Attempts";
const { entries, tasks, answer, suggestions, next } = learning;
import { restore, write, type Pose } from "./SaveSystem";
import type { Target } from "./World";

const words = new Map(entries.map((e) => [e.name, e]));
const label = (name: Target) =>
  name === "Milo" ? "Milo" : words.get(name)?.vi || name;
const speaker = new Audio();
function App() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef<ReturnType<typeof start> | null>(null);
  const [initial] = useState(restore);
  const [save, setSave] = useState(initial.save);
  const [panel, setPanel] = useState<Target>();
  const [feedback, setFeedback] = useState("");
  const [warn, setWarn] = useState(initial.notice);
  const [loading, setLoading] = useState("Đang dựng khu phố…");
  const [hud, setHud] = useState<{
    near?: Target;
    inside: boolean;
    meters: number;
    angle: number;
  }>({ inside: true, meters: 0, angle: 0 });
  const bridge = useRef<Bridge>({
    stage: save.stage,
    pose: save.pose,
    checkpoint: (pose: Pose) => persist(pose),
    paused: false,
    interact: () => {},
    returnHome: () => {},
    status: (near, inside, meters, angle) => {
      setHud({ near, inside, meters, angle });
      setLoading("");
    },
  });
  const state = useRef(save);
  function persist(pose?: Pose) {
    state.current = { ...state.current, pose };
    if (!write(state.current))
      setWarn("Không lưu được. Vui lòng kiểm tra dung lượng trình duyệt.");
  }
  const lesson = save.learning ?? fresh();
  function setLesson(a: Attempt) {
    state.current = { ...state.current, learning: a };
    persist(game.current?.snapshot());
    setSave(state.current);
  }
  function record(names: string[] = [], step?: number) {
    const current = state.current;
    const updated = {
      ...current,
      learning: step === -1 ? fresh(lesson.mode) : current.learning,
      stage:
        step === undefined
          ? current.stage
          : step === -1
            ? 0
            : next(current.stage, step),
      words: [...current.words],
    };
    for (const name of names)
      if (
        updated.words.length < 5000 &&
        !updated.words.some((s) => s.toLowerCase() === name.toLowerCase())
      )
        updated.words.push(name);
    state.current = updated;
    bridge.current.stage = updated.stage;
    persist(step === -1 ? undefined : game.current?.snapshot());
    setSave(updated);
  }
  function close() {
    speaker.pause();
    setPanel(undefined);
    bridge.current.paused = false;
  }
  bridge.current.interact = (name) => {
    bridge.current.paused = true;
    setFeedback("");
    setPanel(name);
    if (
      (name === "Mia" || name === "Sam") &&
      lesson.mode === "Beginner" &&
      !lesson.seen.includes(name)
    )
      setLesson({ ...lesson, seen: [...lesson.seen, name] });
    if (name === "Milo") record(["Dog", "Leash"]);
    else if (words.get(name)?.ipa)
      record([name], name === "Moss" ? 1 : undefined);
  };
  bridge.current.returnHome = () => record(["Front door"], 4);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", esc);
    try {
      game.current = start(canvas.current!, bridge.current);
    } catch (e) {
      setLoading(String(e));
      console.error(e);
    }
    return () => {
      game.current?.dispose();
      window.removeEventListener("keydown", esc);
      speaker.pause();
    };
  }, []);
  const { stage } = save;
  const npc = panel === "Mia" || panel === "Sam";
  const entry = panel && words.get(panel);
  function reply(text: string, sample = false) {
    if (!panel || !text.trim()) return;
    const result = answer(panel, text);
    const kind = evidence(lesson, panel, sample);
    if (result.step !== undefined && result.step === stage) {
      setLesson({ ...lesson, [panel.toLowerCase()]: kind });
      record([], result.step);
    }
    const prefix =
      kind === "sample"
        ? "Câu mẫu"
        : kind === "assisted"
          ? "Gõ sau gợi ý"
          : "Tự nhập";

    setFeedback(prefix + " · " + result.line + " · " + result.tr);
  }
  function card(name: string) {
    const item = words.get(name)!;
    return (
      <article key={name}>
        <button
          className="listen"
          onClick={() => {
            speaker.src =
              "./voice/" + name.toLowerCase().replaceAll(" ", "-") + ".mp3";
            speaker
              .play()
              .catch(() => setFeedback("Không phát được âm thanh."));
          }}
        >
          ▶ Nghe
        </button>
        <strong>{name}</strong> /{item.ipa}/ · {item.vi}
        <p>
          {item.line}
          <br />
          <small>{item.tr}</small>
        </p>
      </article>
    );
  }
  const goal =
    stage === 6
      ? "Hành trình đã hoàn tất"
      : hud.inside && stage >= 1 && stage <= 4
        ? "Đi qua cửa ra phố"
        : !hud.inside && stage === 5
          ? "Vào nhà tìm bát"
          : tasks[stage][0];
  return (
    <>
      <canvas ref={canvas} aria-label="Maple Street 3D" />
      {loading && <aside>{loading}</aside>}
      <header>
        <b>🍁 Maple Street</b>
        <select
          aria-label="Chế độ học"
          value={lesson.mode}
          onChange={(e) =>
            setLesson({ ...lesson, mode: e.target.value as Mode })
          }
        >
          {modes.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
        <span>{hud.inside ? "Nhà riêng" : "Khu phố"}</span>
      </header>
      <section aria-live="polite">
        <div>
          <b>Đi cùng Milo</b>
          <strong>{stage}/6</strong>
        </div>
        <progress max={6} value={stage} />
        <div>
          {goal}
          {stage < 6 && (
            <span>
              <i style={{ transform: "rotate(" + hud.angle + "deg)" }}>↑</i>{" "}
              {hud.meters} m
            </span>
          )}
        </div>
        {stage < 6 && (
          <small className="detail">
            {stage === 4
              ? "Quay qua cửa nhà xanh để vào bếp."
              : tasks[stage][1]}
          </small>
        )}
        {stage === 6 && (
          <small className="detail">
            Tự trả lời{" "}
            {[lesson.mia, lesson.sam].filter((v) => v === "typed").length}/2 ·
            Có hỗ trợ{" "}
            {
              [lesson.mia, lesson.sam].filter(
                (v) => v === "assisted" || v === "sample",
              ).length
            }
            /2
          </small>
        )}
        {stage === 6 && (
          <button
            onClick={() => {
              record([], -1);
              game.current?.reset();
            }}
          >
            Chơi lại · Giữ sổ từ
          </button>
        )}
      </section>
      <footer>
        <span>
          WASD · Di chuyển　 Shift · Chạy　 Kéo để nhìn　 E · Tương tác
        </span>
        <button onClick={() => game.current?.toggle()}>V · Góc nhìn</button>
      </footer>
      {hud.near && !panel && (
        <button className="action" onClick={() => game.current?.use()}>
          E　{label(hud.near)}
        </button>
      )}
      <nav>
        {["w", "a", "s", "d"].map((k, i) => (
          <button
            key={k}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              game.current?.keys.add(k);
            }}
            onLostPointerCapture={() => game.current?.keys.delete(k)}
          >
            {["↑", "←", "↓", "→"][i]}
          </button>
        ))}
      </nav>
      {warn && (
        <aside role="alert">
          {warn} <button onClick={() => setWarn("")}>Đã hiểu</button>
        </aside>
      )}
      {panel && (
        <div
          className="modal"
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <div role="dialog" aria-modal="true" aria-label={panel}>
            <button className="close" onClick={close} aria-label="Đóng">
              ×
            </button>
            <small>MAPLE STREET　 /　 {stage} / 6</small>
            {npc && entry ? (
              <>
                <h2>{panel}</h2>
                {entry.line}
                <br />
                <small>{entry.tr}</small>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const field = e.currentTarget.elements.namedItem(
                      "response",
                    ) as HTMLInputElement;
                    reply(field.value);
                    field.value = "";
                  }}
                >
                  <input
                    autoFocus
                    required
                    name="response"
                    maxLength={180}
                    placeholder="Gõ câu tiếng Anh…"
                  />
                  <button>Gửi</button>
                </form>
                {lesson.mode === "Practice" && !lesson.seen.includes(panel) ? (
                  <button
                    onClick={() =>
                      setLesson({ ...lesson, seen: [...lesson.seen, panel] })
                    }
                  >
                    Xem gợi ý
                  </button>
                ) : (
                  lesson.mode !== "Challenge" &&
                  suggestions(entry).map((t) => (
                    <button
                      key={t}
                      className="hint"
                      onClick={() => {
                        if (lesson.mode === "Beginner") reply(t, true);
                        else {
                          const input =
                            document.querySelector<HTMLInputElement>(
                              "input[name=response]",
                            );
                          if (input) {
                            input.value = t;
                            input.focus();
                          }
                        }
                      }}
                    >
                      {t}
                    </button>
                  ))
                )}
              </>
            ) : panel === "Milo" ? (
              <>
                <h2>Milo</h2>
                {card("Dog")}
                {card("Leash")}
                <button
                  onClick={() => {
                    record([], 0);
                    close();
                  }}
                >
                  {stage ? "Xoa đầu Milo" : "Đeo dây dắt"}
                </button>
              </>
            ) : (
              <>
                <h2>{label(panel)}</h2>
                {entry ? card(panel) : <small>Khám phá · {panel}</small>}
                {panel === "Bowl" && stage === 5 && (
                  <button
                    onClick={() => {
                      record([], 5);
                      close();
                    }}
                  >
                    Cho Milo uống nước
                  </button>
                )}
              </>
            )}
            {feedback && <p role="status">{feedback}</p>}
            <button className="hint" onClick={close}>
              Trở lại
            </button>
          </div>
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
