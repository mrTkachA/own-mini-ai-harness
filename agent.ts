import { aiAdapter } from "./ai-adapter.ts";
import { memoryRepository } from "./memory-repository.ts";
import type { Message } from "./types.ts";

export const agent = {
  async run(prompt: Message): Promise<Message> {
    // save to local memory prompt from the  client
    await memoryRepository.save(prompt);

    // get from .jsonl file all history as an array
    const chatHistory = memoryRepository.get();

    // send to model and wait for the response
    const answer = await aiAdapter.ask(chatHistory);

    // once we have response - add to the .jsonl with all history
    await memoryRepository.save(answer);

    // return last answer to the client
    return answer;
  },
};
