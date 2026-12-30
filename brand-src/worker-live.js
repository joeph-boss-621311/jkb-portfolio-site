const BASE="https://raw.githubusercontent.com/joeph-boss-621311/jkb-portfolio-site/9455566f6a66ca4ba27a3f2b76fbf2f79c9a526d/brand";
const T={html:"text/html; charset=utf-8",css:"text/css; charset=utf-8",js:"text/javascript; charset=utf-8",png:"image/png",webp:"image/webp",svg:"image/svg+xml",woff2:"font/woff2"};
const SLOTS=["10:00","12:00","14:00","16:00","18:00"];
const json=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{"content-type":"application/json","cache-control":"no-store"}});
const clip=(v,n)=>String(v??"").trim().slice(0,n);
export default { async fetch(req, env) {
  const url=new URL(req.url); let p=url.pathname;
  if (p==="/api/slots") {
    const r=await env.DB.prepare("SELECT time FROM submissions WHERE kind='booking' AND date=?").bind(clip(url.searchParams.get("date"),10)).all();
    return json({taken:r.results.map(x=>x.time)});
  }
  if (p==="/api/submit") {
    if (req.method!=="POST" || req.headers.get("origin")!==url.origin) return json({error:"Not allowed."},403);
    let d; try { const t=await req.text(); if (t.length>10000) throw 0; d=JSON.parse(t); } catch { return json({error:"Could not read the form."},400); }
    if (d.company) return json({ok:true});
    const kind=d.kind==="booking"?"booking":"brief", name=clip(d.name,80), email=clip(d.email,120);
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({error:"Add your name and a valid email."},400);
    let date=null,time=null;
    if (kind==="booking") {
      date=clip(d.date,10); time=clip(d.time,5);
      const at=Date.parse(date+"T"+time+":00+01:00");
      if (!/^\d{4}-\d\d-\d\d$/.test(date) || !SLOTS.includes(time) || !(at>Date.now()) || at>Date.now()+40*864e5 || new Date(date+"T12:00:00Z").getUTCDay()===0) return json({error:"Pick another time."},400);
    } else if (!clip(d.details,3000)) return json({error:"Describe what you want first."},400);
    const h=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("jkb:"+req.headers.get("cf-connecting-ip")));
    const ip=[...new Uint8Array(h)].slice(0,12).map(b=>b.toString(16).padStart(2,"0")).join("");
    const n=await env.DB.prepare("SELECT COUNT(*) n FROM submissions WHERE ip=? AND created>datetime('now','-1 hour')").bind(ip).first("n");
    if (n>=5) return json({error:"Too many requests. Please try again later or message us on WhatsApp."},429);
    const details=[clip(d.details,3000), d.features&&"Features: "+clip(d.features,300), d.when&&"When: "+clip(d.when,40), d.budget&&"Budget: "+clip(d.budget,60)].filter(Boolean).join("\n");
    try {
      await env.DB.prepare("INSERT INTO submissions(kind,name,email,phone,niche,date,time,details,ip) VALUES(?,?,?,?,?,?,?,?,?)").bind(kind,name,email,clip(d.phone,30),clip(d.niche,60),date,time,details,ip).run();
    } catch (e) {
      if (String(e).includes("UNIQUE")) return json({error:"That time was just taken. Pick another."},409);
      return json({error:"Could not save. Please message us on WhatsApp."},500);
    }
    return json({ok:true});
  }
  if (url.hostname.startsWith("www.")) { url.hostname=url.hostname.slice(4); url.protocol="https:"; return Response.redirect(url.toString(),301); }
  if (url.protocol==="http:") { url.protocol="https:"; return Response.redirect(url.toString(),301); }
  if (p.startsWith("/s/")) {
    const b=await env.SHOTS.get(p.slice(3),{type:"arrayBuffer",cacheTtl:3600});
    if (!b) return new Response("Not found",{status:404});
    const h=new Uint8Array(b,0,2), t=h[0]===0x89?"image/png":h[0]===0xff?"image/jpeg":"image/webp";
    return new Response(b,{headers:{"content-type":t,"cache-control":"public, max-age=86400"}});
  }
  if (p.endsWith("/")) p+="index.html"; else if (!p.split("/").pop().includes(".")) p+=".html";
  const r=await fetch(BASE+p,{cf:{cacheEverything:true,cacheTtl:86400}});
  if (!r.ok) return new Response("Not found",{status:404});
  return new Response(r.body,{headers:{"content-type":T[p.split(".").pop()]||"application/octet-stream","cache-control":p.endsWith(".html")?"public, max-age=300":"public, max-age=86400",...(url.hostname.endsWith(".pages.dev")?{"x-robots-tag":"noindex"}:{})}});
} };
