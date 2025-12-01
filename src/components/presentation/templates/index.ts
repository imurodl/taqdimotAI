import { TemplateConfig } from '../interfaces/slide.interface';
import { BUSINESS_TEMPLATE } from './business.template';
import { EDUCATION_TEMPLATE } from './education.template';
import { PITCH_TEMPLATE } from './pitch.template';

export const TEMPLATES: Record<string, TemplateConfig> = {
  business: BUSINESS_TEMPLATE,
  education: EDUCATION_TEMPLATE,
  pitch: PITCH_TEMPLATE,
};

export { BUSINESS_TEMPLATE, EDUCATION_TEMPLATE, PITCH_TEMPLATE };
