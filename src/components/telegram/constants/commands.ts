export const BOT_COMMANDS = {
  START: 'start',
  GENERATE: 'generate',
  HELP: 'help',
} as const;

export const BOT_MESSAGES = {
  WELCOME: `Assalomu aleykum! 👋

Men Uzbek Presentation Bot - prezentatsiya yaratuvchi botman.

Sizga quyidagilar bilan yordam bera olaman:
• Mavzu bo'yicha taqdimot yaratish
• Rasmlar va ma'lumotlar qo'shish
• PPTX formatida yuklab olish

Boshlash uchun /generate buyrug'ini yuboring yoki mavzuni to'g'ridan-to'g'ri yozing.`,

  HELP: `📖 Qanday foydalanish:

/generate - Yangi taqdimot yaratish
/help - Yordam

Mavzuni yozing va men sizga professional taqdimot tayyorlayman!`,

  GENERATING: 'Taqdimot tayyorlanmoqda... ⏳',
  ERROR: 'Xatolik yuz berdi. Iltimos, qaytadan urinib ko\'ring.',
  INVALID_TOPIC: 'Iltimos, mavzuni kiriting.',
};
