"use client";
import { useState, type FormEvent } from "react";

type Mode = "login" | "register" | "forgot";
export default function AuthPanel({ mode }: { mode: Mode }) {
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [confirm,setConfirm]=useState("");
  const [code,setCode]=useState("");
  const [challengeId,setChallengeId]=useState("");
  const [phase,setPhase]=useState<"form"|"verify"|"done">("form");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [accepted,setAccepted]=useState(false);
  const [error,setError]=useState("");
  const [activeMode,setActiveMode]=useState<Mode>(mode);
  const t=(en:string,ar:string)=>en;
  async function submit(action:string,extra:Record<string,unknown>={}) {
    setBusy(true);setError("");setMessage("");
    try {
      const response=await fetch("/api/auth",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,email,password,confirm,code,challengeId,terms:activeMode==="register"?accepted:true,...extra})});
      const data=await response.json().catch(()=>({}));
      if(!response.ok) throw new Error(data.error||"Request failed. Please try again.");
      return data;
    } catch(e) {setError(e instanceof Error?e.message:"Request failed");return null;}
    finally {setBusy(false);}
  }
  async function start(e:FormEvent) {
    e.preventDefault();
    const action=activeMode==="forgot"?"forgot":activeMode;
    const data=await submit(action);
    if(data?.challengeId){setChallengeId(data.challengeId);setPhase("verify");setMessage(activeMode==="forgot"?"If this email belongs to an active account, a reset code will be sent. Codes expire after 5 minutes.":"A verification code has been requested. Check your email; codes expire after 5 minutes.");}
  }
  async function verifyStep(e:React.FormEvent) {
    e.preventDefault();
    if(activeMode==="login"){
      const data=await submit("verify-login");
      if(data?.ok){window.location.assign(data.role==="ADMIN"?"/admin":data.role==="SUPPORT"?"/support":"/partner-portal");}
    } else if(activeMode==="register"){
      const data=await submit("verify-register");
      if(data?.ok){setPhase("done");setMessage("Your email is verified and your account has been created. Please sign in.");}
    } else {
      if(password.length<10){setError("Use a password with at least 10 characters.");return;}
      const data=await submit("reset");
      if(data?.ok){setPhase("done");setMessage("Your password has been updated. Please sign in.");}
    }
  }
  function changeMode(next:Mode){setActiveMode(next);setPhase("form");setError("");setMessage("");setPassword("");setConfirm("");setCode("");setChallengeId("");setAccepted(false);}
  return <div className="auth-preview">
    <div className="auth-mode-tabs">
      <button type="button" className={activeMode==="login"?"active":""} onClick={()=>changeMode("login")}>Sign in</button>
      <button type="button" className={activeMode==="register"?"active":""} onClick={()=>changeMode("register")}>Register</button>
      <button type="button" className={activeMode==="forgot"?"active":""} onClick={()=>changeMode("forgot")}>Reset password</button>
    </div>
    {phase==="done"?<div className="auth-result"><strong>Request completed</strong><p>{message}</p><a href="/login">Continue to sign in ↗</a></div>:phase==="form"?<form onSubmit={start}>
      <label>Email address<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@company.com"/></label>
      {activeMode!=="forgot"&&<label>Password<input type="password" required minLength={10} autoComplete={activeMode==="login"?"current-password":"new-password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 10 characters"/></label>}
      {activeMode==="register"&&<><label>Confirm password<input type="password" required minLength={10} value={confirm} onChange={e=>setConfirm(e.target.value)} placeholder="Repeat your password"/></label><label className="auth-terms"><input type="checkbox" checked={accepted} onChange={e=>setAccepted(e.target.checked)}/> I agree to the <a href="/terms" target="_blank">platform terms and acceptable-use policy</a>.</label></>}
      {error&&<p className="auth-error" role="alert">{error}</p>}
      <button type="submit" disabled={busy}>{busy?"Please wait…":activeMode==="login"?"Continue to verification":activeMode==="register"?"Create account":"Request reset code"}</button>
      <small>For security, sign-in and account changes require an email verification code.</small>
    </form>:<form onSubmit={verifyStep}>
      <p className="auth-instruction">{message}</p>
      <label>6-digit verification code<input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={e=>setCode(e.target.value.replace(/\\D/g,"").slice(0,6))} placeholder="000000"/></label>
      {activeMode==="forgot"&&<label>New password<input type="password" required minLength={10} value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 10 characters"/></label>}
      {error&&<p className="auth-error" role="alert">{error}</p>}
      <button type="submit" disabled={busy||code.length!==6}>{busy?"Verifying…":activeMode==="login"?"Verify and sign in":activeMode==="register"?"Verify email and create account":"Update password"}</button>
      <button type="button" className="auth-back" onClick={()=>{setPhase("form");setError("");setMessage("");}}>Back</button>
    </form>}
  </div>;
}
