import { Injectable, Logger } from '@nestjs/common';
import { Context } from 'telegraf';
import { PresentationTemplate } from '../../libs/dto/telegram/presentation.dto';
import { PromptService } from '../prompt/prompt.service';
import { PresentationService, SlideImage } from '../presentation/presentation.service';
import { parseAIResponse } from '../presentation/utils/slide-parser.util';
import { ImageService } from '../image/image.service';
import { PresentationData } from '../presentation/interfaces/slide.interface';

@Injectable()
export class TelegramService {
  private readonly logger = new Logger(TelegramService.name);

  constructor(
    private readonly promptService: PromptService,
    private readonly presentationService: PresentationService,
    private readonly imageService: ImageService,
  ) {}

  async generatePresentation(ctx: Context, topic: string, withImages: boolean = true) {
    this.logger.log(`Generating presentation for topic: ${topic}`);

    const options = {
      topic,
      template: PresentationTemplate.BUSINESS,
      slideCount: 8,
    };

    try {
      // Notify user that generation is starting
      await ctx.reply('⏳ Prezentatsiya yaratilmoqda... Iltimos, kuting.');

      // Generate presentation content with AI (JSON format)
      const aiResponse = await this.promptService.generatePresentation(options);
      this.logger.debug('AI Response received', aiResponse.substring(0, 200));

      // Parse AI response to structured data
      const presentationData = parseAIResponse(aiResponse);
      this.logger.log(`Parsed ${presentationData.slides.length} slides`);

      // Update title from AI if not set
      if (!presentationData.title || presentationData.title === 'Prezentatsiya') {
        presentationData.title = topic;
      }

      // Generate images for slides if enabled
      let images: SlideImage[] = [];
      if (withImages) {
        await ctx.reply('🎨 Rasmlar yaratilmoqda...');
        images = await this.generateSlideImages(presentationData);
        this.logger.log(`Generated ${images.length} images`);
      }

      // Create PPTX file
      const pptxBuffer = await this.presentationService.createPresentation(
        presentationData,
        options.template,
        images,
      );

      // Send PPTX file to user
      const filename = this.sanitizeFilename(topic) + '.pptx';
      
      const imageText = images.length > 0 ? `\n🎨 ${images.length} ta rasm` : '';
      await ctx.replyWithDocument(
        { source: pptxBuffer, filename },
        { caption: `✅ "${topic}" mavzusidagi prezentatsiya tayyor!\n\n📊 ${presentationData.slides.length} ta slayd${imageText}` },
      );

      // Also send a text summary
      await this.sendSlidesSummary(ctx, presentationData);

      return options;
    } catch (error) {
      this.logger.error('Error generating presentation', error);
      await ctx.reply(
        "❌ Xatolik yuz berdi. Iltimos, qaytadan urinib ko'ring.\n\nMuammo davom etsa, mavzuni qisqaroq yozing.",
      );
    }
  }

  /**
   * Generate images for key slides (not all slides to save API calls)
   */
  private async generateSlideImages(data: PresentationData): Promise<SlideImage[]> {
    const images: SlideImage[] = [];
    
    // Generate images for selected slides (title + every 2nd content slide)
    const slidesToGenerate = [0]; // Title slide
    for (let i = 1; i < data.slides.length; i += 2) {
      slidesToGenerate.push(i);
    }

    // Limit to max 3 images to control costs and rate limits
    const maxImages = 3;
    const selectedSlides = slidesToGenerate.slice(0, maxImages);

    for (const slideIndex of selectedSlides) {
      try {
        let prompt: string;
        let slideNumber: number;

        if (slideIndex === 0) {
          // Title slide image
          prompt = `Professional presentation cover image for topic: "${data.title}". 
            Style: Modern, minimalist, corporate-friendly, abstract geometric shapes or subtle icons.
            Colors: Professional blue and white tones. No text in the image.`;
          slideNumber = 0;
        } else {
          const slide = data.slides[slideIndex - 1];
          if (!slide) continue;
          
          prompt = `Professional illustration for presentation slide: "${slide.title}". 
            Context: ${slide.bullets?.slice(0, 2).join(', ') || ''}
            Style: Clean, modern, flat design, suitable for business presentation.
            No text in the image, just visual representation.`;
          slideNumber = slideIndex;
        }

        this.logger.log(`Generating image for slide ${slideNumber}`);
        const imageBuffer = await this.imageService.generateImage({ prompt, aspectRatio: '16:9' });
        
        if (imageBuffer) {
          images.push({ slideNumber, imageBuffer });
        }

        // Add delay between requests to avoid rate limiting (5 seconds)
        if (slideIndex !== selectedSlides[selectedSlides.length - 1]) {
          await this.delay(5000);
        }
      } catch (error) {
        this.logger.warn(`Failed to generate image for slide ${slideIndex}`, error);
        // Continue with other slides even if one fails
      }
    }

    return images;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private sanitizeFilename(name: string): string {
    return name
      .replace(/[^a-zA-Z0-9\u0400-\u04FF\s-]/g, '') // Keep letters, numbers, cyrillic, spaces, hyphens
      .replace(/\s+/g, '_')
      .substring(0, 50);
  }

  private async sendSlidesSummary(ctx: Context, data: { title: string; slides: Array<{ title: string; bullets: string[] }> }) {
    const summary = data.slides
      .map((slide, i) => `📌 Slayd ${i + 1}: ${slide.title}`)
      .join('\n');

    await ctx.reply(`📋 Slaydlar ro'yxati:\n\n${summary}`);
  }

  async handleError(ctx: Context, error: Error) {
    this.logger.error(
      `Error processing request: ${error.message}`,
      error.stack,
    );
    await ctx.reply("Xatolik yuz berdi. Iltimos, qaytadan urinib ko'ring.");
  }
}
