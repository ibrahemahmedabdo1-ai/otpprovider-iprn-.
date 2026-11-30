import AuthPanel from "../auth-panel";

const pages:Record<string,{title:string;subtitle:string;kind:"auth"|"service";description:string}> = {
  login:{title:"Partner sign in",subtitle:"Secure access to your partner account.",kind:"auth",description:"Enter your registered email and password. A one-time verification code is required to complete sign-in."},
  register:{title:"Partner registration",subtitle:"Request an account for your business.",kind:"auth",description:"Create your account using a valid business email. Email verification is required."},
  "forgot-password":{title:"Reset your password",subtitle:"Recover access to your account securely.",kind:"auth",description:"Request a one-time code using the email address registered to your account."},
  numbers:{title:"Route directory",subtitle:"International SMS and voice route enquiries.",kind:"service",description:"Route availability and commercial rates are not published as public sample data. Verified route information is provided during partner onboarding."},
  sms:{title:"International SMS & OTP",subtitle:"Business messaging and verification traffic.",kind:"service",description:"Discuss A2P SMS and OTP requirements, destination coverage, sender requirements and delivery reporting with the partner team."},
  voice:{title:"International Voice / IPRN",subtitle:"International voice termination enquiries.",kind:"service",description:"Discuss destination coverage, CLI requirements, routing specifications, test procedures and commercial terms with the partner team."},
  "hot-termination":{title:"Hot Termination",subtitle:"Popular destination route enquiries.",kind:"service",description:"The public website does not display invented traffic rankings or route availability. Contact the partner team for verified destinations and current capacity."},
  "new-termination":{title:"New Termination",subtitle:"New destination and route onboarding.",kind:"service",description:"New routes are reviewed and shared only after technical and commercial verification."},
  "test-numbers":{title:"Route testing",subtitle:"Request a controlled route test.",kind:"service",description:"Test endpoints are not published as public sample numbers. Approved partners receive test instructions and endpoints after route and account verification."},
  "partner-portal":{title:"Partner onboarding",subtitle:"Start a business partnership enquiry.",kind:"service",description:"Tell us which service you need—SMS / OTP or Voice / IPRN—and the destinations, expected traffic profile and technical requirements. Partner access and route information are subject to review."},
  support:{title:"Partner support",subtitle:"Support for account and connectivity enquiries.",kind:"service",description:"For account access, route testing or technical questions, sign in to your partner account or submit a partner enquiry so the request can be reviewed."},
};
export default async function SectionPage({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params;
  const page=pages[slug]??{title:"OTPProvider IPRN",subtitle:"International telecom connectivity.",kind:"service" as const,description:"Explore our SMS, OTP and international voice services for business partners."};
  const authMode=slug==="register"?"register":slug==="forgot-password"?"forgot":"login";
  return <main className="section-page"><header><a href="/" className="section-brand">OTP<span>PROVIDER</span> <small>.IPRN</small></a><a href="/">← Back to home</a></header><section className="section-page-card"><span className="section-kicker">OTPPROVIDER IPRN · {slug.replaceAll("-"," ").toUpperCase()}</span><h1>{page.title}</h1><p>{page.subtitle}</p>{page.kind==="auth"?<><p>{page.description}</p><AuthPanel mode={authMode}/></>:<div className="section-placeholder"><span>↗</span><strong>{page.title}</strong><p>{page.description}</p><div className="section-actions"><a href="/register">Request partner access ↗</a><a href="/login">Partner sign in ↗</a></div></div>}</section><footer>© 2026 OTPProvider IPRN · International SMS & Voice Connectivity</footer></main>
}
