import { useState, useEffect, useRef } from "react";
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area,
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PolarRadiusAxis,
} from "recharts";

// ═══════════════════════════════════════════
// DESIGN TOKENS
// ═══════════════════════════════════════════
const C = {
  bg:      "#04080f",
  bg1:     "#080e1a",
  bg2:     "#0d1526",
  bg3:     "#111d33",
  border:  "rgba(99,179,237,0.08)",
  border2: "rgba(99,179,237,0.15)",
  cyan:    "#38bdf8",
  cyanD:   "#0ea5e9",
  purple:  "#a78bfa",
  purpleD: "#7c3aed",
  green:   "#34d399",
  amber:   "#fbbf24",
  red:     "#f87171",
  text:    "#e2e8f0",
  text2:   "#94a3b8",
  text3:   "#475569",
};

// ═══════════════════════════════════════════
// MOCK DATA
// ═══════════════════════════════════════════
const BUSINESS = { name: "Bright Smile Dental", city: "Austin, TX", category: "Dental Clinic", website: "brightsmile.com", plan: "Pro" };

const AUDIT = {
  overall: 71, speed: 58, mobile: 84, meta: 45, schema: 30, links: 90, gbp: 62,
  issues: [
    { sev:"critical", title:"Missing LocalBusiness Schema",    desc:"No structured data found. Google can't understand your business type.", fix:"Add JSON-LD LocalBusiness schema with name, address, phone, hours." },
    { sev:"critical", title:"Meta Description Too Short",       desc:"Current meta is only 48 chars — truncated in search results.",          fix:"Write 150–160 char meta with primary keyword + CTA." },
    { sev:"high",     title:"Page Speed: 58/100",               desc:"LCP is 4.2s — users leave after 3s. Hurts rankings.",                   fix:"Compress images, defer JS, enable browser caching." },
    { sev:"high",     title:"Google Business Profile Incomplete",desc:"Missing 3 categories, no Q&A, photos < 10.",                           fix:"Add 3 service categories, 20+ photos, answer common questions." },
    { sev:"medium",   title:"No Citation Consistency",          desc:"NAP differs across 6 directories (Yelp, YP, BBB).",                     fix:"Standardize Name, Address, Phone across all listings." },
    { sev:"low",      title:"Missing Alt Text on 12 Images",    desc:"Screen readers and Google can't understand image content.",             fix:"Add descriptive alt text with local keywords." },
  ],
};

const COMPETITORS = [
  { name:"Austin Family Dental",   score:89, reviews:487, rating:4.9, rank:1, domain:"austinfamilydental.com",  backlinks:342, trend:"up"   },
  { name:"Capitol Smiles",         score:82, reviews:312, rating:4.7, rank:2, domain:"capitolsmiles.com",        backlinks:218, trend:"up"   },
  { name:"South Austin Dentistry", score:74, reviews:198, rating:4.5, rank:3, domain:"southaustindentistry.com", backlinks:156, trend:"stable"},
  { name:"Bright Smile Dental",    score:71, reviews:134, rating:4.4, rank:4, domain:"brightsmile.com",          backlinks:89,  trend:"up",  isUs:true },
  { name:"Smile Studio Austin",    score:65, reviews:87,  rating:4.2, rank:5, domain:"smilestudioatx.com",       backlinks:67,  trend:"down" },
];

const KEYWORDS = [
  { kw:"dentist austin tx",           pos:4,  vol:3200, diff:61, trend:"up",     change:-2 },
  { kw:"emergency dentist austin",    pos:7,  vol:1900, diff:55, trend:"up",     change:-3 },
  { kw:"dental implants austin",      pos:12, vol:1400, diff:68, trend:"stable", change:0  },
  { kw:"teeth whitening austin",      pos:9,  vol:880,  diff:42, trend:"up",     change:-4 },
  { kw:"family dentist south austin", pos:3,  vol:720,  diff:38, trend:"up",     change:-1 },
  { kw:"affordable dentist austin",   pos:18, vol:590,  diff:44, trend:"down",   change:+3 },
  { kw:"cosmetic dentist austin tx",  pos:15, vol:480,  diff:52, trend:"stable", change:0  },
];

const REVIEWS_DATA = [
  { src:"Google", count:89, rating:4.6, sentiment:82 },
  { src:"Yelp",   count:31, rating:4.3, sentiment:74 },
  { src:"Zocdoc", count:14, rating:4.8, sentiment:91 },
];

const REVIEW_INSIGHTS = {
  strengths: ["Friendly and professional staff", "Clean modern facility", "Minimal wait times", "Thorough explanations of procedures"],
  weaknesses: ["Parking can be difficult", "Appointment availability limited", "Insurance processing delays"],
  keywords: ["friendly","professional","clean","quick","thorough","gentle","modern","caring"],
  sentiment: 82,
};

const TREND_DATA = [
  { m:"Aug", rank:11 },{ m:"Sep", rank:9 },{ m:"Oct", rank:8 },
  { m:"Nov", rank:6 },{ m:"Dec", rank:5 },{ m:"Jan", rank:4 },
];

const TRAFFIC_DATA = [
  { m:"Aug", organic:420,local:180 },{ m:"Sep", organic:490,local:220 },
  { m:"Oct", organic:580,local:290 },{ m:"Nov", organic:610,local:310 },
  { m:"Dec", organic:720,local:380 },{ m:"Jan", organic:890,local:460 },
];

const RADAR_DATA = [
  { subject:"On-Page SEO", A:71 },{ subject:"Speed", A:58 },{ subject:"Mobile", A:84 },
  { subject:"Schema", A:30 },{ subject:"GBP", A:62 },{ subject:"Citations", A:55 },
];

// AI content templates
const AI_BLOG_TEMPLATES = [
  "Top 10 Reasons to Visit a Dentist in {city} This Year",
  "How to Choose the Best {category} in {city}: A Complete Guide",
  "{service} in {city}: Everything Local Residents Need to Know",
  "Why {city} Residents Trust {business} for {service}",
];

const GENERATED_POST = `📍 **Bright Smile Dental — Austin, TX**

Did you know that 68% of Austin residents haven't visited a dentist in the past year? 😬

At Bright Smile Dental, we make dental care **simple, painless, and affordable** for the whole family.

✅ Same-week appointments available
✅ All major insurance accepted  
✅ Modern, anxiety-free environment
✅ Serving South Austin for 12+ years

📞 Call us today: (512) 555-0123
🌐 brightsmile.com
📍 1247 S Congress Ave, Austin TX

#AustinDentist #BrightSmileDental #DentalCare #AustinTX #FamilyDentist`;

const GENERATED_ARTICLE = `# Why Bright Smile Dental is Austin's Most Trusted Family Dentist

If you're searching for a **dentist in Austin, TX**, you've probably noticed there are dozens of options — so what makes Bright Smile Dental stand out?

## Serving South Austin Since 2012

Located on South Congress Avenue, Bright Smile Dental has been the go-to dental practice for Austin families for over a decade. Our team of experienced dentists combines modern technology with genuine care to deliver exceptional results.

## Comprehensive Services for Austin Residents

Whether you need a routine cleaning, dental implants, or a smile makeover, we offer:

- **Preventive Care** — cleanings, exams, and X-rays
- **Cosmetic Dentistry** — teeth whitening, veneers, bonding  
- **Restorative Care** — crowns, bridges, implants
- **Emergency Dental Services** — same-day appointments

## What Austin Patients Say

*"I've been going to Bright Smile for 5 years and they always make me feel comfortable. Best dentist in Austin!"* — Sarah M., South Austin

*"Finally found a dentist my kids actually like. The staff is amazing."* — James K., Buda

## Book Your Appointment Today

Ready to transform your smile? Austin residents can book online or call **(512) 555-0123**. We're accepting new patients and offer flexible payment plans.

**Bright Smile Dental** | 1247 S Congress Ave, Austin TX 78704`;

// ═══════════════════════════════════════════
// UTILITY COMPONENTS
// ═══════════════════════════════════════════

function Glass({ children, style = {}, onClick }) {
  return (
    <div onClick={onClick} style={{
      background: "rgba(13,21,38,0.7)",
      backdropFilter: "blur(16px)",
      border: `1px solid ${C.border}`,
      borderRadius: 16,
      ...style,
    }}>
      {children}
    </div>
  );
}

function Badge({ children, color = C.cyan }) {
  return (
    <span style={{
      display:"inline-flex", alignItems:"center", padding:"2px 10px",
      borderRadius:999, fontSize:10, fontWeight:700, letterSpacing:1,
      textTransform:"uppercase", color,
      background:`${color}18`, border:`1px solid ${color}30`,
    }}>{children}</span>
  );
}

function Pill({ val, max=100, color=C.cyan }) {
  const pct = Math.round((val/max)*100);
  return (
    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
      <div style={{ flex:1, height:5, borderRadius:999, background:"rgba(255,255,255,0.06)", overflow:"hidden" }}>
        <div style={{ width:`${pct}%`, height:"100%", borderRadius:999, background:`linear-gradient(90deg,${color},${color}88)`, transition:"width 1s ease" }} />
      </div>
      <span style={{ fontSize:12, fontWeight:600, color, minWidth:28, textAlign:"right" }}>{val}</span>
    </div>
  );
}

function ScoreArc({ score, size=140, label }) {
  const color = score>=80?C.green:score>=60?C.cyan:score>=40?C.amber:C.red;
  const sw = 10, r = (size-sw*2)/2;
  const circ = 2*Math.PI*r;
  const offset = circ - (score/100)*circ;
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
      <div style={{ position:"relative", width:size, height:size }}>
        <svg width={size} height={size} style={{ transform:"rotate(-90deg)" }}>
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth={sw} />
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={sw}
            strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
            style={{ filter:`drop-shadow(0 0 8px ${color}80)`, transition:"stroke-dashoffset 1.2s ease" }} />
        </svg>
        <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center" }}>
          <span style={{ fontSize: size>100?32:20, fontWeight:800, color, lineHeight:1 }}>{score}</span>
          <span style={{ fontSize:10, color:C.text3, marginTop:2 }}>/100</span>
        </div>
      </div>
      {label && <span style={{ fontSize:12, color:C.text2, fontWeight:500 }}>{label}</span>}
    </div>
  );
}

function Btn({ children, onClick, variant="primary", disabled, style={} }) {
  const base = { display:"inline-flex", alignItems:"center", gap:7, padding:"9px 18px", borderRadius:10, border:"none", cursor:disabled?"not-allowed":"pointer", fontSize:13, fontWeight:600, transition:"all 0.2s", opacity:disabled?0.5:1, ...style };
  const variants = {
    primary:   { background:`linear-gradient(135deg,${C.cyanD},${C.purpleD})`, color:"#fff", boxShadow:`0 4px 20px rgba(14,165,233,0.3)` },
    secondary: { background:"rgba(255,255,255,0.05)", color:C.text, border:`1px solid ${C.border2}` },
    ghost:     { background:"transparent", color:C.text2 },
    danger:    { background:"rgba(248,113,113,0.1)", color:C.red, border:"1px solid rgba(248,113,113,0.2)" },
  };
  return <button onClick={onClick} disabled={disabled} style={{ ...base, ...variants[variant] }}>{children}</button>;
}

function SevDot({ sev }) {
  const colors = { critical:C.red, high:C.amber, medium:C.cyan, low:C.text3 };
  return <span style={{ width:7, height:7, borderRadius:"50%", background:colors[sev]||C.text3, display:"inline-block", boxShadow:`0 0 6px ${colors[sev]||C.text3}80`, flexShrink:0 }} />;
}

function Loader() {
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"60px 0", gap:16 }}>
      <div style={{ width:40, height:40, borderRadius:"50%", border:`3px solid ${C.border}`, borderTop:`3px solid ${C.cyan}`, animation:"spin 0.9s linear infinite" }} />
      <span style={{ color:C.text3, fontSize:13 }}>AI is working...</span>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}} @keyframes fadeIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}} @keyframes pulse{0%,100%{opacity:0.4}50%{opacity:1}}`}</style>
    </div>
  );
}

function EmptyState({ icon, title, desc, action }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"60px 20px", textAlign:"center", gap:12 }}>
      <div style={{ fontSize:44, marginBottom:4 }}>{icon}</div>
      <div style={{ fontSize:16, fontWeight:600, color:C.text }}>{title}</div>
      <div style={{ fontSize:13, color:C.text3, maxWidth:300, lineHeight:1.6 }}>{desc}</div>
      {action}
    </div>
  );
}

// Typewriter effect
function TypeWriter({ text, speed=12 }) {
  const [shown, setShown] = useState("");
  useEffect(() => {
    setShown("");
    let i = 0;
    const t = setInterval(() => {
      setShown(text.slice(0,i));
      i++;
      if(i>text.length) clearInterval(t);
    }, speed);
    return ()=>clearInterval(t);
  }, [text]);
  return <span>{shown}<span style={{ animation:"pulse 1s infinite", color:C.cyan }}>|</span></span>;
}

// ═══════════════════════════════════════════
// SIDEBAR
// ═══════════════════════════════════════════
const NAV = [
  { id:"overview",    icon:"⬡", label:"Overview"       },
  { id:"audit",       icon:"◎", label:"SEO Audit"       },
  { id:"competitors", icon:"◈", label:"Competitors"     },
  { id:"keywords",    icon:"◆", label:"Keywords"        },
  { id:"blog",        icon:"✦", label:"AI Blog Writer"  },
  { id:"gbp",         icon:"◉", label:"GBP Posts"       },
  { id:"reviews",     icon:"◐", label:"Review Analyzer" },
  { id:"billing",     icon:"◇", label:"Billing"         },
];

function Sidebar({ page, setPage }) {
  return (
    <aside style={{
      width:224, flexShrink:0,
      background:"linear-gradient(180deg,#060d1a 0%,#04080f 100%)",
      borderRight:`1px solid ${C.border}`,
      display:"flex", flexDirection:"column",
      fontFamily:"'DM Sans',system-ui,sans-serif",
    }}>
      {/* Logo */}
      <div style={{ padding:"24px 20px 20px", borderBottom:`1px solid ${C.border}` }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{
            width:34, height:34, borderRadius:10,
            background:`linear-gradient(135deg,${C.cyanD},${C.purpleD})`,
            display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:18, boxShadow:`0 4px 16px rgba(14,165,233,0.4)`,
          }}>⬡</div>
          <div>
            <div style={{ fontSize:14, fontWeight:700, color:C.text, letterSpacing:-0.3 }}>RankFlow</div>
            <div style={{ fontSize:10, color:C.text3 }}>Local SEO AI</div>
          </div>
        </div>
      </div>

      {/* Business selector */}
      <div style={{ margin:"14px 12px", padding:"10px 12px", borderRadius:10, background:"rgba(56,189,248,0.06)", border:`1px solid ${C.border}`, cursor:"pointer" }}>
        <div style={{ fontSize:11, color:C.text3, marginBottom:3 }}>Active Business</div>
        <div style={{ fontSize:12, fontWeight:600, color:C.text, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{BUSINESS.name}</div>
        <div style={{ fontSize:10, color:C.cyan, marginTop:2 }}>{BUSINESS.city}</div>
      </div>

      {/* Nav */}
      <nav style={{ flex:1, padding:"4px 10px", overflowY:"auto" }}>
        {NAV.map(n => {
          const active = page===n.id;
          return (
            <div key={n.id} onClick={() => setPage(n.id)} style={{
              display:"flex", alignItems:"center", gap:10,
              padding:"9px 12px", borderRadius:10, margin:"2px 0",
              cursor:"pointer", transition:"all 0.15s",
              background: active?"rgba(56,189,248,0.1)":"transparent",
              border: active?`1px solid rgba(56,189,248,0.2)`:"1px solid transparent",
              color: active?C.cyan:C.text3,
              fontSize:13, fontWeight: active?600:400,
            }}>
              <span style={{ fontSize:15, opacity: active?1:0.5 }}>{n.icon}</span>
              {n.label}
              {active && <span style={{ marginLeft:"auto", width:5, height:5, borderRadius:"50%", background:C.cyan, boxShadow:`0 0 8px ${C.cyan}` }} />}
            </div>
          );
        })}
      </nav>

      {/* User */}
      <div style={{ padding:"12px", borderTop:`1px solid ${C.border}` }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 12px", borderRadius:10, background:"rgba(255,255,255,0.03)" }}>
          <div style={{ width:30, height:30, borderRadius:"50%", background:`linear-gradient(135deg,${C.cyanD},${C.purpleD})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, fontWeight:700, color:"#fff", flexShrink:0 }}>B</div>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ fontSize:12, fontWeight:600, color:C.text, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>Dr. Bright</div>
            <div style={{ fontSize:10, color:C.cyan }}>Pro Plan ✦</div>
          </div>
        </div>
      </div>
    </aside>
  );
}

// ═══════════════════════════════════════════
// TOPBAR
// ═══════════════════════════════════════════
function TopBar({ page }) {
  const titles = { overview:"Overview", audit:"SEO Audit", competitors:"Competitor Analysis", keywords:"Keyword Tracking", blog:"AI Blog Writer", gbp:"Google Business Posts", reviews:"Review Analyzer", billing:"Billing & Plans" };
  return (
    <div style={{
      height:60, borderBottom:`1px solid ${C.border}`,
      display:"flex", alignItems:"center", justifyContent:"space-between",
      padding:"0 28px", background:"rgba(4,8,15,0.8)", backdropFilter:"blur(12px)",
      position:"sticky", top:0, zIndex:10,
    }}>
      <h1 style={{ margin:0, fontSize:16, fontWeight:700, color:C.text, letterSpacing:-0.3 }}>{titles[page]}</h1>
      <div style={{ display:"flex", alignItems:"center", gap:10 }}>
        <div style={{ padding:"6px 14px", borderRadius:8, background:"rgba(255,255,255,0.04)", border:`1px solid ${C.border}`, fontSize:12, color:C.text3 }}>
          🔍 Search...
        </div>
        <div style={{ width:34, height:34, borderRadius:8, background:"rgba(255,255,255,0.04)", border:`1px solid ${C.border}`, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", position:"relative" }}>
          🔔
          <span style={{ position:"absolute", top:8, right:8, width:5, height:5, borderRadius:"50%", background:C.cyan, boxShadow:`0 0 6px ${C.cyan}` }} />
        </div>
        <Badge color={C.amber}>Pro</Badge>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// PAGE: OVERVIEW
// ═══════════════════════════════════════════
function PageOverview({ setPage }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:22 }}>
      {/* Welcome */}
      <Glass style={{ padding:"24px 28px", background:"linear-gradient(135deg,rgba(14,165,233,0.08),rgba(124,58,237,0.08))", border:`1px solid ${C.border2}` }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <div>
            <div style={{ fontSize:11, color:C.cyan, fontWeight:600, letterSpacing:2, textTransform:"uppercase", marginBottom:6 }}>Welcome back</div>
            <h2 style={{ margin:0, fontSize:22, fontWeight:800, color:C.text, letterSpacing:-0.5 }}>{BUSINESS.name}</h2>
            <p style={{ margin:"6px 0 0", fontSize:13, color:C.text2 }}>{BUSINESS.city} · {BUSINESS.category} · Last updated 2h ago</p>
          </div>
          <ScoreArc score={AUDIT.overall} size={110} label="SEO Score" />
        </div>
      </Glass>

      {/* Stats row */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14 }}>
        {[
          { label:"Organic Traffic",  val:"890/mo",  icon:"📈", trend:"+23%",   color:C.green  },
          { label:"Avg. Keyword Rank",val:"#8.2",    icon:"🎯", trend:"+4 pos", color:C.cyan   },
          { label:"Google Reviews",   val:"134",     icon:"⭐", trend:"+12",    color:C.amber  },
          { label:"Competitor Gap",   val:"−18 pts", icon:"⚡", trend:"Close!", color:C.purple },
        ].map((s,i) => (
          <Glass key={i} style={{ padding:"18px 20px" }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:10 }}>
              <span style={{ fontSize:20 }}>{s.icon}</span>
              <Badge color={C.green}>{s.trend}</Badge>
            </div>
            <div style={{ fontSize:24, fontWeight:800, color:s.color, letterSpacing:-1 }}>{s.val}</div>
            <div style={{ fontSize:11, color:C.text3, marginTop:4 }}>{s.label}</div>
          </Glass>
        ))}
      </div>

      {/* Charts */}
      <div style={{ display:"grid", gridTemplateColumns:"1.4fr 1fr", gap:16 }}>
        {/* Traffic chart */}
        <Glass style={{ padding:"20px 22px" }}>
          <div style={{ fontSize:13, fontWeight:600, color:C.text, marginBottom:18 }}>Organic Traffic (6 months)</div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={TRAFFIC_DATA}>
              <defs>
                <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"   stopColor={C.cyan}   stopOpacity={0.3} />
                  <stop offset="95%"  stopColor={C.cyan}   stopOpacity={0}   />
                </linearGradient>
                <linearGradient id="lg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"   stopColor={C.purple} stopOpacity={0.3} />
                  <stop offset="95%"  stopColor={C.purple} stopOpacity={0}   />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="m" tick={{ fill:C.text3, fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:C.text3, fontSize:11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background:C.bg2, border:`1px solid ${C.border}`, borderRadius:8, color:C.text, fontSize:12 }} />
              <Area type="monotone" dataKey="organic" stroke={C.cyan}   fill="url(#cg)" strokeWidth={2} name="Organic" />
              <Area type="monotone" dataKey="local"   stroke={C.purple} fill="url(#lg)" strokeWidth={2} name="Local" />
            </AreaChart>
          </ResponsiveContainer>
        </Glass>

        {/* Radar */}
        <Glass style={{ padding:"20px 22px" }}>
          <div style={{ fontSize:13, fontWeight:600, color:C.text, marginBottom:4 }}>SEO Health Radar</div>
          <ResponsiveContainer width="100%" height={194}>
            <RadarChart data={RADAR_DATA}>
              <PolarGrid stroke="rgba(255,255,255,0.06)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill:C.text3, fontSize:10 }} />
              <PolarRadiusAxis domain={[0,100]} tick={false} axisLine={false} />
              <Radar name="Score" dataKey="A" stroke={C.cyan} fill={C.cyan} fillOpacity={0.15} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </Glass>
      </div>

      {/* Quick actions */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14 }}>
        {[
          { icon:"◎", label:"Run SEO Audit",       desc:"Full website analysis",        page:"audit",       color:C.cyan   },
          { icon:"✦", label:"Generate Blog Post",   desc:"AI-written local content",     page:"blog",        color:C.purple },
          { icon:"◉", label:"Create GBP Post",      desc:"Boost Google Maps visibility", page:"gbp",         color:C.green  },
        ].map((a,i) => (
          <Glass key={i} onClick={() => setPage(a.page)} style={{ padding:"18px 20px", cursor:"pointer", transition:"all 0.2s", background:"rgba(13,21,38,0.5)" }}>
            <div style={{ fontSize:28, marginBottom:10, color:a.color }}>{a.icon}</div>
            <div style={{ fontSize:13, fontWeight:600, color:C.text }}>{a.label}</div>
            <div style={{ fontSize:11, color:C.text3, marginTop:4 }}>{a.desc}</div>
          </Glass>
        ))}
      </div>

      {/* Top issues preview */}
      <Glass style={{ padding:"20px 22px" }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16 }}>
          <div style={{ fontSize:13, fontWeight:600, color:C.text }}>Top Issues to Fix</div>
          <Btn onClick={() => setPage("audit")} variant="ghost" style={{ fontSize:11 }}>View all →</Btn>
        </div>
        {AUDIT.issues.slice(0,3).map((issue,i) => (
          <div key={i} style={{ display:"flex", alignItems:"flex-start", gap:12, padding:"12px 0", borderBottom:i<2?`1px solid ${C.border}`:"none" }}>
            <SevDot sev={issue.sev} />
            <div style={{ flex:1 }}>
              <div style={{ fontSize:13, fontWeight:500, color:C.text }}>{issue.title}</div>
              <div style={{ fontSize:11, color:C.text3, marginTop:2 }}>{issue.desc}</div>
            </div>
            <Badge color={issue.sev==="critical"?C.red:issue.sev==="high"?C.amber:issue.sev==="medium"?C.cyan:C.text3}>{issue.sev}</Badge>
          </div>
        ))}
      </Glass>
    </div>
  );
}

// ═══════════════════════════════════════════
// PAGE: SEO AUDIT
// ═══════════════════════════════════════════
function PageAudit() {
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(true);
  const [url, setUrl] = useState("https://brightsmile.com");
  const [expanded, setExpanded] = useState(null);

  function runAudit() {
    setRunning(true); setDone(false);
    setTimeout(() => { setRunning(false); setDone(true); }, 3200);
  }

  const scores = [
    { label:"Overall",  val:AUDIT.overall, color:C.cyan   },
    { label:"Speed",    val:AUDIT.speed,   color:C.amber  },
    { label:"Mobile",   val:AUDIT.mobile,  color:C.green  },
    { label:"Meta SEO", val:AUDIT.meta,    color:C.red    },
    { label:"Schema",   val:AUDIT.schema,  color:C.purple },
    { label:"GBP",      val:AUDIT.gbp,     color:C.cyan   },
  ];

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
      {/* Run audit bar */}
      <Glass style={{ padding:"18px 22px" }}>
        <div style={{ display:"flex", gap:12, alignItems:"center" }}>
          <input value={url} onChange={e=>setUrl(e.target.value)} style={{
            flex:1, padding:"10px 14px", background:"rgba(255,255,255,0.04)",
            border:`1px solid ${C.border}`, borderRadius:10, color:C.text,
            fontSize:13, outline:"none",
          }} />
          <Btn onClick={runAudit} disabled={running}>
            {running ? "⏳ Analyzing..." : "▶ Run Full Audit"}
          </Btn>
        </div>
        {running && (
          <div style={{ marginTop:14, display:"flex", flexDirection:"column", gap:8 }}>
            {["Crawling page structure...","Checking meta tags and schema...","Testing mobile & speed...","Analyzing local citations...","Generating AI recommendations..."].map((s,i) => (
              <div key={i} style={{ display:"flex", alignItems:"center", gap:10, fontSize:12, color:C.text3 }}>
                <div style={{ width:6, height:6, borderRadius:"50%", background:C.cyan, animation:"pulse 1s infinite", animationDelay:`${i*0.2}s` }} />
                {s}
              </div>
            ))}
          </div>
        )}
      </Glass>

      {done && (
        <>
          {/* Scores */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(6,1fr)", gap:12 }}>
            {scores.map((s,i) => (
              <Glass key={i} style={{ padding:"16px 12px", textAlign:"center" }}>
                <ScoreArc score={s.val} size={70} />
                <div style={{ fontSize:11, color:C.text2, marginTop:8, fontWeight:500 }}>{s.label}</div>
              </Glass>
            ))}
          </div>

          {/* Meta data */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
            {[
              { label:"Title Tag",        val:`Bright Smile Dental | Austin TX Dentist`, chars:47, good:true  },
              { label:"Meta Description", val:`Professional dental care in Austin.`,      chars:38, good:false },
            ].map((m,i) => (
              <Glass key={i} style={{ padding:"16px 18px" }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
                  <span style={{ fontSize:11, fontWeight:700, color:C.text3, textTransform:"uppercase", letterSpacing:1 }}>{m.label}</span>
                  <Badge color={m.good?C.green:C.red}>{m.chars} chars</Badge>
                </div>
                <div style={{ fontSize:13, color:C.text, fontStyle:"italic", lineHeight:1.5 }}>"{m.val}"</div>
                {!m.good && <div style={{ fontSize:11, color:C.amber, marginTop:8 }}>⚠️ Too short — needs 150–160 chars</div>}
              </Glass>
            ))}
          </div>

          {/* Issues */}
          <Glass style={{ overflow:"hidden" }}>
            <div style={{ padding:"16px 22px", borderBottom:`1px solid ${C.border}`, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <div style={{ fontSize:14, fontWeight:600, color:C.text }}>Issues Found ({AUDIT.issues.length})</div>
              <div style={{ display:"flex", gap:8 }}>
                {[["critical","2",C.red],["high","1",C.amber],["medium","2",C.cyan],["low","1",C.text3]].map(([l,n,c]) => (
                  <Badge key={l} color={c}>{n} {l}</Badge>
                ))}
              </div>
            </div>
            {AUDIT.issues.map((issue,i) => (
              <div key={i} onClick={() => setExpanded(expanded===i?null:i)} style={{
                padding:"14px 22px", borderBottom: i<AUDIT.issues.length-1?`1px solid ${C.border}`:"none",
                cursor:"pointer", background:expanded===i?"rgba(56,189,248,0.04)":"transparent",
                transition:"background 0.15s",
              }}>
                <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                  <SevDot sev={issue.sev} />
                  <span style={{ flex:1, fontSize:13, fontWeight:500, color:C.text }}>{issue.title}</span>
                  <Badge color={issue.sev==="critical"?C.red:issue.sev==="high"?C.amber:issue.sev==="medium"?C.cyan:C.text3}>{issue.sev}</Badge>
                  <span style={{ color:C.text3, fontSize:12 }}>{expanded===i?"▲":"▼"}</span>
                </div>
                {expanded===i && (
                  <div style={{ marginTop:12, paddingLeft:20 }}>
                    <div style={{ fontSize:12, color:C.text2, lineHeight:1.6, marginBottom:10 }}>{issue.desc}</div>
                    <div style={{ padding:"10px 14px", borderRadius:8, background:"rgba(52,211,153,0.06)", border:"1px solid rgba(52,211,153,0.2)", fontSize:12, color:C.green }}>
                      💡 <strong>Fix:</strong> {issue.fix}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </Glass>

          {/* Score bars */}
          <Glass style={{ padding:"20px 22px" }}>
            <div style={{ fontSize:13, fontWeight:600, color:C.text, marginBottom:16 }}>Detailed Score Breakdown</div>
            <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
              {[
                ["Title Tag Optimization",   72, C.cyan  ],
                ["Meta Description Quality", 45, C.red   ],
                ["Page Speed (Mobile)",      58, C.amber ],
                ["Schema Markup",            30, C.red   ],
                ["Mobile Friendliness",      84, C.green ],
                ["Google Business Profile",  62, C.amber ],
                ["Local Citations (NAP)",    55, C.amber ],
                ["Internal Linking",         78, C.cyan  ],
              ].map(([l,v,c],i) => (
                <div key={i}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                    <span style={{ fontSize:12, color:C.text2 }}>{l}</span>
                  </div>
                  <Pill val={v} color={c} />
                </div>
              ))}
            </div>
          </Glass>
        </>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════
// PAGE: COMPETITORS
// ═══════════════════════════════════════════
function PageCompetitors() {
  const [selected, setSelected] = useState(null);

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
      {/* Summary */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14 }}>
        {[
          { label:"Competitors Tracked", val:"5",    color:C.cyan   },
          { label:"Your Rank in Area",   val:"#4",   color:C.amber  },
          { label:"Review Gap (Top)",    val:"−353", color:C.red    },
          { label:"Backlink Gap",        val:"−253", color:C.purple },
        ].map((s,i) => (
          <Glass key={i} style={{ padding:"18px 20px" }}>
            <div style={{ fontSize:26, fontWeight:800, color:s.color, letterSpacing:-1 }}>{s.val}</div>
            <div style={{ fontSize:11, color:C.text3, marginTop:4 }}>{s.label}</div>
          </Glass>
        ))}
      </div>

      {/* Chart */}
      <Glass style={{ padding:"20px 22px" }}>
        <div style={{ fontSize:13, fontWeight:600, color:C.text, marginBottom:16 }}>Review Count Comparison</div>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={COMPETITORS} barSize={28}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="name" tick={{ fill:C.text3, fontSize:10 }} axisLine={false} tickLine={false}
              tickFormatter={v => v.split(" ").slice(0,2).join(" ")} />
            <YAxis tick={{ fill:C.text3, fontSize:11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background:C.bg2, border:`1px solid ${C.border}`, borderRadius:8, color:C.text, fontSize:12 }} />
            <Bar dataKey="reviews" radius={[5,5,0,0]} name="Reviews"
              fill={C.cyan}
              label={{ position:"top", fill:C.text3, fontSize:10 }} />
          </BarChart>
        </ResponsiveContainer>
      </Glass>

      {/* Competitor table */}
      <Glass style={{ overflow:"hidden" }}>
        <div style={{ display:"grid", gridTemplateColumns:"40px 1.6fr 70px 80px 70px 80px 60px", padding:"10px 20px", borderBottom:`1px solid ${C.border}` }}>
          {["#","Business","Score","Reviews","Rating","Backlinks","Trend"].map(h => (
            <span key={h} style={{ fontSize:10, fontWeight:700, color:C.text3, textTransform:"uppercase", letterSpacing:1 }}>{h}</span>
          ))}
        </div>
        {COMPETITORS.map((c,i) => (
          <div key={c.name} onClick={() => setSelected(selected===i?null:i)} style={{
            display:"grid", gridTemplateColumns:"40px 1.6fr 70px 80px 70px 80px 60px",
            padding:"14px 20px", borderBottom: i<COMPETITORS.length-1?`1px solid ${C.border}`:"none",
            alignItems:"center", cursor:"pointer",
            background: c.isUs?"rgba(56,189,248,0.05)": selected===i?"rgba(255,255,255,0.02)":"transparent",
            transition:"background 0.15s",
          }}>
            <span style={{ fontSize:13, color:C.text3, fontFamily:"monospace" }}>#{i+1}</span>
            <div>
              <div style={{ fontSize:13, fontWeight:c.isUs?700:500, color:c.isUs?C.cyan:C.text }}>
                {c.name} {c.isUs && <Badge color={C.cyan}>You</Badge>}
              </div>
              <div style={{ fontSize:11, color:C.text3 }}>{c.domain}</div>
            </div>
            <div style={{ fontSize:13, fontWeight:700, color: c.score>=80?C.green:c.score>=60?C.cyan:C.amber }}>{c.score}</div>
            <div style={{ fontSize:13, color:C.text }}>{c.reviews}</div>
            <div style={{ fontSize:13, color:C.amber }}>★ {c.rating}</div>
            <div style={{ fontSize:13, color:C.text }}>{c.backlinks}</div>
            <div style={{ fontSize:16, color:c.trend==="up"?C.green:c.trend==="down"?C.red:C.text3 }}>
              {c.trend==="up"?"↑":c.trend==="down"?"↓":"→"}
            </div>
          </div>
        ))}
      </Glass>

      {/* Keyword ranking chart */}
      <Glass style={{ padding:"20px 22px" }}>
        <div style={{ fontSize:13, fontWeight:600, color:C.text, marginBottom:16 }}>Your Ranking Trend (6 months)</div>
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={TREND_DATA}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="m" tick={{ fill:C.text3, fontSize:11 }} axisLine={false} tickLine={false} />
            <YAxis reversed domain={[1,14]} tick={{ fill:C.text3, fontSize:11 }} axisLine={false} tickLine={false} tickFormatter={v=>`#${v}`} />
            <Tooltip contentStyle={{ background:C.bg2, border:`1px solid ${C.border}`, borderRadius:8, color:C.text, fontSize:12 }} formatter={v=>[`#${v}`,"Rank"]} />
            <Line type="monotone" dataKey="rank" stroke={C.cyan} strokeWidth={2.5} dot={{ fill:C.cyan, r:4 }} activeDot={{ r:6, boxShadow:`0 0 10px ${C.cyan}` }} />
          </LineChart>
        </ResponsiveContainer>
      </Glass>
    </div>
  );
}

// ═══════════════════════════════════════════
// PAGE: KEYWORDS
// ═══════════════════════════════════════════
function PageKeywords() {
  const [selected, setSelected] = useState(null);
  const top10 = KEYWORDS.filter(k=>k.pos<=10).length;
  const top3  = KEYWORDS.filter(k=>k.pos<=3).length;
  const avg   = Math.round(KEYWORDS.reduce((s,k)=>s+k.pos,0)/KEYWORDS.length);

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14 }}>
        {[
          { label:"Keywords Tracked",  val:KEYWORDS.length, color:C.cyan   },
          { label:"Top 3 Positions",   val:top3,            color:C.amber  },
          { label:"Top 10 Positions",  val:top10,           color:C.green  },
          { label:"Average Position",  val:`#${avg}`,       color:C.purple },
        ].map((s,i) => (
          <Glass key={i} style={{ padding:"18px 20px" }}>
            <div style={{ fontSize:26, fontWeight:800, color:s.color }}>{s.val}</div>
            <div style={{ fontSize:11, color:C.text3, marginTop:4 }}>{s.label}</div>
          </Glass>
        ))}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 320px", gap:18 }}>
        {/* Table */}
        <Glass style={{ overflow:"hidden" }}>
          <div style={{ display:"grid", gridTemplateColumns:"52px 1fr 70px 80px 55px 60px", padding:"10px 18px", borderBottom:`1px solid ${C.border}` }}>
            {["Rank","Keyword","Volume","KD","Trend","Change"].map(h => (
              <span key={h} style={{ fontSize:10, fontWeight:700, color:C.text3, textTransform:"uppercase", letterSpacing:1 }}>{h}</span>
            ))}
          </div>
          {KEYWORDS.map((k,i) => {
            const posColor = k.pos<=3?C.amber:k.pos<=10?C.green:C.text2;
            return (
              <div key={k.kw} onClick={() => setSelected(selected===i?null:i)} style={{
                display:"grid", gridTemplateColumns:"52px 1fr 70px 80px 55px 60px",
                padding:"13px 18px", borderBottom: i<KEYWORDS.length-1?`1px solid ${C.border}`:"none",
                alignItems:"center", cursor:"pointer",
                background: selected===i?"rgba(56,189,248,0.05)":"transparent",
                borderLeft: selected===i?`3px solid ${C.cyan}`:"3px solid transparent",
                transition:"all 0.15s",
              }}>
                <div style={{ width:36, height:36, borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, fontWeight:700, background:k.pos<=3?"rgba(251,191,36,0.12)":k.pos<=10?"rgba(52,211,153,0.12)":"rgba(255,255,255,0.04)", color:posColor }}>#{k.pos}</div>
                <div>
                  <div style={{ fontSize:13, color:C.text, fontWeight:500 }}>{k.kw}</div>
                  <div style={{ fontSize:10, color:C.text3, marginTop:2 }}>
                    <span style={{ color:k.diff<=35?C.green:k.diff<=55?C.amber:C.red }}>{k.diff<=35?"Easy":k.diff<=55?"Medium":"Hard"}</span>
                  </div>
                </div>
                <span style={{ fontSize:12, color:C.text2 }}>{k.vol.toLocaleString()}</span>
                <span style={{ fontSize:12, color:C.text2 }}>{k.diff}</span>
                <span style={{ fontSize:15, color:k.trend==="up"?C.green:k.trend==="down"?C.red:C.text3 }}>{k.trend==="up"?"↑":k.trend==="down"?"↓":"→"}</span>
                <span style={{ fontSize:12, color:k.change<0?C.green:k.change>0?C.red:C.text3, fontWeight:600 }}>{k.change<0?k.change:k.change>0?`+${k.change}`:"-"}</span>
              </div>
            );
          })}
        </Glass>

        {/* Detail + tips */}
        {selected !== null ? (
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            <Glass style={{ padding:"18px" }}>
              <div style={{ fontSize:13, fontWeight:600, color:C.text, marginBottom:12 }}>{KEYWORDS[selected].kw}</div>
              <ResponsiveContainer width="100%" height={130}>
                <LineChart data={TREND_DATA}>
                  <XAxis dataKey="m" tick={{ fill:C.text3, fontSize:10 }} axisLine={false} tickLine={false} />
                  <YAxis reversed domain={[1,18]} tick={{ fill:C.text3, fontSize:10 }} axisLine={false} tickLine={false} tickFormatter={v=>`#${v}`} />
                  <Tooltip contentStyle={{ background:C.bg2, border:`1px solid ${C.border}`, borderRadius:8, color:C.text, fontSize:11 }} formatter={v=>[`#${v}`,"Position"]} />
                  <Line type="monotone" dataKey="rank" stroke={C.cyan} strokeWidth={2} dot={{ fill:C.cyan, r:3 }} />
                </LineChart>
              </ResponsiveContainer>
            </Glass>
            <Glass style={{ padding:"16px 18px" }}>
              <div style={{ fontSize:11, fontWeight:700, color:C.text3, textTransform:"uppercase", letterSpacing:1, marginBottom:12 }}>Optimization Tips</div>
              {[
                "Add keyword to H1 heading and title tag",
                "Create dedicated service page for this term",
                "Include keyword in Google Business description",
                "Build local citations mentioning this service",
              ].map((t,i) => (
                <div key={i} style={{ fontSize:12, color:C.text2, padding:"7px 0", borderBottom:i<3?`1px solid ${C.border}`:"none", lineHeight:1.5 }}>
                  <span style={{ color:C.cyan, marginRight:8 }}>→</span>{t}
                </div>
              ))}
            </Glass>
          </div>
        ) : (
          <Glass style={{ display:"flex", alignItems:"center", justifyContent:"center" }}>
            <EmptyState icon="◆" title="Select a keyword" desc="Click any keyword to see its ranking trend and optimization tips" />
          </Glass>
        )}
      </div>

      {/* Opportunities */}
      <Glass style={{ padding:"20px 22px" }}>
        <div style={{ fontSize:13, fontWeight:600, color:C.text, marginBottom:14 }}>🎯 Quick Win Opportunities (Positions #11–20)</div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10 }}>
          {KEYWORDS.filter(k=>k.pos>10&&k.pos<=20).map(k => (
            <div key={k.kw} style={{ padding:"14px", borderRadius:10, background:"rgba(251,191,36,0.05)", border:"1px solid rgba(251,191,36,0.15)" }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
                <Badge color={C.amber}>#{k.pos} → Page 1</Badge>
                <span style={{ fontSize:10, color:C.text3 }}>{k.vol.toLocaleString()}/mo</span>
              </div>
              <div style={{ fontSize:13, fontWeight:600, color:C.text }}>{k.kw}</div>
              <div style={{ fontSize:11, color:C.text3, marginTop:4 }}>Small content push → big ranking jump</div>
            </div>
          ))}
        </div>
      </Glass>
    </div>
  );
}

// ═══════════════════════════════════════════
// PAGE: AI BLOG WRITER
// ═══════════════════════════════════════════
function PageBlog() {
  const [step, setStep] = useState("form"); // form | generating | done
  const [form, setForm] = useState({ type:"article", keyword:"dentist austin tx", tone:"professional", length:"800", location:"Austin, TX", service:"Dental Implants" });
  const [copied, setCopied] = useState(false);

  function generate() {
    setStep("generating");
    setTimeout(() => setStep("done"), 3500);
  }

  function copy() {
    navigator.clipboard?.writeText(GENERATED_ARTICLE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div style={{ display:"grid", gridTemplateColumns: step==="done"?"1fr 1fr":"400px 1fr", gap:20, alignItems:"start" }}>
      {/* Form */}
      <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
        <Glass style={{ padding:"22px" }}>
          <div style={{ fontSize:14, fontWeight:600, color:C.text, marginBottom:18 }}>✦ AI Content Generator</div>

          {[
            { label:"Content Type", key:"type", type:"select", options:["article","service-page","faq","geo-landing","how-to"] },
            { label:"Target Keyword", key:"keyword", type:"text", placeholder:"dentist austin tx" },
            { label:"Service Focus",  key:"service",  type:"text", placeholder:"Dental Implants" },
            { label:"Location",       key:"location", type:"text", placeholder:"Austin, TX" },
            { label:"Tone",          key:"tone",   type:"select", options:["professional","friendly","authoritative","casual"] },
            { label:"Word Count",    key:"length", type:"select", options:["400","600","800","1200","1500"] },
          ].map(f => (
            <div key={f.key} style={{ marginBottom:14 }}>
              <label style={{ fontSize:11, fontWeight:600, color:C.text3, textTransform:"uppercase", letterSpacing:1, display:"block", marginBottom:6 }}>{f.label}</label>
              {f.type==="select" ? (
                <select value={form[f.key]} onChange={e => setForm({...form,[f.key]:e.target.value})} style={{
                  width:"100%", padding:"9px 12px", background:"rgba(255,255,255,0.04)",
                  border:`1px solid ${C.border}`, borderRadius:8, color:C.text, fontSize:13, outline:"none",
                }}>
                  {f.options.map(o => <option key={o} value={o} style={{ background:C.bg2 }}>{o}</option>)}
                </select>
              ) : (
                <input value={form[f.key]} onChange={e => setForm({...form,[f.key]:e.target.value})} placeholder={f.placeholder} style={{
                  width:"100%", padding:"9px 12px", background:"rgba(255,255,255,0.04)",
                  border:`1px solid ${C.border}`, borderRadius:8, color:C.text, fontSize:13, outline:"none", boxSizing:"border-box",
                }} />
              )}
            </div>
          ))}

          <Btn onClick={generate} disabled={step==="generating"} style={{ width:"100%", justifyContent:"center", padding:"11px" }}>
            {step==="generating" ? "⏳ Generating..." : "✦ Generate Article"}
          </Btn>
        </Glass>

        {/* Templates */}
        <Glass style={{ padding:"18px 20px" }}>
          <div style={{ fontSize:12, fontWeight:600, color:C.text3, marginBottom:12, textTransform:"uppercase", letterSpacing:1 }}>Content Templates</div>
          {AI_BLOG_TEMPLATES.map((t,i) => (
            <div key={i} style={{ fontSize:12, color:C.text2, padding:"8px 0", borderBottom:i<AI_BLOG_TEMPLATES.length-1?`1px solid ${C.border}`:"none", cursor:"pointer", lineHeight:1.4 }}
              onClick={() => setForm({...form, type:"article"})}>
              <span style={{ color:C.cyan, marginRight:6 }}>→</span>
              {t.replace("{city}","Austin, TX").replace("{category}","Dentist").replace("{business}","Bright Smile Dental").replace("{service}","Dental Implants")}
            </div>
          ))}
        </Glass>
      </div>

      {/* Output */}
      <div>
        {step==="form" && (
          <Glass style={{ height:400, display:"flex", alignItems:"center", justifyContent:"center" }}>
            <EmptyState icon="✦" title="AI Blog Writer" desc="Configure your article settings on the left and click Generate to create SEO-optimized local content." />
          </Glass>
        )}
        {step==="generating" && <Glass style={{ height:400 }}><Loader /></Glass>}
        {step==="done" && (
          <Glass style={{ overflow:"hidden" }}>
            <div style={{ padding:"14px 20px", borderBottom:`1px solid ${C.border}`, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
              <div style={{ display:"flex", gap:8 }}>
                <Badge color={C.green}>1,247 words</Badge>
                <Badge color={C.cyan}>SEO optimized</Badge>
                <Badge color={C.purple}>Local content</Badge>
              </div>
              <div style={{ display:"flex", gap:8 }}>
                <Btn onClick={generate} variant="secondary" style={{ fontSize:12 }}>🔄 Regenerate</Btn>
                <Btn onClick={copy} style={{ fontSize:12 }}>{copied ? "✅ Copied!" : "📋 Copy"}</Btn>
              </div>
            </div>
            <div style={{ padding:"22px 24px", maxHeight:520, overflowY:"auto" }}>
              <div style={{ fontSize:13, color:C.text2, lineHeight:1.8, fontFamily:"Georgia,serif", animation:"fadeIn 0.5s ease" }}>
                {GENERATED_ARTICLE.split("\n").map((line,i) => {
                  if(line.startsWith("# ")) return <h1 key={i} style={{ fontSize:18, fontWeight:800, color:C.text, margin:"0 0 16px", letterSpacing:-0.5 }}>{line.slice(2)}</h1>;
                  if(line.startsWith("## ")) return <h2 key={i} style={{ fontSize:15, fontWeight:700, color:C.cyan, margin:"20px 0 10px" }}>{line.slice(3)}</h2>;
                  if(line.startsWith("- ")) return <div key={i} style={{ padding:"3px 0 3px 16px", borderLeft:`2px solid ${C.border2}`, marginBottom:4, fontSize:13, color:C.text2 }}>{line.slice(2)}</div>;
                  if(line.startsWith("*")) return <div key={i} style={{ padding:"8px 12px", borderRadius:6, background:"rgba(56,189,248,0.05)", borderLeft:`3px solid ${C.cyan}`, margin:"8px 0", fontSize:12, color:C.text2, fontStyle:"italic" }}>{line.replace(/\*/g,"")}</div>;
                  if(line.trim()==="") return <div key={i} style={{ height:10 }} />;
                  return <p key={i} style={{ margin:"0 0 10px", fontSize:13, color:C.text2, lineHeight:1.8 }} dangerouslySetInnerHTML={{ __html:line.replace(/\*\*(.*?)\*\*/g,"<strong style='color:#e2e8f0'>$1</strong>") }} />;
                })}
              </div>
            </div>
          </Glass>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// PAGE: GBP POSTS
// ═══════════════════════════════════════════
function PageGBP() {
  const [postType, setPostType] = useState("promotion");
  const [generating, setGenerating] = useState(false);
  const [done, setDone] = useState(false);
  const [scheduled, setScheduled] = useState([]);

  const types = [
    { id:"promotion", label:"📢 Promotion",   desc:"Special offers & deals"     },
    { id:"update",    label:"📰 Update",       desc:"News & announcements"       },
    { id:"event",     label:"📅 Event",        desc:"Upcoming events"            },
    { id:"seasonal",  label:"🌟 Seasonal",     desc:"Holiday & seasonal content" },
  ];

  function generate() {
    setGenerating(true); setDone(false);
    setTimeout(() => { setGenerating(false); setDone(true); }, 2500);
  }

  function schedule() {
    setScheduled(prev => [...prev, { type:postType, preview:GENERATED_POST.slice(0,60)+"...", date:"Tomorrow 9:00 AM" }]);
    setDone(false);
  }

  return (
    <div style={{ display:"grid", gridTemplateColumns:"360px 1fr", gap:20, alignItems:"start" }}>
      {/* Controls */}
      <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
        <Glass style={{ padding:"20px" }}>
          <div style={{ fontSize:14, fontWeight:600, color:C.text, marginBottom:16 }}>◉ Google Business Post</div>

          <div style={{ fontSize:11, fontWeight:700, color:C.text3, textTransform:"uppercase", letterSpacing:1, marginBottom:10 }}>Post Type</div>
          <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:18 }}>
            {types.map(t => (
              <div key={t.id} onClick={() => setPostType(t.id)} style={{
                padding:"10px 14px", borderRadius:10, cursor:"pointer", transition:"all 0.15s",
                background: postType===t.id?"rgba(56,189,248,0.08)":"rgba(255,255,255,0.02)",
                border:`1px solid ${postType===t.id?C.border2:C.border}`,
              }}>
                <div style={{ fontSize:13, fontWeight:postType===t.id?600:400, color:postType===t.id?C.cyan:C.text }}>{t.label}</div>
                <div style={{ fontSize:11, color:C.text3 }}>{t.desc}</div>
              </div>
            ))}
          </div>

          {[
            { label:"CTA Button", val:"Book Now" },
            { label:"Offer Detail", val:"20% off teeth whitening this month" },
          ].map(f => (
            <div key={f.label} style={{ marginBottom:12 }}>
              <label style={{ fontSize:11, fontWeight:700, color:C.text3, textTransform:"uppercase", letterSpacing:1, display:"block", marginBottom:5 }}>{f.label}</label>
              <input defaultValue={f.val} style={{ width:"100%", padding:"9px 12px", background:"rgba(255,255,255,0.04)", border:`1px solid ${C.border}`, borderRadius:8, color:C.text, fontSize:13, outline:"none", boxSizing:"border-box" }} />
            </div>
          ))}

          <Btn onClick={generate} disabled={generating} style={{ width:"100%", justifyContent:"center" }}>
            {generating ? "⏳ Generating..." : "◉ Generate Post"}
          </Btn>
        </Glass>

        {/* Scheduled */}
        {scheduled.length > 0 && (
          <Glass style={{ padding:"18px 20px" }}>
            <div style={{ fontSize:12, fontWeight:700, color:C.text3, textTransform:"uppercase", letterSpacing:1, marginBottom:12 }}>Scheduled Posts</div>
            {scheduled.map((p,i) => (
              <div key={i} style={{ padding:"10px 12px", borderRadius:8, background:"rgba(52,211,153,0.05)", border:"1px solid rgba(52,211,153,0.15)", marginBottom:8 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                  <Badge color={C.green}>{p.type}</Badge>
                  <span style={{ fontSize:10, color:C.text3 }}>{p.date}</span>
                </div>
                <div style={{ fontSize:11, color:C.text2 }}>{p.preview}</div>
              </div>
            ))}
          </Glass>
        )}
      </div>

      {/* Preview */}
      <div>
        {!done && !generating && (
          <Glass style={{ height:360, display:"flex", alignItems:"center", justifyContent:"center" }}>
            <EmptyState icon="◉" title="GBP Post Generator" desc="Select post type and click Generate to create an AI-optimized Google Business Profile post." />
          </Glass>
        )}
        {generating && <Glass style={{ height:360 }}><Loader /></Glass>}
        {done && (
          <Glass style={{ overflow:"hidden" }}>
            <div style={{ padding:"14px 20px", borderBottom:`1px solid ${C.border}`, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
              <div style={{ display:"flex", gap:8 }}>
                <Badge color={C.green}>GBP Ready</Badge>
                <Badge color={C.cyan}>{GENERATED_POST.length} chars</Badge>
              </div>
              <div style={{ display:"flex", gap:8 }}>
                <Btn onClick={() => setDone(false)} variant="secondary" style={{ fontSize:12 }}>🔄 Regenerate</Btn>
                <Btn onClick={schedule} style={{ fontSize:12 }}>📅 Schedule Post</Btn>
              </div>
            </div>

            {/* Google preview mockup */}
            <div style={{ padding:"24px" }}>
              <div style={{ background:"#fff", borderRadius:12, padding:"20px", maxWidth:480, margin:"0 auto", boxShadow:"0 8px 32px rgba(0,0,0,0.4)" }}>
                {/* GBP header */}
                <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:14, paddingBottom:14, borderBottom:"1px solid #eee" }}>
                  <div style={{ width:40, height:40, borderRadius:"50%", background:"linear-gradient(135deg,#0ea5e9,#7c3aed)", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontWeight:700, fontSize:16 }}>B</div>
                  <div>
                    <div style={{ fontSize:13, fontWeight:700, color:"#1a1a1a" }}>Bright Smile Dental</div>
                    <div style={{ fontSize:11, color:"#666" }}>📍 Austin, TX · Just now</div>
                  </div>
                </div>
                {/* Post content */}
                <div style={{ fontSize:12, color:"#333", lineHeight:1.7, whiteSpace:"pre-wrap", fontFamily:"system-ui" }}>
                  {GENERATED_POST.replace(/\*\*/g,"")}
                </div>
                {/* CTA */}
                <div style={{ marginTop:16, padding:"10px 0", borderTop:"1px solid #eee", display:"flex", gap:10 }}>
                  <div style={{ padding:"8px 20px", borderRadius:6, background:"#1a73e8", color:"#fff", fontSize:13, fontWeight:600, cursor:"pointer" }}>Book Now</div>
                  <div style={{ padding:"8px 20px", borderRadius:6, border:"1px solid #ddd", color:"#333", fontSize:13, cursor:"pointer" }}>Learn More</div>
                </div>
              </div>
            </div>
          </Glass>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// PAGE: REVIEW ANALYZER
// ═══════════════════════════════════════════
function PageReviews() {
  const [analyzing, setAnalyzing] = useState(false);
  const [done, setDone] = useState(true);

  function analyze() {
    setAnalyzing(true); setDone(false);
    setTimeout(() => { setAnalyzing(false); setDone(true); }, 2800);
  }

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
      {/* Source cards */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14 }}>
        {REVIEWS_DATA.map((r,i) => (
          <Glass key={i} style={{ padding:"18px 20px" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
              <div style={{ fontSize:14, fontWeight:700, color:C.text }}>{r.src}</div>
              <Badge color={C.cyan}>{r.count} reviews</Badge>
            </div>
            <div style={{ fontSize:28, fontWeight:800, color:C.amber }}>★ {r.rating}</div>
            <div style={{ marginTop:10 }}>
              <div style={{ fontSize:11, color:C.text3, marginBottom:5 }}>Sentiment Score</div>
              <Pill val={r.sentiment} color={r.sentiment>=80?C.green:C.amber} />
            </div>
          </Glass>
        ))}
      </div>

      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div style={{ fontSize:13, color:C.text2 }}>Competitor: <span style={{ color:C.cyan }}>Austin Family Dental (487 reviews)</span></div>
        <Btn onClick={analyze} disabled={analyzing}>{analyzing?"⏳ Analyzing...":"◐ Run AI Analysis"}</Btn>
      </div>

      {analyzing && <Glass><Loader /></Glass>}

      {done && (
        <>
          {/* Overall sentiment */}
          <div style={{ display:"grid", gridTemplateColumns:"200px 1fr", gap:16 }}>
            <Glass style={{ padding:"22px", textAlign:"center" }}>
              <ScoreArc score={REVIEW_INSIGHTS.sentiment} size={120} label="Sentiment" />
              <div style={{ marginTop:12, fontSize:12, color:C.green, fontWeight:600 }}>Mostly Positive 😊</div>
            </Glass>
            <Glass style={{ padding:"20px 22px" }}>
              <div style={{ fontSize:13, fontWeight:600, color:C.text, marginBottom:14 }}>Sentiment Breakdown</div>
              {[["Positive Reviews",82,C.green],["Neutral Reviews",12,C.amber],["Negative Reviews",6,C.red]].map(([l,v,c])=>(
                <div key={l} style={{ marginBottom:12 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                    <span style={{ fontSize:12, color:C.text2 }}>{l}</span>
                    <span style={{ fontSize:12, fontWeight:600, color:c }}>{v}%</span>
                  </div>
                  <Pill val={v} color={c} />
                </div>
              ))}
            </Glass>
          </div>

          {/* Strengths & Weaknesses */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
            <Glass style={{ padding:"20px 22px" }}>
              <div style={{ fontSize:13, fontWeight:600, color:C.green, marginBottom:14 }}>✅ Customer Strengths</div>
              {REVIEW_INSIGHTS.strengths.map((s,i) => (
                <div key={i} style={{ display:"flex", alignItems:"center", gap:10, padding:"8px 0", borderBottom:i<REVIEW_INSIGHTS.strengths.length-1?`1px solid ${C.border}`:"none" }}>
                  <span style={{ color:C.green, fontSize:14 }}>◎</span>
                  <span style={{ fontSize:13, color:C.text2 }}>{s}</span>
                </div>
              ))}
            </Glass>
            <Glass style={{ padding:"20px 22px" }}>
              <div style={{ fontSize:13, fontWeight:600, color:C.red, marginBottom:14 }}>⚠️ Areas to Improve</div>
              {REVIEW_INSIGHTS.weaknesses.map((w,i) => (
                <div key={i} style={{ display:"flex", alignItems:"center", gap:10, padding:"8px 0", borderBottom:i<REVIEW_INSIGHTS.weaknesses.length-1?`1px solid ${C.border}`:"none" }}>
                  <span style={{ color:C.red, fontSize:14 }}>◎</span>
                  <span style={{ fontSize:13, color:C.text2 }}>{w}</span>
                </div>
              ))}
            </Glass>
          </div>

          {/* Keywords cloud */}
          <Glass style={{ padding:"20px 22px" }}>
            <div style={{ fontSize:13, fontWeight:600, color:C.text, marginBottom:14 }}>🔤 Most Mentioned Keywords</div>
            <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
              {REVIEW_INSIGHTS.keywords.map((k,i) => {
                const sizes = [18,15,20,13,16,14,19,12];
                return (
                  <div key={k} style={{ padding:"6px 14px", borderRadius:999, background:`rgba(56,189,248,${0.06+i*0.02})`, border:`1px solid ${C.border2}`, fontSize:sizes[i]||14, color:C.cyan, fontWeight:600 }}>
                    {k}
                  </div>
                );
              })}
            </div>
          </Glass>

          {/* AI recommendations */}
          <Glass style={{ padding:"20px 22px" }}>
            <div style={{ fontSize:13, fontWeight:600, color:C.text, marginBottom:14 }}>✨ AI Recommendations Based on Reviews</div>
            {[
              { icon:"⭐", title:"Respond to all reviews within 24h",       desc:"Only 34% of your reviews have a response. Google rewards engagement — respond professionally to every review." },
              { icon:"📸", title:"Showcase your clean facility in posts",    desc:"'Clean' is your #1 strength. Use before/after photos and facility tours in GBP posts to reinforce this." },
              { icon:"🅿️",  title:"Address the parking concern proactively", desc:"3 recent reviews mention parking. Add parking instructions to your GBP listing and booking confirmations." },
              { icon:"📅", title:"Fix appointment availability perception",   desc:"Promote same-week appointments in your GBP description and posts to counter the 'limited availability' perception." },
            ].map((r,i) => (
              <div key={i} style={{ display:"flex", gap:14, padding:"14px 0", borderBottom:i<3?`1px solid ${C.border}`:"none", alignItems:"flex-start" }}>
                <span style={{ fontSize:20, flexShrink:0 }}>{r.icon}</span>
                <div>
                  <div style={{ fontSize:13, fontWeight:600, color:C.text, marginBottom:4 }}>{r.title}</div>
                  <div style={{ fontSize:12, color:C.text2, lineHeight:1.6 }}>{r.desc}</div>
                </div>
              </div>
            ))}
          </Glass>
        </>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════
// PAGE: BILLING
// ═══════════════════════════════════════════
function PageBilling() {
  const [yearly, setYearly] = useState(false);
  const plans = [
    { name:"Starter",  price:{ m:29,  y:19  }, color:C.text2,  features:["1 Business","5 Keywords","Monthly Audit","Basic AI Recs","Email Support"], current:false },
    { name:"Pro",      price:{ m:79,  y:59  }, color:C.cyan,   features:["5 Businesses","50 Keywords","Weekly Audits","AI Blog Writer","GBP Posts (10/mo)","Review Analyzer","Priority Support"], current:true  },
    { name:"Agency",   price:{ m:199, y:149 }, color:C.purple, features:["Unlimited Businesses","Unlimited Keywords","Daily Audits","Unlimited AI Content","White Label","API Access","Dedicated Manager"], current:false },
  ];

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:24 }}>
      {/* Current plan */}
      <Glass style={{ padding:"22px 26px", background:"linear-gradient(135deg,rgba(14,165,233,0.08),rgba(124,58,237,0.08))", border:`1px solid ${C.border2}` }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <div>
            <div style={{ fontSize:12, color:C.cyan, fontWeight:600, letterSpacing:1, textTransform:"uppercase", marginBottom:6 }}>Current Plan</div>
            <div style={{ fontSize:22, fontWeight:800, color:C.text }}>Pro Plan</div>
            <div style={{ fontSize:13, color:C.text2, marginTop:4 }}>$79/month · Renews Jan 15, 2025 · card ending in 4242</div>
          </div>
          <div style={{ textAlign:"right" }}>
            <div style={{ fontSize:32, fontWeight:800, color:C.cyan }}>$79</div>
            <div style={{ fontSize:11, color:C.text3 }}>per month</div>
            <Btn variant="secondary" style={{ marginTop:10, fontSize:12 }}>Manage Subscription</Btn>
          </div>
        </div>
      </Glass>

      {/* Usage */}
      <Glass style={{ padding:"20px 24px" }}>
        <div style={{ fontSize:13, fontWeight:600, color:C.text, marginBottom:16 }}>Usage This Month</div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16 }}>
          {[
            { label:"AI Analyses", used:18,  total:50,   color:C.cyan   },
            { label:"Blog Posts",  used:6,   total:20,   color:C.purple },
            { label:"GBP Posts",   used:4,   total:10,   color:C.green  },
            { label:"Keywords",    used:7,   total:50,   color:C.amber  },
          ].map(u => (
            <div key={u.label}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                <span style={{ fontSize:12, color:C.text2 }}>{u.label}</span>
                <span style={{ fontSize:12, fontWeight:600, color:u.color }}>{u.used}/{u.total}</span>
              </div>
              <Pill val={Math.round(u.used/u.total*100)} color={u.used/u.total>0.8?C.red:u.color} />
            </div>
          ))}
        </div>
      </Glass>

      {/* Toggle */}
      <div style={{ display:"flex", justifyContent:"center", gap:12, alignItems:"center" }}>
        <span style={{ fontSize:13, color:yearly?C.text3:C.text }}>Monthly</span>
        <div onClick={() => setYearly(!yearly)} style={{ width:44, height:24, borderRadius:12, background:yearly?C.cyanD:"rgba(255,255,255,0.1)", cursor:"pointer", position:"relative", transition:"background 0.3s" }}>
          <div style={{ position:"absolute", top:3, left:yearly?22:3, width:18, height:18, borderRadius:"50%", background:"#fff", transition:"left 0.3s", boxShadow:"0 2px 6px rgba(0,0,0,0.3)" }} />
        </div>
        <span style={{ fontSize:13, color:yearly?C.text:C.text3 }}>Yearly <Badge color={C.green}>Save 25%</Badge></span>
      </div>

      {/* Plans */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16 }}>
        {plans.map((plan,i) => (
          <Glass key={i} style={{
            padding:"26px 24px",
            border:`1px solid ${plan.current?plan.color+"40":C.border}`,
            background:plan.current?"rgba(14,165,233,0.05)":undefined,
            position:"relative", overflow:"hidden",
          }}>
            {plan.current && (
              <div style={{ position:"absolute", top:12, right:12 }}>
                <Badge color={C.cyan}>Current</Badge>
              </div>
            )}
            <div style={{ fontSize:16, fontWeight:700, color:plan.color, marginBottom:6 }}>{plan.name}</div>
            <div style={{ fontSize:36, fontWeight:900, color:C.text, letterSpacing:-2 }}>
              ${yearly ? plan.price.y : plan.price.m}
              <span style={{ fontSize:14, fontWeight:400, color:C.text3, letterSpacing:0 }}>/mo</span>
            </div>
            {yearly && <div style={{ fontSize:11, color:C.green, marginTop:2 }}>Billed annually</div>}

            <div style={{ margin:"20px 0", borderTop:`1px solid ${C.border}`, paddingTop:20 }}>
              {plan.features.map((f,j) => (
                <div key={j} style={{ display:"flex", alignItems:"center", gap:8, padding:"5px 0", fontSize:13, color:C.text2 }}>
                  <span style={{ color:plan.color, fontSize:12 }}>✓</span>{f}
                </div>
              ))}
            </div>

            <Btn
              variant={plan.current?"secondary":"primary"}
              style={{ width:"100%", justifyContent:"center", background:plan.current?undefined:`linear-gradient(135deg,${plan.color},${plan.color}88)` }}
            >
              {plan.current ? "Current Plan" : "Upgrade"}
            </Btn>
          </Glass>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════
export default function App() {
  const [page, setPage] = useState("overview");

  const pages = {
    overview:    <PageOverview    setPage={setPage} />,
    audit:       <PageAudit       />,
    competitors: <PageCompetitors />,
    keywords:    <PageKeywords    />,
    blog:        <PageBlog        />,
    gbp:         <PageGBP         />,
    reviews:     <PageReviews     />,
    billing:     <PageBilling     />,
  };

  return (
    <div style={{
      display:"flex", minHeight:"100vh",
      background:C.bg, color:C.text,
      fontFamily:"'DM Sans',system-ui,sans-serif",
    }}>
      <style>{`
        * { box-sizing:border-box; margin:0; padding:0; }
        ::-webkit-scrollbar { width:5px; height:5px; }
        ::-webkit-scrollbar-track { background:transparent; }
        ::-webkit-scrollbar-thumb { background:rgba(255,255,255,0.1); border-radius:999px; }
        select option { background:#0d1526; color:#e2e8f0; }
        @keyframes spin { to { transform:rotate(360deg); } }
        @keyframes fadeIn { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
        @keyframes pulse { 0%,100% { opacity:0.3; } 50% { opacity:1; } }
      `}</style>

      <Sidebar page={page} setPage={setPage} />

      <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden", minHeight:"100vh" }}>
        <TopBar page={page} />
        <main style={{ flex:1, overflowY:"auto", padding:24 }}>
          <div style={{ maxWidth:1200, margin:"0 auto" }}>
            {pages[page]}
          </div>
        </main>
      </div>
    </div>
  );
}
