import { IAIProvider } from '../../../libs/interfaces/ai-provider.interface';

export abstract class BaseAIProvider implements IAIProvider {
  abstract generateContent(prompt: string): Promise<string>;
  abstract getName(): string;

  protected sanitizeResponse(response: string): string {
    return response.trim();
  }
}
