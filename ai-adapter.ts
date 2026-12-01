export type Message = {
  role: 'system' | 'user' | 'assistant';
  content: string;
};

export const aiAdapter = {
  async ask(messages: Message[]): Promise<Message> {
    return {role: 'assistant', content: 'yo yo'};
  }
};
