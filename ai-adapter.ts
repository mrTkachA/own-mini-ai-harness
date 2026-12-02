import type {
  Response as OpenAIResponse,
  ResponseOutputMessage,
  ResponseOutputText,
} from 'openai/resources/responses/responses';

export type Message = {
  role: 'system' | 'user' | 'assistant';
  content: string;
};

const API_URL = process.env.API_URL;
const OPEN_AI_KEY = process.env.OPEN_AI_KEY;
const AI_MODEL = process.env.AI_MODEL;

export const aiAdapter = {
  async ask(messages: Message[]): Promise<Message> {
    if (!API_URL) throw new Error("API_URL is not set");

    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-type": "application/json",
        Authorization: `Bearer ${OPEN_AI_KEY}`
      },
      body: JSON.stringify({
        model: AI_MODEL,
        input: messages
      })
    });

    const data = (await response.json()) as OpenAIResponse;

    if (!response.ok) throw new Error(data.error?.message);

    const content =  data.output
      .filter((item): item is ResponseOutputMessage => item.type === 'message')
      .flatMap((item) => item.content)
      .filter((part): part is ResponseOutputText => part.type === 'output_text')
      .map((part) => part.text)
      .join(' ')

    return {
      role: "assistant",
      content
    };
  }
};


// structure of data from `https://api.openai.com/v1/responses`

// data: {
//   "id": "",
//   "object": "response",
//   "created_at": 0,
//   "status": "",
//   "error": null,
//   "incomplete_details": null,
//   "instructions": null,
//   "max_output_tokens": null,
//   "model": "",
//   "output": []
// }


// structure of output:

// data.output: {
//   "type": "message",
//   "id": "",
//   "status": "completed",
//   "role": "assistant",
//   "content": [
//     { "type": "output_text", "text": "", "annotations": [] }
//   ]
// }
