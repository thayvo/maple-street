import type { LearningEvent } from "../../.learning/src/learning/practice";
import { restore, write } from "./SaveSystem.ts";
export const WorldStateAdapter = { restore, write };
export type LearningEventAdapter = (event: LearningEvent) => void;
type Row = { scope: string; id: string; event: LearningEvent; acked: boolean };
export class IndexedDBLearningStore {
  readonly scope = "preview:guest";
  db = new Promise<IDBDatabase>((ok, fail) => {
    const r = indexedDB.open("maple-journey", 1);
    r.onupgradeneeded = () => {
      for (const name of ["events", "words"])
        r.result.createObjectStore(name, { keyPath: ["scope", "id"] });
    };
    r.onsuccess = () => {
      r.result.onversionchange = () => r.result.close();
      ok(r.result);
    };
    r.onerror = () => fail(r.error);
    r.onblocked = () => fail(Error("blocked"));
  });
  async transaction(table: string, change: (s: IDBObjectStore) => void) {
    const db = await this.db;
    return new Promise<void>((ok, fail) => {
      const t = db.transaction(table, "readwrite");
      t.oncomplete = () => ok();
      t.onabort = () => fail(t.error);
      try {
        change(t.objectStore(table));
      } catch (e) {
        t.abort();
        fail(e);
      }
    });
  }
  words(ids: string[]) {
    return this.transaction("words", (s) => {
      for (const id of new Set(ids))
        s.put({ scope: this.scope, id, discovered: true });
    });
  }
  async pending() {
    const db = await this.db;
    return new Promise<Row[]>((ok, fail) => {
      const q = db
        .transaction("events")
        .objectStore("events")
        .getAll(IDBKeyRange.bound([this.scope], [this.scope, []]));
      q.onsuccess = () => ok(q.result.filter((r: Row) => !r.acked));
      q.onerror = () => fail(q.error);
    });
  }
}
export class OfflineEventQueue {
  store: IndexedDBLearningStore;
  warn: () => void;
  prefix = "journey.guest.event.";
  constructor(store: IndexedDBLearningStore, warn: () => void) {
    this.store = store;
    this.warn = warn;
  }
  replay() {
    try {
      for (const k of Object.keys(localStorage).filter((k) =>
        k.startsWith(this.prefix),
      )) {
        try {
          const e = JSON.parse(localStorage.getItem(k)!);
          if (
            e.eventId &&
            k === this.prefix + e.eventId &&
            e.questionId &&
            e.schemaVersion &&
            !e.accountId &&
            !e.profile
          )
            this.append(e);
          else this.warn();
        } catch {
          this.warn();
        }
      }
    } catch {
      this.warn();
    }
  }
  append: LearningEventAdapter = (event) => {
    const id = event.eventId,
      scope = this.store.scope,
      k = this.prefix + id;
    try {
      if (!localStorage.getItem(k))
        localStorage.setItem(k, JSON.stringify(event));
    } catch {
      this.warn();
    }
    this.store
      .transaction("events", (s) => {
        const q = s.get([scope, id]);
        q.onsuccess = () => {
          if (!q.result) s.add({ scope, id, event, acked: false });
        };
      })
      .then(() => localStorage.removeItem(k))
      .catch(this.warn);
  };
}
// Opt-in transport seam only. Never uploads a guest snapshot.
export class SyncCoordinator {
  async flush(
    store: IndexedDBLearningStore,
    send: (
      scope: string,
      e: LearningEvent,
    ) => Promise<{ status: number; eventId?: string; scope?: string }>,
  ) {
    for (const row of await store.pending()) {
      const r = await send(store.scope, row.event);
      if (r.status === 409) return "conflict";
      if (
        r.status < 200 ||
        r.status >= 300 ||
        r.eventId !== row.id ||
        r.scope !== store.scope
      )
        return "pending";
      await store.transaction("events", (s) => {
        s.put({ ...row, acked: true });
      });
    }
    return "done";
  }
}
export const mockTransport = async () => ({ status: 503 });
