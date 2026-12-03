import { aiAdapter } from "./ai-adapter.ts";
import { memoryRepository } from "./memory-repository.ts";
import { toolsRegistry } from "./tools-registry.ts";
import type { ResponseInputItem } from "openai/resources/responses/responses";
import type { LogCallback, Message } from "./types.ts";

// noopLog = no operations log
const noopLog: LogCallback = () => {};

export const agent = {
  async run(prompt: Message, log: LogCallback = noopLog): Promise<Message> {
    // save to local memory prompt from the client
    await memoryRepository.save([prompt]);

    // tools are array of metadata of each tool (such read & write) that stored locally
    const metaTools = Object.values(toolsRegistry).map((tool) => tool.meta);

    const MAX_ITERATIONS = 10;

    for (let i = 0; i < MAX_ITERATIONS; i++) {
      // get all chat history: messages, tool calls, tool outputs, reasoning – everything
      const chatHistory = memoryRepository.get();

      // send to model {messages & tools} and wait for the response
      const { message, toolCalls, originalItems } = await aiAdapter.ask({
        messages: chatHistory,
        tools: metaTools,
      });

      // save everything that model returned (message, reasoning, function_call, ...)
      await memoryRepository.save(originalItems);

      // if model didn't request toolCall() – exit the loop and show msg to client
      if (toolCalls.length === 0) return message;

      // run each requested tool and send the result back on the next iteration
      const toolOutputs: ResponseInputItem[] = [];

      for (const singleTool of toolCalls) {
        let output: string;
        const tool = toolsRegistry[singleTool.name];
        const { args } = singleTool;

        if (!tool) {
          output = `Error: Unknown tool: ${singleTool.name}`;
        } else {
          log(tool.log.start(args));
          try {
            output = await tool.execute(args);
          } catch (error) {
            output = `Error: ${error instanceof Error ? error.message : error}`;
          }
          log(tool.log.finish(args, output));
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
