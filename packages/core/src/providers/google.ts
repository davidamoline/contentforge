import { GoogleGenerativeAI } from '@google/generative-ai';
import type { LLMProvider, GenerateOptions } from './types.js';

export class GoogleProvider implements LLMProvider {
  name = 'google';
  private genAI: GoogleGenerativeAI;
  private defaultModel: string;

  constructor(model?: string, apiKey?: string) {
    const key = apiKey || process.env.GOOGLE_API_KEY;
    if (!key) {
      throw new Error('GOOGLE_API_KEY environment variable is required for Google provider');
    }
    this.genAI = new GoogleGenerativeAI(key);
    this.defaultModel = model ?? 'gemini-2.0-flash';
  }

  async generate(prompt: string, options?: GenerateOptions): Promise<string> {
    const model = this.genAI.getGenerativeModel({
      model: options?.model ?? this.defaultModel,
      generationConfig: {
        maxOutputTokens: options?.maxTokens ?? 4096,
        temperature: options?.temperature ?? 0.7,
      },
    });

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    if (!text) {
      throw new Error('Empty response from Google Gemini API');
    }
    return text;
  }
}
