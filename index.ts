import { createInterface } from "node:readline";
import { styleText } from "node:util";
import { aiAdapter } from "./ai-adapter.ts";
import type { Message } from "./types.ts";
import { memoryRepository } from "./memory-repository.ts";

const rl = createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: styleText(["bold", "green"], "❯ "),
});

rl.prompt();

rl.on("line", async (commandLine) => {
  const message: Message = {
    role: "user",
    content: commandLine,
  };
  await memoryRepository.save(message);
  const history = memoryRepository.get();
  const result = await aiAdapter.ask(history);
  await memoryRepository.save(result);
  process.stdout.write(`${result.content}\n`);
  rl.prompt();
});
