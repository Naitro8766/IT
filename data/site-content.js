/**
 * ملف البيانات المركزي لإدارة محتوى الموقع
 * يمكن لفريق العمل تعديل النصوص، الروابط، الأيام، والجلسات من هنا مباشرة.
 */
const SITE_CONTENT = {
  meta: {
    lang: "ar",
    dir: "rtl",
    title: "أسبوع التقنية IEEE | Tech Week",
    description: "منصة أسبوع التقنية لفرع IEEE الطلابي: جدول الجلسات، المتحدثون، التسجيل، والفعاليات التقنية.",
    ogImage: "https://USERNAME.github.io/REPO/assets/images/og-cover.png" // غيّر USERNAME و REPO
  },

  brand: {
    logoText: "IEEE TECH WEEK",
    badge: "النسخة التقنية • 2026",
    targetCountdownISO: "2026-12-20T09:00:00+02:00"
  },

  buttons: {
    primaryCta: {
      label: "سجل الآن",
      url: "#register",
      enabled: true,
      closedLabel: "التسجيل مغلق حالياً",
      openInNewTab: false
    },
    secondaryCta: {
      label: "استكشف الجدول",
      url: "#schedule",
      enabled: true
    }
  },

  hero: {
    title: "حيث تتحول الأفكار الهندسية إلى واقع تقني",
    subtitle: "انضم إلينا في سلسلة من الجلسات التطبيقية، ورش العمل، والحوارات التقنية مع نخبة من المهندسين والخبراء.",
    featuredSpeaker: {
      enabled: true,
      name: "م. جمال الدين حسن",
      role: "مهندس أنظمة وبنية تحتية تقنية",
      topic: "هندسة الأنظمة الحديثة وبناء المنصات القابلة للتوسع",
      image: "", // ضع مسار الصورة هنا عند توفرها، مثل assets/images/speakers/gamal.webp
      fallbackImage: "assets/images/speakers/default-avatar.svg"
    }
  },

  schedule: {
    sectionTitle: "جدول الفعاليات والأيام",
    sectionSubtitle: "اختر اليوم لاستعراض الجلسات والورش المتاحة، مع إمكانية حفظ الموعد في تقويمك.",
    days: [
      {
        id: "day-1",
        tabLabel: "اليوم الأول",
        dateLabel: "الأحد",
        theme: "الافتتاح والأنظمة الذكية",
        sessions: [
          {
            id: "s-101",
            time: "10:00 ص - 11:30 ص",
            track: "Keynote",
            title: "مستقبل الذكاء الاصطناعي والهندسة التطبيقية",
            speaker: "م. جمال الدين حسن",
            speakerRole: "مهندس أنظمة تقنية",
            location: "القاعة الرئيسية",
            calendarStartISO: "2026-12-20T10:00:00+02:00",
            calendarEndISO: "2026-12-20T11:30:00+02:00",
            summary: "نظرة عملية على كيفية دمج النماذج الذكية ضمن المنتجات البرمجية والأنظمة الحقيقية مع مراعاة الكفاءة والأمان."
          },
          {
            id: "s-102",
            time: "01:00 م - 03:00 م",
            track: "Workshop",
            title: "أساسيات بناء واجهات الويب التفاعلية الحديثة",
            speaker: "فريق التطوير - IEEE",
            speakerRole: "مدربون تقنيون",
            location: "معمل الحاسوب 1",
            calendarStartISO: "2026-12-20T13:00:00+02:00",
            calendarEndISO: "2026-12-20T15:00:00+02:00",
            summary: "ورشة تطبيقية حول هيكلة الواجهات، الأداء، وتجربة المستخدم بأسلوب عملي مباشر."
          }
        ]
      },
      {
        id: "day-2",
        tabLabel: "اليوم الثاني",
        dateLabel: "الاثنين",
        theme: "الأمن السيبراني والحوسبة",
        sessions: [
          {
            id: "s-201",
            time: "11:00 ص - 12:30 م",
            track: "Talk",
            title: "حماية التطبيقات والبيانات في البيئات السحابية",
            speaker: "متحدث ضيف",
            speakerRole: "متخصص أمن معلومات",
            location: "القاعة الرئيسية",
            calendarStartISO: "2026-12-21T11:00:00+02:00",
            calendarEndISO: "2026-12-21T12:30:00+02:00",
            summary: "استعراض لأبرز الثغرات الشائعة وطرق تحصين الخدمات الرقمية منذ مرحلة التصميم."
          }
        ]
      }
    ]
  },

  registration: {
    enabled: true,
    sectionTitle: "التسجيل في أسبوع التقنية",
    sectionSubtitle: "احجز مقعدك الآن لحضور الجلسات والورش التطبيقية.",
    // رابط API يستقبل POST بصيغة JSON (مثل Formspree أو Google Apps Script). يجب أن يبدأ بـ https://
    endpoint: "",
    // أو رابط نموذج خارجي (Google Forms) يُعرض بدلاً من النموذج الداخلي عند غياب endpoint
    externalFormUrl: "",
    tracks: [
      "الحضور العام والجلسات الرئيسية",
      "ورش العمل التطبيقية",
      "المسار التقني المتقدم"
    ],
    successMessage: "تم استلام طلب تسجيلك بنجاح! سنرسل لك تفاصيل الحضور وتذكرة الدخول قريباً."
  },

  faq: {
    enabled: true,
    sectionTitle: "الأسئلة الشائعة",
    items: [
      {
        question: "هل الحضور متاح لجميع الطلاب والمهتمين؟",
        answer: "نعم، الفعالية مفتوحة للطلاب والمهتمين بالمجالات التقنية والهندسية وفق المقاعد المتاحة والتسجيل المسبق."
      },
      {
        question: "هل يتم منح شهادات حضور للجلسات والورش؟",
        answer: "يتم توضيح تفاصيل الشهادات والالتزام بالحضور لكل جلسة أو ورشة ضمن إعلانات اللجنة المنظمة."
      }
    ]
  },

  footer: {
    copyright: "© 2026 أسبوع التقنية IEEE — جميع الحقوق محفوظة",
    links: [
      { label: "الجدول", url: "#schedule", visible: true },
      { label: "التسجيل", url: "#register", visible: true },
      { label: "الأسئلة الشائعة", url: "#faq", visible: true }
    ]
  }
};
