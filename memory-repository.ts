import type { Message } from "./types.ts";

export const createMemoryRepository = () => {
  const memory: Message[] = [];

  return {
    save: (message: Message): void => {
      memory.push(message);
    },
    get: (): Message[] => [...memory],
  };
};

// Альтернатива: OOP-об'єкт з приватністю за домовленістю (_memory)

// const memoryRepository = {
//   _memory: [] as Message[],
//
//   save(message: Message): void {
//     this._memory.push(message);
//   },
//
//   get(): Message[] {
//     return [...this._memory];
//   },
// };
