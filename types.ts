export type Message = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type LogCallback = (message: string) => void;

// A request from the model to run one of our tools (`function_call` item).
export type ToolCall = {
  callId: string;
  name: string;
  args: Record<string, unknown>;
};

export type Tool = {
  // meta has structure that is required by OpenAi to include into `tool` object
  meta: {
    type: "function";
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
  // Each tool controls what details are safe and useful to log.
  log: {
    start: (args: any) => string;
    finish: (args: any, result: string) => string;
  };
  // Runs locally when the model calls the tool.
  execute: (args: any) => Promise<string>;
};
