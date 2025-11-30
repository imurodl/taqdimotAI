import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { BaseAIProvider } from './base.provider';

@Injectable()
export class GeminiProvider extends BaseAIProvider {
  private readonly logger = new Logger(GeminiProvider.name);
  private genAI: GoogleGenerativeAI;
  private model: any;

  constructor(private configService: ConfigService) {
    super();
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');

    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not configured');
    }

    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
  }

  async generateContent(prompt: string): Promise<string> {
    this.logger.log('Generating content with Gemini...');

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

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
