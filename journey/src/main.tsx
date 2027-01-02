import { initialHouse, type Household } from "./Household";
import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/nunito";
import "./style.css";
import { start, type Bridge } from "./GameEngine";
import {
  learning,
  modeMap,
  openTurn,
  connectEvents,
  vocabulary,
} from "./Learning";
import { modes, fresh, evidence, type Mode, type Attempt } from "./Attempts";
const { entries, tasks, answer, suggestions } = learning;
import {
  IndexedDBLearningStore,
  OfflineEventQueue,
  WorldStateAdapter,
} from "./Offline";
import { distinct, type Pose } from "./SaveSystem";
import type { Target } from "./World";

const words = new Map(entries.map((e) => [e.name, e]));
const label = (name: Target) =>
  name === "Milo" ? "Milo" : words.get(name)?.vi || name;
const speaker = new Audio();
const { restore, write } = WorldStateAdapter;
const store = new IndexedDBLearningStore();
function App() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef<ReturnType<typeof start> | null>(null);
  const [initial] = useState(restore);
  const [save, setSave] = useState(initial.save);
  const [quality, setQuality] = useState(innerWidth < 800 ? "Low" : "High");
  const [stats, report] = useState("");
  const [compact, hide] = useState(false);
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
    report,
    interact: () => {},
    returnHome: () => {},
    outside: () => {},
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
  const offlineError = () =>
    setWarn(
      "Không lưu được dữ liệu ngoại tuyến. Kiểm tra dung lượng hoặc quyền lưu trữ.",
    );
  function remember(names: string[]) {
    const ids = names.flatMap((n) => vocabulary(n)?.vocabularyId ?? []);
    if (ids.length) store.words(ids).catch(offlineError);
  }
  const lesson = save.learning ?? fresh();
  function setLesson(a: Attempt) {
    state.current = { ...state.current, learning: a };
    persist(game.current?.snapshot());
    setSave(state.current);
  }
  function record(
    names: string[] = [],
    action?: string,
    result?: ReturnType<typeof answer>,
  ) {
    const current = state.current;
    let quest;
    try {
      quest = learning.restoreMilo(current.stage, current.action);
    } catch {
      quest = learning.restoreMilo(current.stage);
    }
    if (action === "reset") quest = learning.restoreMilo(0);
    else if (action)
      quest = learning.evaluateQuestAction(quest, action, result);
    const updated = {
      ...current,
      ...quest,
      learning: action === "reset" ? fresh(lesson.mode) : current.learning,
      words: [...current.words],
    };
    remember(names);
    updated.words = distinct([...current.words, ...names]);
    state.current = updated;
    bridge.current.stage = updated.stage;
    persist(action === "reset" ? undefined : game.current?.snapshot());
    setSave(updated);
  }
  const house = game.current?.snapshot().house ?? initialHouse();
  function action(title: string, change: Partial<Household>, finish = false) {
    return (
      <button
        className="do"
        onClick={() => {
          if (!game.current?.change(change)) {
            setFeedback(
              "Đưa cả bạn và Milo ra khỏi lối cửa trước khi đóng mở.",
            );
            return;
          }
          if (finish) record([], "give-water");
          close();
        }}
      >
        {title}
      </button>
    );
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
    if (name === "Mia" || name === "Sam") {
      const d = openTurn(name, lesson.mode, lesson.session);
      if (d && stage === (name === "Mia" ? 2 : 3)) {
        const attemptId =
          (lesson.session?.dialogueId === d.snapshot().dialogueId &&
            lesson.attemptId) ||
          crypto.randomUUID();
        const exposed =
          lesson.mode === "Beginner" || lesson.seen.includes(name);
        if (exposed && d.snapshot().hintLevel < 5)
          learning.requestHint(d, 5, attemptId, crypto.randomUUID());
        setLesson({
          ...lesson,
          attemptId,
          session: d.snapshot(),
          seen: exposed ? [...new Set([...lesson.seen, name])] : lesson.seen,
        });
      }
    } else if (name === "Milo") record(["Dog", "Leash"], "meet-milo");
    else if (learning.resolveObjectLearning(name).length)
      record(
        [name],
        name === "Moss"
          ? "find-moss"
          : name === "Bowl"
            ? "find-bowl"
            : undefined,
      );
  };
  bridge.current.returnHome = () => record(["Front door"], "return-home");
  bridge.current.outside = () => {
    if (state.current.action !== "find-moss") record([], "walk-outside");
  };
  useEffect(() => {
    const queue = new OfflineEventQueue(store, offlineError);
    store.db.catch(offlineError);
    connectEvents(queue.append);
    queue.replay();
    remember(initial.save.words);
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
    if (stage !== (panel === "Mia" ? 2 : 3)) {
      setFeedback("Hãy theo dõi mục tiêu hiện tại để tiếp tục.");
      return;
    }
    const d = openTurn(panel, lesson.mode, lesson.session);
    if (!d) return;
    const attemptId = lesson.attemptId || crypto.randomUUID();
    if (sample && d.snapshot().hintLevel < 5)
      learning.requestHint(d, 5, attemptId, crypto.randomUUID());
    const level = learning.retryAnswer(d)?.hintLevel ?? 0;
    const result = answer(panel, text, modeMap[lesson.mode], level);
    const submitted = learning.submitDialogueAnswer(
      d,
      text,
      attemptId,
      crypto.randomUUID(),
    );
    const kind = sample ? "sample" : level ? "assisted" : "typed";
    const ok =
      !submitted.retry &&
      submitted.assessment?.taskCompletion &&
      result.step === stage;
    setLesson({
      ...lesson,
      session: ok ? undefined : d.snapshot(),
      attemptId: undefined,
      ...(ok ? { [panel.toLowerCase()]: kind } : {}),
    });
    if (ok)
      record([], panel === "Mia" ? "request-water" : "introduce-milo", result);
    setFeedback(
      (sample ? "Câu mẫu" : level ? "Gõ sau gợi ý" : "Tự nhập") +
        " · " +
        result.line +
        " · " +
        result.tr +
        (result.tr !== submitted.feedback ? " " + submitted.feedback : ""),
    );
  }
  function reveal() {
    if (!panel) return;
    const d = openTurn(panel, lesson.mode, lesson.session);
    if (!d) return;
    const attemptId = lesson.attemptId || crypto.randomUUID();
    learning.requestHint(d, 5, attemptId, crypto.randomUUID());
    setLesson({
      ...lesson,
      attemptId,
      session: d.snapshot(),
      seen: [...lesson.seen, panel],
    });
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
      <header hidden={compact}>
        <b>🍁 Maple Street</b>
        <select
          aria-label="Chế độ học"
          value={lesson.mode}
          onChange={(e) => {
            setLesson({ ...lesson, mode: e.target.value as Mode });
            e.currentTarget.blur();
          }}
        >
          {modes.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
        <span>{hud.inside ? "Nhà riêng" : "Khu phố"}</span>
      </header>
      <section hidden={compact} aria-live="polite">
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
              : stage === 5
                ? house.bowl === "held"
                  ? "Đến bồn rửa, mở vòi rồi hứng nước."
                  : house.bowl === "full"
                    ? "Đặt bát về chỗ cũ."
                    : house.bowl === "served"
                      ? "Mời Milo uống nước."
                      : "Cầm bát đến bồn rửa hoặc dùng nước Mia đưa ở Beginner."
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
              record([], "reset");
              game.current?.reset();
            }}
          >
            Chơi lại · Giữ sổ từ
          </button>
        )}
      </section>
      {!panel && (
        <details className="settings">
          <summary>⚙ Tùy chỉnh</summary>
          <label>
            Chất lượng{" "}
            <select
              value={quality}
              onChange={(e) => {
                setQuality(e.target.value);
                game.current?.quality(
                  e.target.value as "Low" | "Medium" | "High",
                );
              }}
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </label>
          <label>
            Độ nhạy{" "}
            <input
              type="range"
              min=".3"
              max="2.5"
              step=".1"
              defaultValue={game.current?.view.sensitivity ?? 1}
              onChange={(e) => {
                if (game.current)
                  game.current.view.sensitivity = +e.target.value;
              }}
            />
          </label>
          <label>
            Khoảng cách{" "}
            <input
              type="range"
              min="1"
              max="5"
              step=".1"
              defaultValue={
                game.current?.view.zoom ?? save.pose?.camera.zoom ?? 3.36
              }
              onChange={(e) => {
                if (game.current) game.current.view.zoom = +e.target.value;
              }}
            />
          </label>
          <button onClick={() => hide(!compact)}>
            {compact ? "Hiện HUD" : "Ẩn HUD"}
          </button>
          <output>{stats}</output>
        </details>
      )}
      <footer hidden={compact}>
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
      <nav hidden={compact && innerWidth > 800}>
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
                {lesson.mode === "Challenge" && panel === "Mia" && (
                  <p>Hãy dùng một câu xin nước đầy đủ.</p>
                )}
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
                  <button onClick={reveal}>Xem gợi ý</button>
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
                    record([], "find-leash");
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
                <div>
                  {panel === "Front door" &&
                    action(house.open ? "Đóng cửa" : "Mở cửa", {
                      open: !house.open,
                    })}
                  {panel === "Fridge" &&
                    action(house.fridge ? "Đóng tủ lạnh" : "Mở tủ lạnh", {
                      fridge: !house.fridge,
                    })}
                  {panel === "Mailbox" &&
                    action(house.mail ? "Đóng hộp thư" : "Mở hộp thư", {
                      mail: !house.mail,
                    })}
                  {panel === "Light" &&
                    action(house.light ? "Tắt đèn" : "Bật đèn", {
                      light: !house.light,
                    })}
                  {panel === "Stool" && (
                    <button
                      onClick={() => {
                        game.current?.sit();
                        close();
                      }}
                    >
                      Ngồi · Di chuyển để đứng dậy
                    </button>
                  )}
                  {(panel === "Sink" || panel === "Faucet") && (
                    <>
                      {action(house.tap ? "Khóa vòi" : "Mở vòi nước", {
                        tap: !house.tap,
                      })}
                      {house.tap &&
                        house.bowl === "held" &&
                        action("Hứng nước vào bát", {
                          tap: false,
                          bowl: "full",
                        })}
                    </>
                  )}
                  {panel === "Bowl" && stage === 5 && (
                    <>
                      {house.bowl === "floor" &&
                        action("Cầm bát lên", { bowl: "held" })}
                      {house.bowl === "held" &&
                        action("Đặt bát xuống", { bowl: "floor" })}
                      {house.bowl === "full" &&
                        action("Đặt bát xuống", { bowl: "served" })}
                      {(house.bowl === "served" ||
                        (house.bowl === "floor" &&
                          lesson.mode === "Beginner")) &&
                        action("Cho Milo uống nước", { bowl: "served" }, true)}
                    </>
                  )}
                </div>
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
