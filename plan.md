# Uzbek Presentation Bot Project Plan

## Overview

**Goal**: Telegram bot generating Uzbek-language presentations via multi-API (Gemini + Perplexity + Nano Banana Pro).  
**MVP Timeline**: 3 weeks. **Target Revenue**: 100 paid users Month 1.  
**Tech Stack**: NestJS, Telegraf.js, Gemini API, Perplexity API, Puppeteer (PPTX export).

## Phase 1: Core MVP (Week 1)

```
Tasks:
- [ ] Telegram bot skeleton (Telegraf + NestJS)
- [ ] Gemini Uzbek text→slides API integration
- [ ] Perplexity research enrichment (Uzbek sources)
- [ ] 3 basic templates (business, education, pitch)
- [ ] PPTX export (officegen/Puppeteer)
- [ ] Rate limiting + error handling

Deliverable: /start → "O'zbekiston IT bozori" → 8-slide deck
```

## Phase 2: Rich Inputs (Week 2)

```
Tasks:
- [ ] Image upload → Nano Banana Pro integration
- [ ] CSV/Excel table parsing → auto-charts
- [ ] 10 Uzbek templates (wedding, university, startup)
- [ ] Multi-language export (Uzbek→Russian/English)
- [ ] Basic "fix slide X" command

Deliverable: Upload CSV + text → data-rich presentation
```

## Phase 3: Launch & Monetize (Week 3)

```
Tasks:
- [ ] Payme/UzCard payments (₽5k/10 slides)
- [ ] Free tier (3 slides, watermark)
- [ ] Usage analytics + API fallbacks
- [ ] Launch: 5 Uzbek Telegram channels (100k+ members)
- [ ] User feedback loop

Deliverable: Live bot with 50 beta users
```

## Tech Architecture

```
User → Telegram Bot (Telegraf)
     ↓
Orchestrator (NestJS)
├── Gemini: Structure + Uzbek text
├── Perplexity: Research/data
├── Nano Banana: Images
└── Puppeteer: PPTX rendering
     ↓
Export: PPTX/PDF + Telegram file
```

## Revenue Model

| Tier     | Price        | Features                         |
| -------- | ------------ | -------------------------------- |
| Free     | 0            | 3 slides, watermark              |
| Pro      | ₽5,000 (~$4) | 20 slides, no watermark, exports |
| Business | ₽20,000/mo   | Unlimited + custom templates     |

## Success Metrics

- **Week 3**: 100 users, 20 paid
- **Month 1**: 500 users, ₽2.5M revenue
- **Month 3**: 5k users, custom Uzbek model training

## Risks & Mitigations

| Risk               | Mitigation                             |
| ------------------ | -------------------------------------- |
| API ToS            | Start free tiers, negotiate commercial |
| Costs >50% revenue | Cache templates, charge per slide      |
| Uzbek quality      | Manual review first 100 decks          |
| Competition        | Launch fast + Uzbek templates moat     |

## Launch Checklist

- [ ] Test 10 real Uzbek topics
- [ ] Payme integration live
- [ ] 5 Telegram channels ready
- [ ] Landing page (uzbekpresentation.uz)
- [ ] Beta users recruited

**Start coding Phase 1 today. Ping for API prompt templates.**[1][2][3]

[1](https://jedymedia.uz/en/2025/01/10/why-business-in-uzbekistan-needs-a-telegram-bot-possibilities-and-cases/)
[2](https://pivot.uz/google-gemini-now-available-in-uzbek/)
[3](https://www.statista.com/outlook/tmo/it-services/uzbekistan)
