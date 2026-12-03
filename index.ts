import { createInterface } from "node:readline";
import { styleText } from "node:util";
import { agent } from "./agent.ts";
import { greeting } from "./greeting.ts";
import type { Message } from "./types.ts";

process.stdout.write(`${greeting}\n`);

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

  try {
    const result = await agent.run(message, (logMessage) => {
      if (logMessage) {
        process.stdout.write(`🔹  ${logMessage}\n`);
      }
    });

    process.stdout.write(`🧠 ${result.content}\n`);
  } catch (error) {
    console.error(error);

    process.stdout.write(
      `${error instanceof Error ? error.message : String(error)}\n`,
    );
  }

  rl.prompt();
});
