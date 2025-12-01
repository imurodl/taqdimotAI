import { Update, Ctx, Start, Help, Command, On } from 'nestjs-telegraf';
import { Context } from 'telegraf';
import { TelegramService } from './telegram.service';
import { BOT_COMMANDS, BOT_MESSAGES } from './constants/commands';

@Update()
export class TelegramUpdate {
  private withImages: boolean = false; // Disabled by default to avoid rate limits

  constructor(private readonly telegramService: TelegramService) {}

  @Start()
  async onStart(@Ctx() ctx: Context) {
    await ctx.reply(BOT_MESSAGES.WELCOME);
  }

  @Help()
  async onHelp(@Ctx() ctx: Context) {
    const helpText = `${BOT_MESSAGES.HELP}

🖼 Rasmlar: ${this.withImages ? 'Yoqilgan ✅' : "O'chirilgan ❌"}

Buyruqlar:
/images_on - Rasmlarni yoqish
/images_off - Rasmlarni o'chirish`;
    await ctx.reply(helpText);
  }

  @Command('images_on')
  async onImagesOn(@Ctx() ctx: Context) {
    this.withImages = true;
    await ctx.reply('✅ Rasmlar yoqildi! Prezentatsiyalarda rasmlar bo\'ladi.\n\n⚠️ Bu ko\'proq vaqt oladi va API limitlariga ta\'sir qilishi mumkin.');
  }

  @Command('images_off')
  async onImagesOff(@Ctx() ctx: Context) {
    this.withImages = false;
    await ctx.reply('❌ Rasmlar o\'chirildi. Prezentatsiyalar faqat matn bilan yaratiladi.');
  }

  @Command(BOT_COMMANDS.GENERATE)
  async onGenerate(@Ctx() ctx: Context) {
    await ctx.reply('Mavzuni kiriting:');
  }

  @On('text')
  async onText(@Ctx() ctx: Context) {
    if (ctx.message && 'text' in ctx.message) {
      const topic = ctx.message.text;
      
      if (topic.startsWith('/')) {
        return;
      }

      await ctx.reply(BOT_MESSAGES.GENERATING);
      
      try {
        await this.telegramService.generatePresentation(ctx, topic, this.withImages);
      } catch (error) {
        await ctx.reply(BOT_MESSAGES.ERROR);
      }
    }
  }
}
