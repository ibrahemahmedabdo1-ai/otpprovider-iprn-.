"use client";

import { useEffect, useMemo, useState } from "react";

type Route = {
  country: string; flag: string; code: string; number: string;
  daily: string; weekly: string; monthly: string; ranges: number;
};
type Category = "hot" | "new" | "test";
type Service = "sms" | "voice" | "both";

const data: Record<Category, Route[]> = {
  hot: [
    {country:"United States",flag:"🇺🇸",code:"+1",number:"+1 202 ••• 0101",daily:"$0.045",weekly:"$0.315",monthly:"$1.350",ranges:1250},
    {country:"United Kingdom",flag:"🇬🇧",code:"+44",number:"+44 7700 ••• 123",daily:"$0.052",weekly:"$0.364",monthly:"$1.560",ranges:840},
    {country:"Canada",flag:"🇨🇦",code:"+1",number:"+1 416 ••• 0188",daily:"$0.043",weekly:"$0.301",monthly:"$1.290",ranges:610},
    {country:"Italy",flag:"🇮🇹",code:"+39",number:"+39 3•• ••• 5710",daily:"$0.047",weekly:"$0.329",monthly:"$1.410",ranges:430},
    {country:"Turkey",flag:"🇹🇷",code:"+90",number:"+90 5•• ••• 6012",daily:"$0.041",weekly:"$0.287",monthly:"$1.230",ranges:720},
    {country:"Saudi Arabia",flag:"🇸🇦",code:"+966",number:"+966 5• ••• 4280",daily:"$0.059",weekly:"$0.413",monthly:"$1.770",ranges:390},
    {country:"India",flag:"🇮🇳",code:"+91",number:"+91 98••• ••210",daily:"$0.031",weekly:"$0.217",monthly:"$0.930",ranges:1840},
    {country:"Brazil",flag:"🇧🇷",code:"+55",number:"+55 11 9•••• 6210",daily:"$0.038",weekly:"$0.266",monthly:"$1.140",ranges:560},
  ],
  new: [
    {country:"Germany",flag:"🇩🇪",code:"+49",number:"+49 151 ••• 4821",daily:"$0.048",weekly:"$0.336",monthly:"$1.440",ranges:520},
    {country:"Australia",flag:"🇦🇺",code:"+61",number:"+61 4•• ••• 629",daily:"$0.058",weekly:"$0.406",monthly:"$1.740",ranges:310},
    {country:"Spain",flag:"🇪🇸",code:"+34",number:"+34 6•• •• 9021",daily:"$0.044",weekly:"$0.308",monthly:"$1.320",ranges:470},
    {country:"Sweden",flag:"🇸🇪",code:"+46",number:"+46 7• ••• 3812",daily:"$0.055",weekly:"$0.385",monthly:"$1.650",ranges:210},
    {country:"United Arab Emirates",flag:"🇦🇪",code:"+971",number:"+971 5• ••• 8012",daily:"$0.062",weekly:"$0.434",monthly:"$1.860",ranges:260},
    {country:"Japan",flag:"🇯🇵",code:"+81",number:"+81 90 •••• 2840",daily:"$0.056",weekly:"$0.392",monthly:"$1.680",ranges:350},
    {country:"Indonesia",flag:"🇮🇩",code:"+62",number:"+62 8••• ••• 5012",daily:"$0.033",weekly:"$0.231",monthly:"$0.990",ranges:690},
    {country:"Malaysia",flag:"🇲🇾",code:"+60",number:"+60 1• ••• 7620",daily:"$0.036",weekly:"$0.252",monthly:"$1.080",ranges:440},
  ],
  test: [
    {country:"France",flag:"🇫🇷",code:"+33",number:"+33 6 •••• 2841",daily:"$0.046",weekly:"$0.322",monthly:"$1.380",ranges:95},
    {country:"Netherlands",flag:"🇳🇱",code:"+31",number:"+31 6 •••• 7192",daily:"$0.049",weekly:"$0.343",monthly:"$1.470",ranges:80},
    {country:"Poland",flag:"🇵🇱",code:"+48",number:"+48 5•• ••• 147",daily:"$0.039",weekly:"$0.273",monthly:"$1.170",ranges:115},
    {country:"Egypt",flag:"🇪🇬",code:"+20",number:"+20 10 •••• 5621",daily:"$0.034",weekly:"$0.238",monthly:"$1.020",ranges:140},
    {country:"Mexico",flag:"🇲🇽",code:"+52",number:"+52 55 •••• 8041",daily:"$0.040",weekly:"$0.280",monthly:"$1.200",ranges:90},
    {country:"Switzerland",flag:"🇨🇭",code:"+41",number:"+41 7• ••• 9012",daily:"$0.064",weekly:"$0.448",monthly:"$1.920",ranges:65},
    {country:"Portugal",flag:"🇵🇹",code:"+351",number:"+351 9•• ••• 641",daily:"$0.043",weekly:"$0.301",monthly:"$1.290",ranges:75},
    {country:"South Africa",flag:"🇿🇦",code:"+27",number:"+27 7• ••• 1190",daily:"$0.042",weekly:"$0.294",monthly:"$1.260",ranges:105},
  ],
};

const slides = [
  {tag:"GLOBAL SMS CONNECTIVITY",title:"Connect to the world.",copy:"Explore international SMS routes with transparent sample pricing and country coverage.",className:"slide-sms"},
  {tag:"INTERNATIONAL VOICE & IPRN",title:"Voice routes. Global reach.",copy:"Discover international voice route categories through one streamlined partner platform.",className:"slide-voice"},
  {tag:"BUILT FOR TELECOM PARTNERS",title:"Your network starts here.",copy:"Browse route categories, review sample ranges and connect with our partner team.",className:"slide-partner"},
];

const categories: {key:Category;title:string;sub:string}[] = [
  {key:"hot",title:"Hot Termination",sub:"Popular route categories"},
  {key:"new",title:"New Termination",sub:"Recently added route categories"},
  {key:"test",title:"Test Numbers",sub:"Sample routes for testing"},
];

export default function Home() {
  const [language,setLanguage] = useState<"en"|"ar">("en");
  const [service,setService] = useState<Service>("both");
  const [slide,setSlide] = useState(0);
  const [search,setSearch] = useState("");
  const [activeTab,setActiveTab] = useState<Category>("hot");
  const ar = language === "ar";
  const t = (en:string,ara:string) => ar ? ara : en;

  useEffect(() => {
    const timer = window.setInterval(() => setSlide(v => (v + 1) % slides.length), 5500);
    return () => window.clearInterval(timer);
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (category:Category) => data[category].filter(row =>
      !term || (row.country + " " + row.code + " " + row.number).toLowerCase().includes(term)
    );
  }, [search]);

  const totalRanges = (items:Route[]) => items.reduce((sum,item)=>sum+item.ranges,0);\n  const voiceRate = (value:string, factor:number) => "$" + (Number(value.slice(1)) * 0.82 * factor).toFixed(3);

  return (
    <main className="home" dir={ar?"rtl":"ltr"} lang={language}>
      <header className="top-header">
        <a className="wordmark" href="/" aria-label="OTPProvider IPRN home">
          <span className="logo-symbol"><i/><i/><i/></span>
          <span>otpprovider<span className="brand-dot">.</span>iprn</span>
        </a>
        <nav className="account-nav">
          <a href="/login">{t("Login","تسجيل الدخول")}</a>
          <a href="/forgot-password">{t("Forgot password?","نسيت كلمة المرور؟")}</a>
          <a className="create-account" href="/register">{t("Create new account","إنشاء حساب جديد")}</a>
        </nav>
        <div className="language-switch" aria-label="Language">
          <button className={!ar?"chosen":""} onClick={()=>setLanguage("en")}>EN</button>
          <button className={ar?"chosen":""} onClick={()=>setLanguage("ar")}>عربي</button>
        </div>
      </header>

      <section className="quick-panel">
        <div className="quick-title">{t("QUICK ACCESS","وصول سريع")}<span>{t("Manage your numbers","إدارة أرقامك")}</span></div>
        <div className="quick-buttons">
          <a href="/my-numbers"><span className="quick-icon">▤</span><strong>My Number</strong><small>{t("Your allocated numbers","أرقامك المخصصة")}</small></a>
          <a href="/test-numbers"><span className="quick-icon test-icon">⌕</span><strong>Test Number</strong><small>{t("Try a route before use","اختبر المسار قبل الاستخدام")}</small></a>
        </div>
        <div className="service-picker">
          <span>{t("SERVICE TYPE","نوع الخدمة")}</span>
          {(["sms","voice","both"] as Service[]).map(value=><button key={value} onClick={()=>setService(value)} className={service===value?"active":""}>{value==="sms"?"SMS":value==="voice"?"Voice":"Both"}</button>)}
        </div>
      </section>

      <section className={"hero-banner "+slides[slide].className}>
        <div className="hero-content">
          <span className="eyebrow">{slides[slide].tag}</span>
          <h1>{t(slides[slide].title,["اتصل بالعالم من مكان واحد.","مسارات صوتية بامتداد عالمي.","شبكتك تبدأ من هنا."][slide])}</h1>
          <p>{t(slides[slide].copy,["استكشف مسارات الرسائل الدولية مع عرض واضح للأسعار والدول.","اكتشف فئات مسارات المكالمات الدولية من خلال منصة واحدة.","تصفح فئات المسارات ونطاقات الأرقام التجريبية وتواصل مع فريق الشركاء."][slide])}</p>
          <div className="hero-actions"><a href="/register">{t("Create your account","أنشئ حسابك")} <b>↗</b></a><a href="#route-tables">{t("Browse routes","تصفح المسارات")}</a></div>
        </div>
        <div className="hero-graphic" aria-hidden="true"><div className="globe-ring ring-one"/><div className="globe-ring ring-two"/><div className="globe-core">OTP<span>IPRN</span></div><b className="floating-label label-sms">SMS ROUTES</b><b className="floating-label label-voice">VOICE</b><b className="floating-label label-global">GLOBAL NETWORK</b></div>
        <div className="slider-controls"><span>0{slide+1} / 0{slides.length}</span><div>{slides.map((item,index)=><button key={item.className} aria-label={"Show slide "+(index+1)} onClick={()=>setSlide(index)} className={slide===index?"on":""}/>)}</div><button className="next-slide" onClick={()=>setSlide(v=>(v+1)%slides.length)} aria-label="Next slide">→</button></div>
      </section>

      <section className="route-area" id="route-tables">
        <div className="section-heading">
          <div><span className="section-eyebrow">{t("ROUTE DIRECTORY","دليل المسارات")}</span><h2>{t("Explore termination routes","استكشف مسارات الاتصالات")}</h2><p>{t("Compare country coverage, sample numbers and daily, weekly and monthly rates.","قارن تغطية الدول والأرقام التجريبية والأسعار اليومية والأسبوعية والشهرية.")}</p></div>
          <label className="route-search"><span>⌕</span><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={t("Search country, code or number","ابحث عن الدولة أو الكود أو الرقم")}/></label>
        </div>

        <div className="tabs-row">
          <div className="category-tabs">{categories.map(item=><button key={item.key} className={activeTab===item.key?"active":""} onClick={()=>{setActiveTab(item.key);document.getElementById(item.key+"-table")?.scrollIntoView({behavior:"smooth",block:"start"});}}><strong>{t(item.title, item.key==="hot"?"هوت ترمنيشين":item.key==="new"?"نيو ترمنيشين":"أرقام الاختبار")}</strong><small>{t(item.sub,item.key==="hot"?"المسارات الأكثر طلبًا":item.key==="new"?"مسارات مضافة حديثًا":"مسارات تجريبية")}</small></button>)}</div>
          <span className="demo-pill"><i/> {t("DEMO LISTINGS","بيانات تجريبية")}</span>
        </div>

        {categories.map(category=>{
          const items=filtered(category.key);
          return <section className="table-section" id={category.key+"-table"} key={category.key}>
            <div className="table-section-heading"><div><span className="section-eyebrow">{category.key==="hot"?"01 / HOT ROUTES":category.key==="new"?"02 / NEW ROUTES":"03 / TEST ROUTES"}</span><h3>{t(category.title,category.key==="hot"?"هوت ترمنيشين":category.key==="new"?"نيو ترمنيشين":"أرقام الاختبار")}</h3></div><span className="range-total"><strong>{totalRanges(items).toLocaleString("en-US")}</strong> {t("total ranges","إجمالي الرينجات")}</span></div>
            <div className="table-scroll"><table><thead><tr><th>#</th><th>{t("COUNTRY","الدولة")}</th><th>{t("NUMBER","الرقم")}</th><th>{t("CODE","الكود")}</th>{(service==="sms"||service==="both")&&<><th>SMS / DAY</th><th>SMS / WEEK</th><th>SMS / MONTH</th></>}{(service==="voice"||service==="both")&&<><th>VOICE / DAY</th><th>VOICE / WEEK</th><th>VOICE / MONTH</th></>}<th>{t("RANGES","الرينجات")}</th></tr></thead>
              <tbody>{items.map((row,index)=><tr key={row.country}><td className="row-number">{String(index+1).padStart(2,"0")}</td><td><span className="country-name"><b>{row.flag}</b><strong>{row.country}</strong></span></td><td><code>{row.number}</code></td><td className="dial-code">{row.code}</td>{(service==="sms"||service==="both")&&<><td className="price">{row.daily}</td><td className="price">{row.weekly}</td><td className="price">{row.monthly}</td></>}{(service==="voice"||service==="both")&&<><td className="price">{voiceRate(row.daily,1)}</td><td className="price">{voiceRate(row.daily,7)}</td><td className="price">{voiceRate(row.daily,30)}</td></>}<td><span className="range-count">{row.ranges.toLocaleString("en-US")}</span></td></tr>)}</tbody>
            </table>{items.length===0&&<div className="empty-results">{t("No matching sample routes.","لا توجد مسارات تجريبية مطابقة.")}</div>}</div>
            <div className="table-summary"><span>{t("Showing","عرض")} <b>{items.length}</b> {t("sample countries","دول تجريبية")}</span><span>{t("Total sample ranges","إجمالي الرينجات التجريبية")}: <b>{totalRanges(items).toLocaleString("en-US")}</b></span></div>
          </section>;
        })}
        <p className="demo-disclaimer">ⓘ {t("All displayed numbers, rates and range counts are illustrative demo data only. They are not live inventory, confirmed availability or booking offers.","جميع الأرقام والأسعار وأعداد الرينجات المعروضة بيانات تجريبية للتوضيح فقط، وليست مخزونًا مباشرًا أو توافرًا مؤكدًا أو عروض حجز.")}</p>
      </section>

      <footer className="site-footer">
        <div className="footer-main"><div><a className="wordmark footer-logo" href="/"><span className="logo-symbol"><i/><i/><i/></span><span>otpprovider<span className="brand-dot">.</span>iprn</span></a><p>{t("International SMS and voice route directory for telecom partners.","دليل مسارات الرسائل والمكالمات الدولية لشركاء الاتصالات.")}</p></div><div><h4>{t("PLATFORM","المنصة")}</h4><a href="/my-numbers">My Number</a><a href="/test-numbers">Test Number</a><a href="/register">{t("Create account","إنشاء حساب")}</a></div><div><h4>{t("ACCOUNT","الحساب")}</h4><a href="/login">{t("Login","تسجيل الدخول")}</a><a href="/forgot-password">{t("Forgot password","نسيت كلمة المرور")}</a><a href="/support">{t("Support","الدعم")}</a></div><div><h4>{t("PARTNERS","الشركاء")}</h4><a href="/partner-portal">{t("Partner portal","بوابة الشركاء")}</a><a href="/contact">{t("Contact us","تواصل معنا")}</a></div></div>
        <div className="footer-bottom"><span>© 2026 OTPProvider IPRN. {t("All rights reserved.","جميع الحقوق محفوظة.")}</span><span>{t("Sample listings are not live offers.","القوائم التجريبية ليست عروضًا مباشرة.")}</span></div>
      </footer>
    </main>
  );
}
