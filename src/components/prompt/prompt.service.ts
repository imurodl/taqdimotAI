import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GeminiProvider } from './providers/gemini.provider';
import { IAIProvider } from '../../libs/interfaces/ai-provider.interface';
import { PresentationPromptBuilder } from './builders/presentation-prompt.builder';
import { PresentationTemplate } from '../../libs/dto/telegram/presentation.dto';

export enum AIProviderType {
  GEMINI = 'gemini',
  OPENAI = 'openai',
}

export interface GeneratePresentationOptions {
  topic: string;
  slideCount: number;
  template: PresentationTemplate;
  additionalContext?: string;
}

@Injectable()
export class PromptService {
  private readonly logger = new Logger(PromptService.name);
  private provider: IAIProvider;

  constructor(
    private configService: ConfigService,
    private geminiProvider: GeminiProvider,
    private presentationPromptBuilder: PresentationPromptBuilder,
  ) {
    const providerType = this.configService.get<string>('AI_PROVIDER', AIProviderType.GEMINI);
    this.initializeProvider(providerType as AIProviderType);
  }

  private initializeProvider(type: AIProviderType) {
    switch (type) {
      case AIProviderType.GEMINI:
        this.provider = this.geminiProvider;
        break;
      // case AIProviderType.OPENAI:
      //   this.provider = this.openaiProvider;
      //   break;
      default:
        this.provider = this.geminiProvider;
    }
    
    this.logger.log(`AI Provider initialized: ${this.provider.getName()}`);
  }

  async generatePresentation(options: GeneratePresentationOptions): Promise<string> {
    this.logger.log(`Generating presentation for topic: ${options.topic}`);
    
    try {
      // Build prompt
      const prompt = this.presentationPromptBuilder.build(options);
      
      // Generate with AI
      const content = await this.provider.generateContent(prompt);
      
      return content;
    } catch (error) {
      this.logger.error('Error generating presentation', error);
      throw error;
    }
  }

  async enrichWithResearch(topic: string): Promise<string> {
    this.logger.log(`Generating research for topic: ${topic}`);
    const prompt = this.presentationPromptBuilder.buildResearchPrompt(topic);
    return await this.provider.generateContent(prompt);
  }

  getProviderName(): string {
    return this.provider.getName();
  }
}
