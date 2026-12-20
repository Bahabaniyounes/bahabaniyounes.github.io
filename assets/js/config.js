/* =========================================================
   إعدادات الخدمات الخارجية — املأ القيمة فتعمل الميزة تلقائيًا
   (القيم الفارغة = الميزة تعمل بالبديل الآمن الحالي)
   ========================================================= */
window.BB_CONFIG = {
  /* رابط صفحة الحجز في Calendly أو Cal.com
     مثال: 'https://calendly.com/your-name/30min'
     فارغ = زر «احجز موعد استشارة» يفتح واتساب برسالة حجز جاهزة */
  booking: 'https://calendly.com/bahaaldeeneyad/30min',

  /* النشرة البريدية (Buttondown أو MailerLite)
     Buttondown: 'https://buttondown.com/api/emails/embed-subscribe/USERNAME'
     فارغ = زر الاشتراك يفتح رسالة بريد إلكتروني كما هو الآن */
  newsletter: '',

  /* إحصاءات الزوار عبر GoatCounter (مجاني، بلا ملفات تعريف ارتباط)
     مثال: 'https://your-site.goatcounter.com/count'
     فارغ = لا توجد إحصاءات */
  analytics: 'https://bahabaniyounes.goatcounter.com/count',

  /* نسخة من كل طلب إلى Google Sheet مع إشعار ورد تلقائي (Google Apps Script)
     مثال: 'https://script.google.com/macros/s/XXXX/exec'
     طريقة الإعداد في .github/leads/README.md
     فارغ = الطلبات تصل عبر Formspree فقط كما هو الآن */
  leads: ''
};
