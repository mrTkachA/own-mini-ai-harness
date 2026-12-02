import {createInterface} from "node:readline";
import {styleText} from "node:util";
import {aiAdapter} from "./ai-adapter.ts";
import type {Message} from "./types.ts";
import {createMemoryRepository} from "./memory-repository.ts";

const rl = createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: styleText(['bold', 'green'], '🤦‍♀️ > ')
});

rl.prompt();

rl.on('line', async (commandLine) => {
  const message: Message = {
    role: 'user',
    content: commandLine,
  }
  memoryRepository.save(message);
  const history = memoryRepository.get();
  const result = await aiAdapter.ask(history);
  memoryRepository.save(result);
  process.stdout.write(`${result.content}\n`);
  rl.prompt();
})

const memoryRepository = createMemoryRepository();