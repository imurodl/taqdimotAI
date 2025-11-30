import { IsString, IsNotEmpty, IsOptional, IsEnum, IsNumber, Min, Max } from 'class-validator';

export enum PresentationTemplate {
  BUSINESS = 'business',
  EDUCATION = 'education',
  PITCH = 'pitch',
}

export class CreatePresentationDto {
  @IsString()
  @IsNotEmpty()
  topic: string;

  @IsEnum(PresentationTemplate)
  @IsOptional()
  template?: PresentationTemplate = PresentationTemplate.BUSINESS;

  @IsNumber()
  @Min(3)
  @Max(20)
  @IsOptional()
  slideCount?: number = 8;

  @IsString()
  @IsOptional()
  additionalContext?: string;
}
