import { Injectable, Logger } from '@nestjs/common';
import { Context } from 'telegraf';
import { PresentationTemplate } from '../../libs/dto/telegram/presentation.dto';
import { PromptService } from '../prompt/prompt.service';

@Injectable()
export class TelegramService {
  private readonly logger = new Logger(TelegramService.name);

  constructor(private readonly promptService: PromptService) {}

  private splitSlides(text: string): string[] {
    // Find indexes of slide headings like "Slayd" (case-insensitive)
    const regex = /(^|\n)\*?\*?\s*Slayd\s*\d+\s*[:\-]/gi;
    const indices: number[] = [];
    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      indices.push(match.index + (match[1] ? match[1].length : 0));
    }

    if (indices.length === 0) {
      // fallback: split by double newlines into paragraphs
      return text
        .split(/\n\n+/)
        .map((s) => s.trim())
        .filter(Boolean);
    }

    const slides: string[] = [];
    for (let i = 0; i < indices.length; i++) {
      const start = indices[i];
      const end = i + 1 < indices.length ? indices[i + 1] : text.length;
      slides.push(text.slice(start, end).trim());
    }

    return slides.length ? slides : [text];
  }

  private async sendInChunks(ctx: Context, text: string, maxLen = 4000) {
    if (text.length <= maxLen) {
      await ctx.reply(text);
      return;
    }

    let start = 0;
    while (start < text.length) {
      const chunk = text.slice(start, start + maxLen);
      await ctx.reply(chunk);
      start += maxLen;
    }
  }

  private groupSlides(slides: string[], perPage = 4): string[] {
    const pages: string[] = [];
    for (let i = 0; i < slides.length; i += perPage) {
      const group = slides.slice(i, i + perPage).join('\n\n---\n\n');
      pages.push(group);
    }
    return pages;
  }

  async generatePresentation(ctx: Context, topic: string) {
    this.logger.log(`Generating presentation for topic: ${topic}`);

    const options = {
      topic,
      template: PresentationTemplate.BUSINESS,
      slideCount: 8,
    };

    try {
      // Generate presentation with AI (full text)
      const presentation =
        await this.promptService.generatePresentation(options);

      // Split into slides
      const slides = this.splitSlides(presentation);

      // Group slides into pages of N slides (default 4)
      const pages = this.groupSlides(slides, 4);

      // Send each page (falls back to chunking if page too long)
      for (const page of pages) {
        await this.sendInChunks(ctx, page);
      }

      // Also send full presentation as a .txt attachment
      const buffer = Buffer.from(presentation, 'utf-8');
      const caption = `To'liq prezentatsiya (yaratilgan: ${new Date().toISOString()})`;

      // replyWithDocument may accept an input in different shapes; use telegram API directly if needed
      try {
        await ctx.replyWithDocument(
          { source: buffer, filename: 'presentation.txt' },
          { caption },
        );
      } catch (err) {
        // fallback: use telegram.sendDocument
        if (ctx.chat) {
          await ctx.telegram.sendDocument(
            ctx.chat.id,
            { source: buffer, filename: 'presentation.txt' },
            { caption },
          );
        } else {
          this.logger.error('ctx.chat is undefined. Cannot send document.');
        }
      }

      return options;
    } catch (error) {
      this.logger.error('Error generating presentation', error);
      await ctx.reply("Xatolik yuz berdi. Iltimos, qaytadan urinib ko'ring.");
    }
  }

  async handleError(ctx: Context, error: Error) {
    this.logger.error(
      `Error processing request: ${error.message}`,
      error.stack,
    );
    await ctx.reply("Xatolik yuz berdi. Iltimos, qaytadan urinib ko'ring.");
  }
}
