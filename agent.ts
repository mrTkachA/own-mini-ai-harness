import { aiAdapter } from "./ai-adapter.ts";
import { memoryRepository } from "./memory-repository.ts";
import type { Message } from "./types.ts";

export const agent = {
  async run(prompt: Message): Promise<Message> {
    await memoryRepository.save(prompt);

    const chatHistory = memoryRepository.get();

    const result = await aiAdapter.ask(chatHistory);

    await memoryRepository.save(result);
    return result;
  },
};
