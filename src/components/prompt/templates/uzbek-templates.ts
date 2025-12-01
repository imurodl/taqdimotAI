export const UZBEK_PRESENTATION_TEMPLATE = `
Sen professional prezentatsiya yaratuvchi yordamchisan. 

VAZIFA: "{topic}" mavzusida {slideCount} ta slaydli prezentatsiya yaratish.

MUHIM: Javobni FAQAT JSON formatida qaytar, boshqa hech qanday matn yo'q!

JSON FORMAT:
{
  "title": "Prezentatsiya sarlavhasi",
  "subtitle": "Qisqa tavsif",
  "slides": [
    {
      "slideNumber": 1,
      "title": "Slayd sarlavhasi",
      "bullets": [
        "Birinchi fikr",
        "Ikkinchi fikr (statistika bilan)",
        "Uchinchi fikr"
      ],
      "speakerNotes": "Qo'shimcha izoh spiker uchun"
    }
  ]
}

QOIDALAR:
1. Faqat o'zbek tilida yoz
2. Har bir slaydda 3-5 ta bullet point
3. Raqamlar va statistika qo'sh (masalan: $X mlrd, X%, X ta)
4. Professional va qisqa yoz
5. Slayd 1 - Kirish
6. Oxirgi slayd - Xulosa

SLAYDLAR STRUKTURASI:
- Slayd 1: Kirish - mavzu haqida umumiy ma'lumot
- Slayd 2-3: Asosiy ma'lumotlar va statistika
- Slayd 4-6: Batafsil tahlil
- Slayd 7: Kelajak/Imkoniyatlar
- Slayd 8: Xulosa va tavsiyalar

MAVZU: {topic}
SLAYDLAR SONI: {slideCount}

Faqat JSON qaytar, boshqa matn yo'q:
`;

export const BUSINESS_TEMPLATE_SUFFIX = `
QOSHIMCHA (Biznes uchun):
- Bozor hajmi va o'sish
- Raqobatchilar
- Imkoniyatlar va xavflar
- Moliyaviy prognozlar
`;

export const EDUCATION_TEMPLATE_SUFFIX = `
QOSHIMCHA (Ta'lim uchun):
- Nazariy asoslar
- Amaliy misollar
- O'rganish natijalari
- Qo'shimcha manbalar
`;

export const PITCH_TEMPLATE_SUFFIX = `
QOSHIMCHA (Pitch uchun):
- Muammo va yechim
- Bozor imkoniyati
- Biznes model
- Jamoa va investitsiya
`;
