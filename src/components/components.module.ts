import { Module } from '@nestjs/common';
import { TelegramModule } from './telegram/telegram.module';
import { PresentationModule } from './presentation/presentation.module';
import { ImageModule } from './image/image.module';

@Module({
  imports: [TelegramModule, PresentationModule, ImageModule],
})
export class ComponentsModule {}
