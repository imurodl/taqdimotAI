import { Update, Ctx, Start, Help, Command, On } from 'nestjs-telegraf';
import { Context } from 'telegraf';
import { TelegramService } from './telegram.service';
import { BOT_COMMANDS, BOT_MESSAGES } from './constants/commands';

@Update()
export class TelegramUpdate {
  constructor(private readonly telegramService: TelegramService) {}

  @Start()
  async onStart(@Ctx() ctx: Context) {
    await ctx.reply(BOT_MESSAGES.WELCOME);
  }

  @Help()
  async onHelp(@Ctx() ctx: Context) {
    await ctx.reply(BOT_MESSAGES.HELP);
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
        await this.telegramService.generatePresentation(ctx, topic);
      } catch (error) {
        await ctx.reply(BOT_MESSAGES.ERROR);
      }
    }
  }
}
