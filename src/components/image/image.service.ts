import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';

export interface ImageGenerationOptions {
  prompt: string;
  aspectRatio?: '1:1' | '16:9' | '9:16' | '4:3' | '3:4';
}

@Injectable()
export class ImageService {
  private readonly logger = new Logger(ImageService.name);
  private client: GoogleGenAI;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');

    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not configured');
    }

    this.client = new GoogleGenAI({ apiKey });
  }

  /**
   * Generate an image using Imagen 3 (separate quota from Gemini text)
   * @param options Image generation options
   * @returns Buffer containing image data or null
   */
  async generateImage(options: ImageGenerationOptions): Promise<Buffer | null> {
    this.logger.log(`Generating image for prompt: ${options.prompt.substring(0, 50)}...`);

    try {
      // Use Imagen 3 - has separate quota from Gemini text models
      const response = await this.client.models.generateImages({
        model: 'imagen-3.0-generate-002',
        prompt: options.prompt,
        config: {
          numberOfImages: 1,
          aspectRatio: options.aspectRatio || '16:9',
        },
      });

      // Extract image from response
      if (response.generatedImages && response.generatedImages.length > 0) {
        const imageData = response.generatedImages[0].image?.imageBytes;
        if (imageData) {
          this.logger.log('Image generated successfully with Imagen');
          return Buffer.from(imageData, 'base64');
        }
      }

      this.logger.warn('No image found in Imagen response');
      return null;
    } catch (error: any) {
      // Handle rate limiting gracefully
      if (error.status === 429) {
        this.logger.warn('Rate limit exceeded for image generation, skipping image');
        return null;
      }
      // If Imagen fails, try fallback to Gemini
      this.logger.warn('Imagen failed, trying Gemini fallback', error.message);
      return this.generateImageWithGemini(options);
    }
  }

  /**
   * Fallback: Generate image using Gemini (shares quota with text)
   */
  private async generateImageWithGemini(options: ImageGenerationOptions): Promise<Buffer | null> {
    try {
      const response = await this.client.models.generateContent({
        model: 'gemini-2.0-flash-exp',
        contents: [
          {
            role: 'user',
            parts: [{ text: `Generate a professional image: ${options.prompt}` }],
          },
        ],
        config: {
          responseModalities: ['IMAGE', 'TEXT'],
        },
      });

      if (response.candidates && response.candidates[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData?.data && part.inlineData?.mimeType?.startsWith('image/')) {
            this.logger.log('Image generated with Gemini fallback');
            return Buffer.from(part.inlineData.data, 'base64');
          }
        }
      }
      return null;
    } catch (error: any) {
      if (error.status === 429) {
        this.logger.warn('Rate limit on Gemini fallback too');
      }
      return null;
    }
  }

  /**
   * Generate a presentation-style image for a slide
   */
  async generateSlideImage(slideTitle: string, slideContent?: string): Promise<Buffer | null> {
    const prompt = `Professional minimalist illustration for presentation slide about "${slideTitle}". 
    ${slideContent ? `Context: ${slideContent}` : ''}
    Style: Modern, clean, corporate-friendly, subtle colors, no text in image.`;

    return this.generateImage({
      prompt,
      aspectRatio: '16:9',
    });
  }
}
