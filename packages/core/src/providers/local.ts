import type { LLMProvider, GenerateOptions } from './types.js';

interface OllamaResponse {
  model: string;
  message: { role: string; content: string };
  done: boolean;
}

export class LocalProvider implements LLMProvider {
  name = 'local';
  private baseUrl: string;
  private defaultModel: string;

  constructor(model?: string) {
    this.baseUrl = process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434';
    this.defaultModel = model ?? process.env.OLLAMA_MODEL ?? 'llama3.1';
  }

  async generate(prompt: string, options?: GenerateOptions): Promise<string> {
    const url = `${this.baseUrl}/api/chat`;
    const body = {
      model: options?.model ?? this.defaultModel,
      messages: [{ role: 'user', content: prompt }],
      stream: false,
      options: {
        num_predict: options?.maxTokens ?? 4096,
        temperature: options?.temperature ?? 0.7,
      },
    };

    let response: Response;
    try {
      response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
    } catch (err) {
      throw new Error(
        `Failed to connect to Ollama at ${this.baseUrl}. ` +
        `Make sure Ollama is running (ollama serve) and accessible. ` +
        `Original error: ${err instanceof Error ? err.message : String(err)}`
      );
    }

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Ollama API error (${response.status}): ${text}`);
    }

    const data = (await response.json()) as OllamaResponse;
    const content = data.message?.content;
    if (!content) {
      throw new Error('Empty response from Ollama');
    }
    return content;
  }
}
