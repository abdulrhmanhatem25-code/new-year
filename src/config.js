/**
 * إعدادات الموقع الشخصية — تقرأ القيم من ملف `.env` مع قيم افتراضية جاهزة.
 *
 * ملاحظة بخصوص الأغنية:
 * ضع ملف الأغنية داخل المجلد `public` باسم `song.m4a` (أو `song.mp3` وعدّل `VITE_SONG_SRC` في `.env`)
 */
const env = import.meta.env

export const SITE_CONFIG = {
  // اسمها الذي سيظهر في رسالة التهنئة
  partnerName: env.VITE_PARTNER_NAME || 'حبيبتي',

  // رمز الدخول (8 أرقام: يوم شهر سنة DDMMYYYY)
  pin: env.VITE_PIN || '01102026',
  lockTitle: 'اكتب الرمز',
  lockSubtitle: 'اليوم اللي بدينا فيه',
  lockWrongHint: 'تلميح: تاريخ بدايتنا (يوم شهر سنة)',

  // قسم الترحيب ببداية السنة
  heroDate: env.VITE_HERO_DATE || '01 Jan 2027',
  heroGreetingPrefix: env.VITE_HERO_GREETING_PREFIX || 'كل عام وأنتِ بخير يا',

  // تاريخ بداية العلاقة (صيغة ISO لتشغيل العداد بدقة لحظية)
  startDateISO: env.VITE_START_DATE_ISO || '2026-10-01T00:00:00',
  startDateDisplay: env.VITE_START_DATE_DISPLAY || '01-10-2026',
  counterTitle: env.VITE_COUNTER_TITLE || 'بدايتنا',
  counterSubtitlePrefix: env.VITE_COUNTER_SUBTITLE_PREFIX || 'سوا من',

  // تاريخ أول اعتراف
  engagementDateISO: env.VITE_ENGAGEMENT_DATE_ISO || '2026-07-16T00:00:00',
  engagementDateDisplay: env.VITE_ENGAGEMENT_DATE_DISPLAY || '16-07-2026',
  engagementTitle: env.VITE_ENGAGEMENT_TITLE || 'اول اعتراف',
  engagementSubtitlePrefix: env.VITE_ENGAGEMENT_SUBTITLE_PREFIX || 'سوا من',

  // عداد "بحبك منذ"
  loveSinceDateISO: env.VITE_LOVE_SINCE_DATE_ISO || '2016-06-01T00:00:00',
  loveSinceDateDisplay: env.VITE_LOVE_SINCE_DATE_DISPLAY || '01-06-2016',
  loveSinceTitle: env.VITE_LOVE_SINCE_TITLE || 'بحبك منذ',
  loveSinceSubtitlePrefix: env.VITE_LOVE_SINCE_SUBTITLE_PREFIX || 'من يوم',

  // رسالة الحب
  letterTitle: 'رسالتي لكِ',
  letterParagraphs: [
    'حبيبتي الغالية، كل سنة وأنتي طيبة وبخير وسعادة دائماً أتمنى لكِ سنة سعيدة مليانة فرحة ونجاح وراحة بال وما يمر عليكي أي يوم صعب .',
    'كانت أحلى سنة من سنين عمري علشان أنتِ فيها معايا، كل لحظة جنبِك بتهون الدنيا وتخلي للأيام ليها معنى مختلف وجميل.',
    'أتمنى من كل قلبي إن السنين الجاية كلها تجمعنا مع بعض ونحتفل بكل يوم يمر وإحنا مبسوطين ومتطمنين بوجود بعض.',
    'مش عارف أبدأ كلامي منين ولا أوصف إحساسي إزاي بس وجودك جنبي مخليني مبسوط جداً وإن لقلبي مكان واحد بس وهو عندك.',
    'مع بداية كل سنة ونهايتها وكل السنين اللي جاية هتفضلي دايماً أجمل وأغلى حد في حياتي.',
    'وبالنسبة ليا أصلاً بتكون كل أيامي وسنيني سعيدة طول ما أنتِ معايا يعيوني .',
  ],
  letterSignature: 'بحبك دايماً وأبداً ✨',

  // قسم كوكبة النجوم التفاعلية (شكل قلب)
  constellationTitle: 'تدرين؟',
  constellationSubtitle: 'المسي النجمة اللي تلمع',
  constellationCompletedSubtitle: 'المسي أي نجمة وهترجعلك كلمتها',
  starMessages: [
    'تدرين إني بحبك قد الدنيا؟',
    'وتدرين لو الزمن يرجع هختارك تاني وتالت؟',
    'أول يوم اتكلمنا فيه ماكنتش أعرف إنك هتكوني كل حياتي',
    'بحب إنك أكتر إنسانة بتفهمني وبتعرف كل تفاصيلي',
    'ضحكتك هي أحلى حاجة ممكن تبدأ بيها أي يوم',
    'صحيح ساعات بنزعل وبنتخانق كتير',
    ' بس طول ما إحنا سوا بنرجع أقوى',
    'وجودك جنبي بيخليني أحس إن الدنيا كلها بخير',
    'أنتِ نجمتي اللي بتنور أي مكان بتدخله',
    'هفضل أحبك النهارده وبكرة وكل السنين اللي جاية',
  ],

  // قسم الأغنية والقمر الدوار
  songTitleSection: env.VITE_SONG_SECTION_TITLE || 'أغنية لكِ',
  song: {
    title: env.VITE_SONG_TITLE || 'قد السما وقد النجوم',
    caption: env.VITE_SONG_CAPTION || 'شغّليها والقمر يدور لكِ',
    src: env.VITE_SONG_SRC || '/song.m4a',
    ambientSrc: env.VITE_AMBIENT_SRC || undefined,
    fallbackDuration: Number(env.VITE_SONG_FALLBACK_DURATION) || 26,
  },
}
