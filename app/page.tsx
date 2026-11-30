"use client";
import { useState } from "react";

const services = [
  { id: "sms", icon: "✉", title: "International SMS", ar: "رسائل SMS الدولية", desc: "A2P messaging and OTP termination options for business and platform traffic.", descAr: "حلول إنهاء رسائل A2P ورموز OTP لحركة الأعمال والمنصات.", href: "/sms" },
  { id: "voice", icon: "◖))", title: "International Voice / IPRN", ar: "المكالمات الدولية و IPRN", desc: "International voice termination and IPRN route enquiries for approved partners.", descAr: "استفسارات مسارات إنهاء المكالمات الدولية وIPRN للشركاء المعتمدين.", href: "/voice" },
  { id: "testing", icon: "⌕", title: "Route Testing", ar: "اختبار المسارات", desc: "Request a route test and receive the test instructions after partner verification.", descAr: "اطلب اختبار المسار واستلم تعليمات الاختبار بعد التحقق من حساب الشريك.", href: "/test-numbers" },
];

export default function Home() {
  const [ar, setAr] = useState(false);
  const t = (en: string, ara: string) => ar ? ara : en;
  return <main className="site-shell public-home" dir={ar ? "rtl" : "ltr"} lang={ar ? "ar" : "en"}>
    <div className="announcement"><span className="announcement-separator">◆</span>{t("GLOBAL SMS & INTERNATIONAL VOICE SERVICES", "خدمات الرسائل والمكالمات الدولية")}<span className="announcement-separator">•</span>{t("Partner enquiries welcome", "نرحب باستفسارات الشركاء")}</div>
    <header className="site-header public-header">
      <a href="/" className="brand" aria-label="OTPProvider IPRN home">
        <span className="brand-mark"><i/><i/><i/></span>
        <span className="brand-name">OTP<span>PROVIDER</span><small>.IPRN · GLOBAL CONNECTIVITY</small></span>
      </a>
      <nav className="desktop-nav">
        <a href="#services">{t("Services", "الخدمات")}</a>
        <a href="#how-it-works">{t("How it works", "كيف نعمل")}</a>
        <a href="/support">{t("Contact", "تواصل معنا")}</a>
      </nav>
      <div className="header-actions">
        <button className="language-button" onClick={() => setAr(!ar)}>{ar ? "English" : "العربية"}</button>
        <a href="/login" className="header-cta">{t("Partner login", "دخول الشركاء")} <span>↗</span></a>
      </div>
    </header>

    <section className="hero-section public-hero">
      <div className="hero-copy">
        <div className="eyebrow"><span className="eyebrow-line"/>{t("TELECOM CONNECTIVITY FOR BUSINESS", "حلول ربط الاتصالات للأعمال")}</div>
        <h1>{t("Global routes. ", "مسارات دولية. ")}<span>{t("Clear connections.", "اتصال واضح.")}</span></h1>
        <p>{t("A partner-focused platform for international SMS, OTP messaging and voice / IPRN services. Explore our service capabilities and request access to verified route information.", "منصة مخصصة للشركاء لخدمات الرسائل الدولية وOTP والمكالمات الصوتية وIPRN. تعرّف على خدماتنا واطلب الوصول إلى معلومات المسارات بعد التحقق.")}</p>
        <div className="hero-actions">
          <a href="/partner-portal" className="primary-button">{t("Partner with us", "ابدأ كشريك")} <span>↗</span></a>
          <a href="#services" className="secondary-button">{t("Explore services", "استكشف الخدمات")}</a>
        </div>
        <div className="hero-trust public-trust">
          <div className="trust-symbol">◎</div>
          <div><strong>{t("Built around verified delivery", "نعتمد على إثبات التنفيذ")}</strong><small>{t("Operational status is shared only when verified.", "لا نعرض حالة تشغيل إلا بعد التحقق منها.")}</small></div>
        </div>
      </div>
      <div className="hero-visual public-visual" aria-hidden="true">
        <div className="visual-glow"/>
        <div className="signal-art"><div className="signal-orbit orbit-one"/><div className="signal-orbit orbit-two"/><div className="signal-orbit orbit-three"/>
          <div className="signal-core"><span>OTP</span><b>IPRN NETWORK</b></div>
          <span className="signal-node node-one">SMS / A2P</span><span className="signal-node node-two">VOICE</span><span className="signal-node node-three">GLOBAL</span><span className="signal-node node-four">PARTNERS</span>
        </div>
        <div className="visual-caption"><span className="caption-pulse"/> {t("PARTNER CONNECTIVITY", "ربط الشركاء")} <b>IPRN</b></div>
      </div>
      <div className="hero-bottom-line"><span>OTP PROVIDER · IPRN</span><div/><span>{t("INTERNATIONAL SERVICES", "خدمات دولية")}</span></div>
    </section>

    <section id="services" className="section-wrap services-section public-services">
      <div className="section-heading"><div><span className="eyebrow"><span className="eyebrow-line"/>{t("OUR SERVICES", "خدماتنا")}</span><h2>{t("One platform. Two core services.", "منصة واحدة. خدمتان أساسيتان.")}</h2></div><p>{t("Explore the service areas and contact our partner team for route scope, technical requirements and commercial terms.", "استكشف مجالات الخدمة وتواصل مع فريق الشركاء لمعرفة نطاق المسارات والمتطلبات الفنية والشروط التجارية.")}</p></div>
      <div className="service-cards public-service-cards">
        {services.map(s=><a className="service-card" href={s.href} key={s.id}><span className={"service-icon "+(s.id==="voice"?"voice-icon":"sms-icon")}>{s.icon}</span><span className="service-card-top">{s.id==="sms"?"01":s.id==="voice"?"02":"03"} / SERVICE</span><strong>{t(s.title,s.ar)}</strong><p>{t(s.desc,s.descAr)}</p><span className="service-link">{t("Explore service", "استكشف الخدمة")} ↗</span></a>)}
      </div>
    </section>

    <section id="how-it-works" className="workflow-section public-workflow">
      <div className="section-wrap">
        <div className="section-heading"><div><span className="eyebrow"><span className="eyebrow-line"/>{t("PARTNER ONBOARDING", "الانضمام كشريك")}</span><h2>{t("A transparent path to connectivity.", "خطوات واضحة لبدء الربط.")}</h2></div><p>{t("No invented inventory, sample numbers or unverified performance claims. Route details are shared through the partner process.", "لا نعرض مخزونًا مختلقًا أو أرقامًا تجريبية أو مؤشرات أداء غير موثقة. يتم مشاركة تفاصيل المسارات من خلال إجراءات الشراكة.")}</p></div>
        <div className="workflow-grid">
          <article><span>01</span><div className="workflow-icon">♙</div><h3>{t("Partner enquiry", "طلب شراكة")}</h3><p>{t("Tell us about your company, traffic profile and required service.", "عرّفنا بشركتك وطبيعة الترافيك والخدمة المطلوبة.")}</p></article>
          <article><span>02</span><div className="workflow-icon">✓</div><h3>{t("Verification & scope", "التحقق وتحديد النطاق")}</h3><p>{t("The requested routes, technical details and commercial terms are reviewed.", "تتم مراجعة المسارات المطلوبة والتفاصيل الفنية والشروط التجارية.")}</p></article>
          <article><span>03</span><div className="workflow-icon">⇄</div><h3>{t("Testing & activation", "الاختبار والتفعيل")}</h3><p>{t("Testing and activation follow confirmation of route capability and delivery evidence.", "يتم الاختبار والتفعيل بعد تأكيد قدرة المسار وإثبات التنفيذ.")}</p></article>
        </div>
      </div>
    </section>

    <section className="section-wrap partner-cta public-cta">
      <div><span className="eyebrow"><span className="eyebrow-line"/>{t("LET'S CONNECT", "لنتواصل")}</span><h2>{t("Looking for an international telecom partner?", "هل تبحث عن شريك اتصالات دولي؟")}</h2><p>{t("Contact the partner team to discuss SMS, OTP or international voice requirements.", "تواصل مع فريق الشركاء لمناقشة احتياجات SMS أو OTP أو المكالمات الدولية.")}</p></div>
      <a href="/partner-portal" className="primary-button">{t("Start a partner enquiry", "ابدأ طلب الشراكة")} <span>↗</span></a>
    </section>

    <footer className="site-footer public-footer">
      <div className="footer-main">
        <div className="footer-brand-block"><a href="/" className="brand"><span className="brand-mark"><i/><i/><i/></span><span className="brand-name">OTP<span>PROVIDER</span><small>.IPRN · GLOBAL CONNECTIVITY</small></span></a><p>{t("International SMS, OTP and voice connectivity for business partners.", "خدمات ربط الرسائل الدولية وOTP والمكالمات الصوتية لشركاء الأعمال.")}</p></div>
        <div className="footer-column"><h4>{t("SERVICES", "الخدمات")}</h4><a href="/sms">SMS / OTP</a><a href="/voice">Voice / IPRN</a><a href="/test-numbers">{t("Route testing", "اختبار المسارات")}</a></div>
        <div className="footer-column"><h4>{t("PARTNERS", "الشركاء")}</h4><a href="/partner-portal">{t("Partner enquiry", "طلب شراكة")}</a><a href="/login">{t("Partner login", "دخول الشركاء")}</a><a href="/register">{t("Create account", "إنشاء حساب")}</a></div>
        <div className="footer-column"><h4>{t("SUPPORT", "الدعم")}</h4><a href="/support">{t("Contact support", "تواصل مع الدعم")}</a><a href="/forgot-password">{t("Password recovery", "استعادة كلمة المرور")}</a></div>
      </div>
      <div className="footer-bottom"><span>© 2026 OTPProvider IPRN. {t("All rights reserved.", "جميع الحقوق محفوظة.")}</span><span>{t("International SMS & Voice Connectivity", "ربط خدمات الرسائل والمكالمات الدولية")}</span></div>
    </footer>
  </main>;
}
