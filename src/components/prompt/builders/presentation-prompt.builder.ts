import { Injectable } from '@nestjs/common';
import { PresentationTemplate } from '../../../libs/dto/telegram/presentation.dto';
import {
  UZBEK_PRESENTATION_TEMPLATE,
  BUSINESS_TEMPLATE_SUFFIX,
  EDUCATION_TEMPLATE_SUFFIX,
  PITCH_TEMPLATE_SUFFIX,
} from '../templates/uzbek-templates';

export interface PresentationPromptOptions {
  topic: string;
  slideCount: number;
  template: PresentationTemplate;
  additionalContext?: string;
}

@Injectable()
export class PresentationPromptBuilder {
  build(options: PresentationPromptOptions): string {
    const { topic, slideCount, template, additionalContext } = options;

    let prompt = UZBEK_PRESENTATION_TEMPLATE
      .replaceAll('{topic}', topic)
      .replaceAll('{slideCount}', slideCount.toString());

    // Add template-specific suffix
    switch (template) {
      case PresentationTemplate.BUSINESS:
        prompt += BUSINESS_TEMPLATE_SUFFIX;
        break;
      case PresentationTemplate.EDUCATION:
        prompt += EDUCATION_TEMPLATE_SUFFIX;
        break;
      case PresentationTemplate.PITCH:
        prompt += PITCH_TEMPLATE_SUFFIX;
        break;
    }

    // Add additional context if provided
    if (additionalContext) {
      prompt += `\n\nQO'SHIMCHA KONTEKST:\n${additionalContext}`;
    }

    return prompt;
  }

  buildResearchPrompt(topic: string): string {
    return `
Mavzu: "${topic}"

Quyidagi ma'lumotlarni top:
1. Eng so'nggi statistika va raqamlar
2. O'zbekiston kontekstida ma'lumotlar
3. Ishonchli manbalar (Statista, rasmiy hisobotlar)
4. 2024-2025 yillar ma'lumotlari

Javobni JSON formatida qaytaring:
{
  "statistics": [{"value": "...", "source": "..."}],
  "facts": ["..."],
  "sources": ["..."]
}
`;
  }
}
