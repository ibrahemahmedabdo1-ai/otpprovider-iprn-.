const pages:Record<string,{title:string;subtitle:string;kind:string}>={
login:{title:"Sign in to NexCall",subtitle:"Access your partner workspace.",kind:"auth"},
"forgot-password":{title:"Reset your password",subtitle:"Request a secure password reset for your account.",kind:"auth"},
register:{title:"Create a partner account",subtitle:"Register to request access to SMS and international voice routes.",kind:"auth"},
numbers:{title:"Global number inventory",subtitle:"Browse the route directory by country and service.",kind:"directory"},
sms:{title:"Premium SMS routes",subtitle:"Explore SMS termination route categories.",kind:"directory"},
voice:{title:"Voice / IPRN routes",subtitle:"Explore international voice route categories.",kind:"directory"},
"hot-termination":{title:"Hot Termination",subtitle:"Popular route categories, with separate SMS and Voice listings.",kind:"directory"},
"new-termination":{title:"New Termination",subtitle:"Recently added route categories, separated by service.",kind:"directory"},
"test-numbers":{title:"Test Numbers",subtitle:"Review sample routes marked for testing.",kind:"directory"},
"partner-portal":{title:"Partner Portal",subtitle:"Partner workspace access and onboarding.",kind:"portal"},
support:{title:"Contact Support",subtitle:"Get help with account access, route tests and platform questions.",kind:"portal"}
};
export default async function SectionPage({params}:{params:Promise<{slug:string}>}){
const {slug}=await params;const page=pages[slug]??{title:"NexCall",subtitle:"Explore the NexCall telecom platform.",kind:"portal"};
return <main className="section-page"><header><a href="/" className="section-brand">NEX<span>CALL</span></a><a href="/">← Back to home</a></header><section className="section-page-card"><span className="section-kicker">NEXCALL · {slug.replaceAll("-"," ").toUpperCase()}</span><h1>{page.title}</h1><p>{page.subtitle}</p>{page.kind==="auth"? <div className="auth-preview"><label>Email address<input type="email" placeholder="name@company.com"/></label>{slug!=="forgot-password"&&<label>Password<input type="password" placeholder="Enter your password"/></label>}{slug==="register"&&<label>Company / Partner name<input placeholder="Your company name"/></label>}<button type="button" disabled>{slug==="login"?"Sign in":slug==="register"?"Create account":"Send reset link"}</button><small>Account actions will be connected to the secured authentication flow before launch.</small>{slug==="login"?<a href="/forgot-password">Forgot your password?</a>:<a href="/login">Already have an account? Sign in</a>}</div>:<div className="section-placeholder"><span>✦</span><strong>{page.kind==="directory"?"Route directory page":"Partner service page"}</strong><p>This is a dedicated page entry. Live inventory, account permissions and booking actions will be connected after the data and access rules are finalized.</p><a href="/#inventory">View sample route tables ↗</a></div>}</section><footer>© 2026 NexCall · Demo experience</footer></main>
}
