import type {
  Response as OpenAIResponse,
  ResponseFunctionToolCall,
  ResponseInputItem,
  ResponseOutputMessage,
  ResponseOutputText,
} from "openai/resources/responses/responses";
import type { Tool, ToolCall } from "./types.ts";

const API_URL = process.env.API_URL;
const OPEN_AI_KEY = process.env.OPEN_AI_KEY;
const AI_MODEL = process.env.AI_MODEL;

type AskParams = {
  messages: ResponseInputItem[];
  tools: Tool["meta"][];
};

type AskPromiseResponse = Promise<{
  message: { role: "assistant" | "system" | "user"; content: string };
  toolCalls: ToolCall[];
  originalItems: ResponseInputItem[];
}>;

export const aiAdapter = {
  async ask({ messages, tools = [] }: AskParams): AskPromiseResponse {
    if (!API_URL) throw new Error("API_URL is not set");

    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-type": "application/json",
        Authorization: `Bearer ${OPEN_AI_KEY}`,
      },
      body: JSON.stringify({
        model: AI_MODEL,
        input: messages,
        tools,
      }),
    });

    const data = (await response.json()) as OpenAIResponse;

    if (!response.ok) throw new Error(data.error?.message);

    const content = data.output
      .filter((item): item is ResponseOutputMessage => item.type === "message")
      .flatMap((item) => item.content)
      .filter((part): part is ResponseOutputText => part.type === "output_text")
      .map((part) => part.text)
      .join(" ");

    const toolCalls: ToolCall[] = data.output
      .filter(
        (item): item is ResponseFunctionToolCall =>
          item.type === "function_call",
      )
      .map((item) => ({
        callId: item.call_id,
        name: item.name,
        args: JSON.parse(item.arguments),
      }));

    return {
      message: { role: "assistant", content },
      // all tools that came from OpenAI with type 'function_call'
      toolCalls,
      // originalItems - all data from OpenAI (including thinking)
      // output items are accepted back as input; the SDK types just don't prove it
      originalItems: data.output as ResponseInputItem[],
    };
  },
};

// structure of data from `https://api.openai.com/v1/responses`

// data: {
//   id: string;
//   object: "response";
//   created_at: number; // unix-час у секундах
//   status: "completed" | "failed" | "in_progress" | "cancelled" | "queued" | "incomplete";
//   error: { code: string; message: string } | null;
//   incomplete_details: { reason: "max_output_tokens" | "content_filter" } | null;
//   instructions: string | null;
//   max_output_tokens: number | null;
//   model: string;
//   output: OutputItem[]; // див. нижче
// }

// structure of output:

// data.output: Array<
//   | {
//       type: "message";
//       id: string;
//       status: "in_progress" | "completed" | "incomplete";
//       role: "assistant";
//       content: Array<{
//         type: "output_text";
//         text: string;
//         annotations: unknown[];
//       }>;
//     }
//   | {
//       type: "function_call";
//       id: string;
//       call_id: string;
//       name: string;
//       arguments: string; // JSON-рядок, його треба розпарсити
//       status: "in_progress" | "completed" | "incomplete";
//     }
//   | {
//       type: "reasoning";
//       id: string;
//       summary: Array<{ type: "summary_text"; text: string }>; // може бути порожнім
//       encrypted_content?: string | null; // лише якщо його попросили в include
//       status?: "in_progress" | "completed" | "incomplete";
//     }
// >
