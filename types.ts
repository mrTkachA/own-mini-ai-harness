export type Message = {
  role: "system" | "user" | "assistant";
  content: string;
};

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
  // Runs locally when the model calls the tool.
  execute: (args: any) => Promise<string>;
};
