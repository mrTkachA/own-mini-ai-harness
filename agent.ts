import { aiAdapter } from "./ai-adapter.ts";
import { memoryRepository } from "./memory-repository.ts";
import { toolsRegistry } from "./tools-registry.ts";
import type { Message } from "./types.ts";

export const agent = {
  async run(prompt: Message): Promise<Message> {
    // save to local memory prompt from the  client
    await memoryRepository.save(prompt);

    // get from .jsonl file all history as an array
    const chatHistory = memoryRepository.get();

    // tools are array of metadata of each tool (such read & write)
    const metaTools = Object.values(toolsRegistry).map((tool) => tool.meta);

    // send to model {messages & tools} and wait for the response
    const {
      message: answer,
      toolCalls,
      originalItems,
    } = await aiAdapter.ask({
      messages: chatHistory,
      tools: metaTools,
    });

    // once we have response - add to the .jsonl with all history
    await memoryRepository.save(answer);

    // return last answer to the client
    return answer;
  },
};
