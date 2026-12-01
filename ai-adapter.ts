import type {Response as OpenAIResponse} from 'openai/resources/responses/responses';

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

    return {
      role: "assistant",
      content: data.output as any
    }

  }
};
