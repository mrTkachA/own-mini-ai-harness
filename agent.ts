import { aiAdapter } from "./ai-adapter.ts";
import { memoryRepository } from "./memory-repository.ts";
import { toolsRegistry } from "./tools-registry.ts";
import type { ResponseInputItem } from "openai/resources/responses/responses";
import type { Message } from "./types.ts";

export const agent = {
  async run(prompt: Message): Promise<Message> {
    // save to local memory prompt from the  client
    await memoryRepository.save([prompt]);

    // tools are array of metadata of each tool (such read & write) that stored locally
    const metaTools = Object.values(toolsRegistry).map((tool) => tool.meta);

    const MAX_ITERATIONS = 10;

    for (let i = 0; i < MAX_ITERATIONS; i++) {
      // get all chat history: messages, tool calls, tool outputs, reasoning – everything
      const chatHistory = memoryRepository.get();

      // send to model {messages & tools} and wait for the response
      // aiAdapter returns 'messages | toolCalls' + !originalItems
      const { message, toolCalls, originalItems } = await aiAdapter.ask({
        messages: chatHistory,
        tools: metaTools,
      });

      // save everything that model returned (message, reasoning, function_call, ...)
      await memoryRepository.save(originalItems);

      // if model didn't request tooCall() – exit the loop and show msg to client
      if (toolCalls.length === 0) return message;

      // run each requested tool and send the result back on the next iteration
      const toolOutputs: ResponseInputItem[] = [];

      for (const singleTool of toolCalls) {
        let output: string;
        try {
          const tool = toolsRegistry[singleTool.name];
          if (!tool) throw new Error(`Unknown tool: ${singleTool.name}`);
          output = await tool.execute(singleTool.args);
        } catch (error) {
          output = `Error: ${error instanceof Error ? error.message : error}`;
        }

        toolOutputs.push({
          type: "function_call_output",
          call_id: singleTool.callId,
          output,
        });
      }

      await memoryRepository.save(toolOutputs);
    }

    console.error(
      new Error(`Agent did not finish in ${MAX_ITERATIONS} iterations`),
    );

    // when MAX_ITERATIONS is over - notify client with msg
    return {
      role: "assistant",
      content: "Вичерпано ліміт запитів. Спробуй ще раз.",
    };
  },
};
