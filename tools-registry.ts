import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

type Tool = {
  // meta has structure that is required by OpenAi to include into `tool` object
  meta: {
    type: "function";
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
  // Runs locally when the model calls the tool.
  execute: (args: any) => Promise<string>;
};

export const toolsRegistry: Record<string, Tool> = {
  read_file: {
    // metadata about READ tool to be accepted by OpenAI model
    meta: {
      type: "function",
      name: "read_file",
      description: "Read a text file and return its content.",
      parameters: {
        type: "object",
        // properties (path) will be used by execute() fn
        properties: {
          path: { type: "string", description: "Path to the file" },
        },
        required: ["path"],
        additionalProperties: false,
      },
    },
    execute: async ({ path }: { path: string }) => readFile(path, "utf-8"),
  },

  write_file: {
    // metadata about WRITE tool to be accepted by OpenAI model
    meta: {
      type: "function",
      name: "write_file",
      description: "Write text to a file (overwrites if it exists).",

      parameters: {
        type: "object",
        // properties (path & content) will be used by execute() fn
        properties: {
          path: { type: "string", description: "Path to the file" },
          content: { type: "string", description: "Text to write" },
        },
        required: ["path", "content"],
        additionalProperties: false,
      },
    },
    execute: async ({ path, content }: { path: string; content: string }) => {
      await mkdir(dirname(path), { recursive: true });
      await writeFile(path, content, "utf-8");
      return `File ${path} written`;
    },
  },
};
