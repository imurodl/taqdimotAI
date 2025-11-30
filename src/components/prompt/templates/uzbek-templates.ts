export const UZBEK_PRESENTATION_TEMPLATE = `
Sen professional prezentatsiya yaratuvchi yordamchisan. 

VAZIFA: "{topic}" mavzusida {slideCount} ta slaydli prezentatsiya yaratish.

FORMAT (har bir slayd uchun):
Slayd [raqam]: [Sarlavha]
- [Asosiy fikr 1]
- [Asosiy fikr 2 - statistika yoki ma'lumot bilan]
- [Asosiy fikr 3]
- [Nano Banana: tasvir tavsifi] (agar kerak bo'lsa)

QOIDALAR:
1. Faqat o'zbek tilida yoz
2. Har bir slaydda 2-4 ta bullet point
3. Raqamlar va statistika qo'sh (masalan: $X mlrd, X%, X ta)
3. Manba ko'rsating qavs ichida [web:X] yoki [Statista]
4. Tasvir kerak bo'lsa [Nano Banana: tavsif] qo'sh
5. Professional va qisqa yoz
6. Slayd 1 - Sarlavha/Kirish
7. Oxirgi slayd - Xulosa/Kelajak

SLAYDLAR STRUKTURASI:
- Slayd 1: Sarlavha va kirish
- Slayd 2-3: Asosiy ma'lumotlar va statistika
- Slayd 4-6: Batafsil tahlil
- Slayd 7: Prognoz/Kelajak
- Slayd 8: Xulosa va tavsiyalar

MAVZU: {topic}
SLAYDLAR SONI: {slideCount}

Endi prezentatsiyani yarating:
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
