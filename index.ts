import { createInterface } from "node:readline";
import { styleText } from "node:util";
import { agent } from "./agent.js";
import type { Message } from "./types.js";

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

  const result = await agent.run(message);

  process.stdout.write(`${result.content}\n`);

  rl.prompt();
});
