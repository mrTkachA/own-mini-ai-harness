import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import type { Tool } from "./types.js";

export const toolsRegistry: Record<string, Tool> = {
  read_file: {
    // metadata about READ tool to be accepted by OpenAI model
    meta: {
      type: "function",
      name: "read_file",
      description:
        "Read a text file and return its content. If the file does not exist, returns a 'File not found' message.",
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
    log: {
      start: ({ path }: { path: string }) =>
        `Tool read_file started: reading file "${path}"`,
      finish: (_args: { path: string }, result: string) => {
        if (
          result.startsWith("File not found:") ||
          result.startsWith("Error:")
        ) {
          return `Tool read_file finished: ${result}`;
        }
        // Never include the file contents in logs.
        return "Tool read_file finished: file content read (content omitted)";
      },
    },
    execute: async ({ path }: { path: string }) => {
      try {
        return await readFile(path, "utf-8");
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") {
          return `File not found: ${path}. Check the path, or create it with write_file.`;
        }
        throw error;
      }
    },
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
    log: {
      // Deliberately omit content: it can be large or sensitive.
      start: ({ path }: { path: string }) =>
        `Tool write_file started: writing file "${path}"`,
      finish: (_args: { path: string }, result: string) =>
        `Tool write_file finished: ${result}`,
    },
    execute: async ({ path, content }: { path: string; content: string }) => {
      await mkdir(dirname(path), { recursive: true });
      await writeFile(path, content, "utf-8");
      return `File ${path} written`;
    },
  },
};
