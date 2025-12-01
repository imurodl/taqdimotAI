import { Injectable, Logger } from '@nestjs/common';
import pptxgen from 'pptxgenjs';
import { PresentationData, SlideData, TemplateConfig } from './interfaces/slide.interface';
import { TEMPLATES, BUSINESS_TEMPLATE } from './templates';

export interface SlideImage {
  slideNumber: number;
  imageBuffer: Buffer;
}

@Injectable()
export class PresentationService {
  private readonly logger = new Logger(PresentationService.name);

  /**
   * Create a PPTX presentation from structured data
   * @param data Presentation data with slides
   * @param templateName Template to use (business, education, pitch)
   * @param images Optional array of images for slides
   * @returns Buffer containing the PPTX file
   */
  async createPresentation(
    data: PresentationData,
    templateName: string = 'business',
    images?: SlideImage[],
  ): Promise<Buffer> {
    this.logger.log(`Creating presentation: ${data.title} with ${data.slides.length} slides`);

    const template = TEMPLATES[templateName] || BUSINESS_TEMPLATE;
    const pptx = new pptxgen();

    // Set presentation properties
    pptx.author = data.author || 'TaqdimotAI';
    pptx.title = data.title;
    pptx.subject = data.subtitle || '';
    pptx.company = 'TaqdimotAI';

    // Set default slide size (16:9 widescreen)
    pptx.defineLayout({ name: 'CUSTOM', width: 13.33, height: 7.5 });
    pptx.layout = 'CUSTOM';

    // Create image map for quick lookup
    const imageMap = new Map<number, Buffer>();
    if (images) {
      for (const img of images) {
        imageMap.set(img.slideNumber, img.imageBuffer);
      }
    }

    // Create title slide
    this.createTitleSlide(pptx, data, template, imageMap.get(0));

    // Create content slides
    let slideIndex = 1;
    for (const slide of data.slides) {
      // Skip if this is essentially a title slide (slide 1 with "Kirish" or similar)
      if (slide.slideNumber === 1 && this.isTitleSlide(slide.title)) {
        continue;
      }
      const slideImage = imageMap.get(slideIndex) || imageMap.get(slide.slideNumber);
      this.createContentSlide(pptx, slide, template, slideImage);
      slideIndex++;
    }

    // Generate buffer
    const buffer = await pptx.write({ outputType: 'nodebuffer' }) as Buffer;
    this.logger.log(`Presentation created: ${buffer.length} bytes`);

    return buffer;
  }

  private isTitleSlide(title: string): boolean {
    const titleKeywords = ['kirish', 'sarlavha', 'title', 'introduction'];
    return titleKeywords.some(keyword => 
      title.toLowerCase().includes(keyword)
    );
  }

  private createTitleSlide(
    pptx: pptxgen,
    data: PresentationData,
    template: TemplateConfig,
    image?: Buffer,
  ): void {
    const slide = pptx.addSlide();
    const { titleSlideStyle } = template;

    // Set background
    slide.background = { color: titleSlideStyle.backgroundColor };

    // Add background image if provided
    if (image) {
      slide.addImage({
        data: `data:image/png;base64,${image.toString('base64')}`,
        x: 0,
        y: 0,
        w: 13.33,
        h: 7.5,
        sizing: { type: 'cover', w: 13.33, h: 7.5 },
      });
      // Add overlay for text readability
      slide.addShape('rect', {
        x: 0,
        y: 0,
        w: 13.33,
        h: 7.5,
        fill: { color: titleSlideStyle.backgroundColor, transparency: 50 },
      });
    }

    // Add title
    slide.addText(data.title, {
      x: 0.5,
      y: 2.5,
      w: 12.33,
      h: 1.5,
      fontSize: titleSlideStyle.titleFontSize,
      color: titleSlideStyle.titleColor,
      bold: true,
      align: 'center',
      fontFace: 'Arial',
    });

    // Add subtitle if exists
    if (data.subtitle) {
      slide.addText(data.subtitle, {
        x: 0.5,
        y: 4.2,
        w: 12.33,
        h: 0.8,
        fontSize: titleSlideStyle.subtitleFontSize,
        color: titleSlideStyle.subtitleColor,
        align: 'center',
        fontFace: 'Arial',
      });
    }

    // Add date/author footer
    const footerText = data.author 
      ? `${data.author} | ${new Date().toLocaleDateString('uz-UZ')}`
      : new Date().toLocaleDateString('uz-UZ');
    
    slide.addText(footerText, {
      x: 0.5,
      y: 6.5,
      w: 12.33,
      h: 0.5,
      fontSize: 14,
      color: titleSlideStyle.subtitleColor,
      align: 'center',
      fontFace: 'Arial',
    });
  }

  private createContentSlide(
    pptx: pptxgen,
    slideData: { title: string; bullets: string[]; speakerNotes?: string },
    template: TemplateConfig,
    image?: Buffer,
  ): void {
    const slide = pptx.addSlide();
    const { style } = template;

    // Set background
    slide.background = { color: style.backgroundColor };

    // Add accent bar at top
    slide.addShape('rect', {
      x: 0,
      y: 0,
      w: 13.33,
      h: 0.15,
      fill: { color: style.accentColor },
    });

    // Determine layout based on whether we have an image
    const contentWidth = image ? 7.5 : 12.33;
    const contentX = 0.5;

    // Add title
    slide.addText(slideData.title, {
      x: contentX,
      y: 0.5,
      w: contentWidth,
      h: 1,
      fontSize: style.titleFontSize,
      color: style.titleColor,
      bold: true,
      fontFace: 'Arial',
    });

    // Add bullet points
    if (slideData.bullets && slideData.bullets.length > 0) {
      const bulletRows = slideData.bullets.map(bullet => ({
        text: bullet,
        options: {
          fontSize: style.bulletFontSize,
          color: style.bulletColor,
          bullet: { type: 'bullet' as const, color: style.accentColor },
          fontFace: 'Arial',
        },
      }));

      slide.addText(bulletRows, {
        x: contentX,
        y: 1.7,
        w: contentWidth,
        h: 5,
        valign: 'top',
        paraSpaceAfter: 12,
      });
    }

    // Add image on the right side if provided
    if (image) {
      slide.addImage({
        data: `data:image/png;base64,${image.toString('base64')}`,
        x: 8.3,
        y: 0.5,
        w: 4.5,
        h: 6.5,
        sizing: { type: 'contain', w: 4.5, h: 6.5 },
      });
    }

    // Add speaker notes if available
    if (slideData.speakerNotes) {
      slide.addNotes(slideData.speakerNotes);
    }

    // Add footer with branding
    slide.addText('TaqdimotAI bilan yaratilgan', {
      x: 0.5,
      y: 7,
      w: 5,
      h: 0.3,
      fontSize: 10,
      color: 'a0aec0',
      fontFace: 'Arial',
    });
  }

  /**
   * Get available template names
   */
  getTemplateNames(): string[] {
    return Object.keys(TEMPLATES);
  }
}
