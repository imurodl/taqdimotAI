import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';
import { BaseAIProvider } from './base.provider';

@Injectable()
export class GeminiProvider extends BaseAIProvider {
  private readonly logger = new Logger(GeminiProvider.name);
  private client: GoogleGenAI;

  constructor(private configService: ConfigService) {
    super();
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');

    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not configured');
    }

    this.client = new GoogleGenAI({ apiKey });
  }

  async generateContent(prompt: string): Promise<string> {
    this.logger.log('Generating content with Gemini...');

    try {
      const response = await this.client.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: prompt,
      });

      const text = response.text || '';

      this.logger.log(`Generated ${text.length} characters`);

      return this.sanitizeResponse(text);
    } catch (error) {
      this.logger.error('Error generating content with Gemini', error);
      throw new Error(`Gemini API error: ${error.message}`);
    }
  }

  getName(): string {
    return 'Gemini';
  }
}
