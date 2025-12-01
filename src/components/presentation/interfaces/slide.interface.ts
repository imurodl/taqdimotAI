export interface SlideData {
  slideNumber: number;
  title: string;
  bullets: string[];
  speakerNotes?: string;
  imagePrompt?: string; // For future Nano Banana integration
}

export interface PresentationData {
  title: string;
  subtitle?: string;
  author?: string;
  slides: SlideData[];
}

export interface SlideStyle {
  titleColor: string;
  titleFontSize: number;
  bulletColor: string;
  bulletFontSize: number;
  backgroundColor: string;
  accentColor: string;
}

export interface TemplateConfig {
  name: string;
  style: SlideStyle;
  titleSlideStyle: {
    titleFontSize: number;
    subtitleFontSize: number;
    backgroundColor: string;
    titleColor: string;
    subtitleColor: string;
  };
}
