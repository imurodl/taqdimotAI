import { Logger } from '@nestjs/common';
import { PresentationData, SlideData } from '../interfaces/slide.interface';

const logger = new Logger('SlideParser');

/**
 * Parse AI response to extract JSON presentation data
 * Handles cases where AI might wrap JSON in markdown code blocks
 */
export function parseAIResponse(response: string): PresentationData {
  let jsonString = response.trim();

  // Remove markdown code blocks if present
  const jsonMatch = jsonString.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (jsonMatch) {
    jsonString = jsonMatch[1].trim();
  }

  // Try to find JSON object in the response
  const jsonObjectMatch = jsonString.match(/\{[\s\S]*\}/);
  if (jsonObjectMatch) {
    jsonString = jsonObjectMatch[0];
  }

  try {
    const parsed = JSON.parse(jsonString);
    return validatePresentationData(parsed);
  } catch (error) {
    logger.error('Failed to parse JSON response', error);
    logger.debug('Raw response:', response);
    
    // Fallback: try to extract slides from text format
    return fallbackTextParser(response);
  }
}

/**
 * Validate and normalize presentation data
 */
function validatePresentationData(data: any): PresentationData {
  if (!data.title) {
    data.title = 'Prezentatsiya';
  }

  if (!Array.isArray(data.slides) || data.slides.length === 0) {
    throw new Error('No slides found in presentation data');
  }

  const validatedSlides: SlideData[] = data.slides.map((slide: any, index: number) => ({
    slideNumber: slide.slideNumber || index + 1,
    title: slide.title || `Slayd ${index + 1}`,
    bullets: Array.isArray(slide.bullets) ? slide.bullets : [],
    speakerNotes: slide.speakerNotes || slide.notes || '',
    imagePrompt: slide.imagePrompt || slide.image || '',
  }));

  return {
    title: data.title,
    subtitle: data.subtitle || '',
    author: data.author || '',
    slides: validatedSlides,
  };
}

/**
 * Fallback parser for text-based slide format
 * Used when AI doesn't return valid JSON
 */
function fallbackTextParser(text: string): PresentationData {
  logger.warn('Using fallback text parser');
  
  const slides: SlideData[] = [];
  
  // Match slide patterns like "Slayd 1:" or "**Slayd 1:**"
  const slideRegex = /\*?\*?\s*Slayd\s*(\d+)\s*[:\-]\s*\*?\*?\s*([^\n]+)/gi;
  const matches = [...text.matchAll(slideRegex)];
  
  if (matches.length === 0) {
    // No slides found, create a single slide with all content
    return {
      title: 'Prezentatsiya',
      slides: [{
        slideNumber: 1,
        title: 'Kontent',
        bullets: text.split('\n').filter(line => line.trim().startsWith('-') || line.trim().startsWith('•'))
          .map(line => line.replace(/^[\s\-•]+/, '').trim())
          .filter(Boolean)
          .slice(0, 6),
      }],
    };
  }

  // Extract title from first slide or use default
  const presentationTitle = matches[0]?.[2]?.trim() || 'Prezentatsiya';

  for (let i = 0; i < matches.length; i++) {
    const match = matches[i];
    const slideNumber = parseInt(match[1], 10);
    const slideTitle = match[2].trim();
    
    // Find content between this slide and next slide
    const startIndex = match.index! + match[0].length;
    const endIndex = i + 1 < matches.length ? matches[i + 1].index! : text.length;
    const slideContent = text.slice(startIndex, endIndex);
    
    // Extract bullet points
    const bullets = slideContent
      .split('\n')
      .filter(line => {
        const trimmed = line.trim();
        return trimmed.startsWith('-') || trimmed.startsWith('•') || trimmed.startsWith('*');
      })
      .map(line => line.replace(/^[\s\-•*]+/, '').trim())
      .filter(Boolean)
      .slice(0, 6); // Max 6 bullets per slide

    slides.push({
      slideNumber,
      title: slideTitle,
      bullets,
    });
  }

  return {
    title: presentationTitle,
    slides,
  };
}
