# Own Mini AI Harness

A small chat program for the terminal. You type a message, an AI model answers.
The model can also read and write files on your computer.

It is a learning project. It is simple on purpose.

[![Demo video](docs/brag.jpg)](docs/brag.mp4)

Click the picture to watch the 20-second demo.

## What you need

- Node.js 22.18 or newer (Node runs the TypeScript files directly, so there is no build step)
- An API key for an OpenAI-compatible service that supports the **Responses API**

## Setup

1. Install the packages:

   ```
   npm install
   ```

2. Create a file named `.env` in the project folder:

   ```
   API_URL=https://api.openai.com/v1/responses
   OPEN_AI_KEY=your-api-key
   AI_MODEL=your-model-name
   ```

   - `API_URL` is the full address of the Responses endpoint.
   - `OPEN_AI_KEY` is your secret key.
   - `AI_MODEL` is the model name you want to use.

   The `.env` file is ignored by git, so your key will not be pushed.

## Run

```
npm start
```

You will see a green `❯` prompt. Type a message and press Enter. Wait for the answer.

To stop the program, press `Ctrl+C`.

Other commands:

- `npm run debug` starts the program with the Node inspector.
- `npm run typecheck` checks the TypeScript types.

## Tools

The model can use two tools:

- `read_file` reads a text file.
- `write_file` writes a text file. It replaces the file if it already exists.

Try this: `create a file hello.txt with the text "hi"`.

**Warning:** there is no safety check. The model can read or write any file your user can access. Use it only for learning, and do not give it a path you care about.

## Sessions

Every time you start the program, a new session starts. The chat is saved in a file:

```
sessions/<start-time>.jsonl
```

Each line is one JSON item: your message, the model answer, a tool call, or a tool result. The folder is created by itself and is ignored by git.

The history is kept in memory only while the program runs. When you start again, the model does not remember the old chat.

## Limits

The model can call tools many times for one message. The program stops after 10 rounds and prints a short message that the request limit is over. The error is also written to the terminal log. Send your message again to try one more time.

## How the code is organized

| File | What it does |
| --- | --- |
| `index.ts` | Reads your input and prints the answer |
| `agent.ts` | Runs the loop: ask the model, run the tools, ask again |
| `ai-adapter.ts` | Sends the request to the API and reads the answer |
| `memory-repository.ts` | Keeps the chat history and saves it to the session file |
| `tools-registry.ts` | The list of tools: a description for the model and a function to run |
| `types.ts` | Shared types |

## Good to know

- The program works with the OpenAI Responses API format. It will not work with the Claude API without changes, because the request and answer formats are different.
- Local imports use the `.ts` extension, for example `./agent.ts`.
