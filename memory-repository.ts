import { appendFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import type { Message } from "./types.ts";

const SESSIONS_DIR = "sessions";

// One file per process run (= one session), named by session start time.
const startedAt = new Date().toISOString();

// SESSION_FILE – is a path `sessions/2026-12-02T09-26-31.311Z.jsonl`
const SESSION_FILE = join(
  SESSIONS_DIR,
  `${startedAt.replaceAll(":", "-")}.jsonl`,
);

export const memoryRepository = {
  _memory: [] as Message[],
  _isDirReady: false,

  // this -> memoryRepository
  async save(message: Message): Promise<void> {
    this._memory.push(message);

    if (!this._isDirReady) {
      await mkdir(SESSIONS_DIR, { recursive: true });
      this._isDirReady = true;
    }
    const record = { timestamp: new Date().toISOString(), ...message };
    await appendFile(SESSION_FILE, `${JSON.stringify(record)}\n`);
  },

  get(): Message[] {
    return [...this._memory];
  },
};

// Альтернатива: фабрика на замиканнях (справжня приватність memory)

// export const createMemoryRepository = () => {
//   const memory: Message[] = [];
//
//   // One file per repository instance (= one session), named by session start time.
//   const startedAt = new Date().toISOString();
//
//   // sessionFile – is a .jsonl for each dialog
//   const sessionFile = join(
//     SESSIONS_DIR,
//     `${startedAt.replaceAll(":", "-")}.jsonl`,
//   );
//   let dirReady = false;
//
//   return {
//     save: async (message: Message): Promise<void> => {
//       memory.push(message);
//
//       if (!dirReady) {
//         await mkdir(SESSIONS_DIR, { recursive: true });
//         dirReady = true;
//       }
//       const record = { timestamp: new Date().toISOString(), ...message };
//       await appendFile(sessionFile, `${JSON.stringify(record)}\n`);
//     },
//     get: (): Message[] => [...memory],
//   };
// };
