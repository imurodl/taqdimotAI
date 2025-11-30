import { Module } from '@nestjs/common';
import { PromptService } from './prompt.service';
import { GeminiProvider } from './providers/gemini.provider';
import { PresentationPromptBuilder } from './builders/presentation-prompt.builder';

@Module({
  providers: [PromptService, GeminiProvider, PresentationPromptBuilder],
  exports: [PromptService],
})
export class PromptModule {}
