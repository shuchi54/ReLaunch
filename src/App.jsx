import { useState } from "react";

// ── THEME ──────────────────────────────────────────────────────
const C = {
  bg: "#0A0F1E",
  bgLight: "#16284a", // lighter blue-toned panel used to alternate sections
  bgCard: "#111827",
  bgCardHover: "#1a2235",
  accent: "#6EE7B7",
  accentBlue: "#60A5FA",
  accentPurple: "#A78BFA",
  accentGold: "#FCD34D",
  text: "#F1F5F9",
  muted: "#94A3B8",
  border: "#1E293B",
};

// ── API (Groq) ─────────────────────────────────────────────────
const GROKK_KEY = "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";

async function callClaude(system, user) {
  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${GROKK_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        max_tokens: 800,
        temperature: 0.7,
      }),
    });
    const d = await res.json();
    if (d.error) return `⚠️ API Error: ${d.error.message}`;
    return d.choices?.[0]?.message?.content || "No response received.";
  } catch (err) {
    return `⚠️ Network Error: ${err.message}`;
  }
}

// ── SHARED UI ──────────────────────────────────────────────────
function Btn({ onClick, disabled, children, variant = "primary", style = {} }) {
  const [hovered, setHovered] = useState(false);
  const base = {
    border: "none", borderRadius: 10, padding: "13px 28px",
    fontSize: 15, fontWeight: 700, cursor: disabled ? "not-allowed" : "pointer",
    transition: "all 0.2s", fontFamily: "inherit",
    transform: hovered && !disabled ? "translateY(-2px)" : "none",
    boxShadow: hovered && !disabled ? "0 8px 25px rgba(0,0,0,0.3)" : "none",
  };
  const variants = {
    primary: { background: disabled ? "#374151" : hovered ? "#34d399" : C.accent, color: "#0A0F1E", opacity: disabled ? 0.6 : 1 },
    ghost: { background: hovered ? `${C.accent}18` : "transparent", color: C.accent, border: `1.5px solid ${C.accent}` },
    purple: { background: disabled ? "#374151" : hovered ? "#c4b5fd" : C.accentPurple, color: "#0A0F1E", opacity: disabled ? 0.6 : 1 },
    gold: { background: disabled ? "#374151" : hovered ? "#fde68a" : C.accentGold, color: "#0A0F1E", opacity: disabled ? 0.6 : 1 },
  };
  return (
    <button onClick={onClick} disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ ...base, ...variants[variant], ...style }}>
      {children}
    </button>
  );
}

// Bold, clickable nav link with a color shift + underline hover effect
function NavLink({ onClick, children }) {
  const [hovered, setHovered] = useState(false);
  return (
    <span
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        cursor: "pointer",
        fontWeight: 800,
        color: hovered ? C.accent : C.text,
        transition: "color 0.2s, transform 0.2s, box-shadow 0.2s",
        transform: hovered ? "translateY(-2px)" : "none",
        boxShadow: hovered ? `inset 0 -2px 0 0 ${C.accent}` : "inset 0 -2px 0 0 transparent",
        paddingBottom: 4,
      }}>
      {children}
    </span>
  );
}

// Renders inline "**bold**" segments inside a single line as colored <strong> text
function renderInline(text, color) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g).filter(part => part !== "");
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i} style={{ color, fontWeight: 800 }}>{part.slice(2, -2)}</strong>;
    }
    return <span key={i}>{part}</span>;
  });
}

// Parses AI markdown-ish output (headers, numbered lists, bullets, paragraphs)
// into properly spaced, colored, readable blocks instead of one flat wall of text.
function FormattedAI({ text, color }) {
  const lines = (text || "").split("\n");
  const blocks = [];

  lines.forEach(raw => {
    const trimmed = raw.trim();
    if (!trimmed) {
      if (blocks.length && blocks[blocks.length - 1].type !== "space") blocks.push({ type: "space" });
      return;
    }
    const headerMatch = trimmed.match(/^\*\*(.+?)\*\*:?$/);
    const numberedMatch = trimmed.match(/^(\d+)[.)]\s*(.*)$/);
    const bulletMatch = trimmed.match(/^[*\-•]\s+(.*)$/);

    if (headerMatch) blocks.push({ type: "header", text: headerMatch[1] });
    else if (numberedMatch) blocks.push({ type: "numbered", num: numberedMatch[1], text: numberedMatch[2] });
    else if (bulletMatch) blocks.push({ type: "bullet", text: bulletMatch[1] });
    else blocks.push({ type: "para", text: trimmed });
  });

  return (
    <div>
      {blocks.map((b, idx) => {
        if (b.type === "space") return <div key={idx} style={{ height: 14 }} />;

        if (b.type === "header") return (
          <div key={idx} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 15, fontWeight: 800, color, marginTop: idx === 0 ? 0 : 6, marginBottom: 10, letterSpacing: 0.3 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: color, flexShrink: 0 }} />
            {b.text}
          </div>
        );

        if (b.type === "numbered") return (
          <div key={idx} style={{ display: "flex", gap: 12, alignItems: "flex-start", background: `${color}10`, borderRadius: 10, padding: "10px 14px", marginBottom: 8 }}>
            <div style={{ width: 24, height: 24, borderRadius: "50%", background: color, color: "#0A0F1E", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 900, flexShrink: 0, marginTop: 1 }}>{b.num}</div>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: C.text }}>{renderInline(b.text, color)}</p>
          </div>
        );

        if (b.type === "bullet") return (
          <div key={idx} style={{ display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 8 }}>
            <span style={{ marginTop: 8, width: 6, height: 6, borderRadius: "50%", background: color, flexShrink: 0 }} />
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: C.text }}>{renderInline(b.text, color)}</p>
          </div>
        );

        return <p key={idx} style={{ margin: "0 0 8px", fontSize: 14, lineHeight: 1.7, color: C.muted }}>{renderInline(b.text, color)}</p>;
      })}
    </div>
  );
}

function AIBox({ loading, text, color = C.accent }) {
  if (!text && !loading) return null;
  return (
    <div style={{ background: "#0d1626", border: `1px solid ${color}33`, borderRadius: 12, padding: "20px 22px", marginTop: 20, fontSize: 14 }}>
      <div style={{ fontSize: 11, fontWeight: 800, color, marginBottom: 14, letterSpacing: 2 }}>✦ AI RESPONSE</div>
      {loading ? <div style={{ color, fontStyle: "italic", animation: "pulse 1.5s infinite" }}>Thinking…</div> : <FormattedAI text={text} color={color} />}
    </div>
  );
}

function Textarea({ value, onChange, placeholder, rows = 4, color = C.accent }) {
  return (
    <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={rows}
      style={{ width: "100%", boxSizing: "border-box", padding: "13px 15px", borderRadius: 10, border: `1.5px solid ${C.border}`, fontSize: 14, fontFamily: "inherit", resize: "vertical", outline: "none", color: C.text, background: "#0d1626", lineHeight: 1.6, transition: "border-color 0.2s" }}
      onFocus={e => e.target.style.borderColor = color}
      onBlur={e => e.target.style.borderColor = C.border} />
  );
}

function Back({ onClick }) {
  return (
    <button onClick={onClick} style={{ background: "none", border: "none", color: C.muted, fontSize: 14, cursor: "pointer", padding: "0 0 20px", display: "flex", alignItems: "center", gap: 6 }}>
      ← Back to Home
    </button>
  );
}

// ── LANDING PAGE ───────────────────────────────────────────────
function Landing({ onNav }) {
  const [hoveredBox, setHoveredBox] = useState(null);

  const scrollToModules = () => {
    document.getElementById("modules-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const boxes = [
    {
      id: "mental",
      icon: "🧠",
      color: C.accentPurple,
      title: "Mental Health",
      subtitle: "You're not alone",
      desc: "Burnout, anxiety, rejection fatigue — it's real. Get a personalized stress relief plan built around what works for you.",
      cta: "Find your calm →",
    },
    {
      id: "career",
      icon: "💼",
      color: C.accent,
      title: "Career Relaunch",
      subtitle: "Land your next role",
      desc: "AI-guided resume review, job search strategy, and interview prep — all in one structured workflow.",
      cta: "Start your search →",
    },
    {
      id: "finance",
      icon: "💰",
      color: C.accentGold,
      title: "Financial Planning",
      subtitle: "Stretch every rupee",
      desc: "Build a personalized survival budget, cut smart, and protect your runway while you search.",
      cta: "Plan your finances →",
    },
  ];

  const features = [
    { icon: "🎯", title: "Personalized to you", desc: "Every recommendation is generated based on your specific background, not generic templates." },
    { icon: "⚡", title: "AI-powered, instantly", desc: "Get expert-level resume feedback, interview questions, and budget plans in seconds." },
    { icon: "🛡️", title: "Safe space", desc: "Your data stays private. No sign-up required. Just open it and start." },
    { icon: "📥", title: "Export everything", desc: "Download your full career report as a PDF to keep and reference anytime." },
  ];

  return (
    <div style={{ background: C.bg, minHeight: "100vh", color: C.text, fontFamily: "'Inter', system-ui, sans-serif" }}>

      {/* NAV */}
      <nav style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 48px", borderBottom: `1px solid ${C.border}`, position: "sticky", top: 0, background: C.bg + "ee", backdropFilter: "blur(12px)", zIndex: 100 }}>
        <div style={{ fontWeight: 900, fontSize: 22, letterSpacing: -0.5 }}>
          <span style={{ color: C.accent }}>Re</span>launch
        </div>
        <div style={{ display: "flex", gap: 32, fontSize: 14 }}>
          <NavLink onClick={scrollToModules}>Mental Health</NavLink>
          <NavLink onClick={scrollToModules}>Career</NavLink>
          <NavLink onClick={scrollToModules}>Finance</NavLink>
        </div>
        <Btn onClick={() => onNav("career")} style={{ padding: "10px 22px", fontSize: 14 }}>Get Started Free</Btn>
      </nav>

      {/* HERO */}
      <div style={{ position: "relative", overflow: "hidden", padding: "100px 48px 80px", textAlign: "center" }}>
        {/* Background glow blobs */}
        <div style={{ position: "absolute", top: -100, left: "10%", width: 500, height: 500, background: `radial-gradient(circle, ${C.accentPurple}22 0%, transparent 70%)`, pointerEvents: "none" }} />
        <div style={{ position: "absolute", top: 50, right: "5%", width: 400, height: 400, background: `radial-gradient(circle, ${C.accent}18 0%, transparent 70%)`, pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: -50, left: "30%", width: 600, height: 300, background: `radial-gradient(circle, ${C.accentBlue}15 0%, transparent 70%)`, pointerEvents: "none" }} />

        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: `${C.accent}18`, border: `1px solid ${C.accent}44`, borderRadius: 99, padding: "8px 20px", marginBottom: 28, fontSize: 13, color: C.accent, fontWeight: 600 }}>
            ✦ Built for people in transition
          </div>

          <h1 style={{ fontSize: "clamp(36px, 6vw, 68px)", fontWeight: 900, lineHeight: 1.1, margin: "0 0 18px", letterSpacing: -2 }}>
            Laid off.<br />
            <span style={{ background: `linear-gradient(135deg, ${C.accent}, ${C.accentBlue})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Not finished.</span>
          </h1>

          <style>{`
            @keyframes shimmer { 0%{background-position:0% 50%} 100%{background-position:300% 50%} }
          `}</style>
          <div style={{ marginBottom: 30, display: "flex", justifyContent: "center" }}>
            <span style={{
              fontWeight: 900,
              fontSize: "clamp(14px, 2vw, 20px)",
              letterSpacing: 2,
              textTransform: "uppercase",
              background: `linear-gradient(90deg, ${C.accentPurple}, #f472b6, ${C.accentGold}, ${C.accent}, ${C.accentBlue}, ${C.accentPurple})`,
              backgroundSize: "300% 100%",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              animation: "shimmer 3s linear infinite",
            }}>⚡ AI-Powered Layoff Support Tool ⚡</span>
          </div>

          <p style={{ fontSize: 18, color: C.muted, lineHeight: 1.7, maxWidth: 520, margin: "0 auto 40px" }}>
            A complete support platform for anyone navigating a layoff — your mental health, your career, and your finances, all in one place.
          </p>

          <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
            <Btn onClick={() => onNav("career")}>Launch Career Tools →</Btn>
            <Btn onClick={() => onNav("mental")} variant="ghost">Feeling overwhelmed?</Btn>
          </div>

          {/* Stats */}
          <div style={{ display: "flex", gap: 48, justifyContent: "center", marginTop: 64, flexWrap: "wrap" }}>
            {[["3", "Support modules"], ["AI", "Powered guidance"], ["Free", "No sign-up needed"]].map(([num, label]) => (
              <div key={label} style={{ textAlign: "center" }}>
                <div style={{ fontSize: 32, fontWeight: 900, color: C.accent }}>{num}</div>
                <div style={{ fontSize: 13, color: C.muted, marginTop: 4 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3 BIG BOXES — lighter blue panel to alternate against the dark hero/feature sections */}
      <div id="modules-section" style={{ padding: "80px 48px", background: C.bgLight, borderTop: `1px solid ${C.border}`, borderBottom: `1px solid ${C.border}` }}>
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <h2 style={{ fontSize: 36, fontWeight: 800, margin: "0 0 12px", letterSpacing: -1 }}>Where do you need help?</h2>
          <p style={{ color: C.muted, fontSize: 16 }}>Choose a module to get started. Each one is personalized by AI.</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24, maxWidth: 1000, margin: "0 auto" }}>
          {boxes.map((box, i) => (
            <div key={box.id}
              onClick={() => onNav(box.id)}
              onMouseEnter={() => setHoveredBox(i)}
              onMouseLeave={() => setHoveredBox(null)}
              style={{
                background: hoveredBox === i ? C.bgCardHover : C.bgCard,
                border: `1.5px solid ${hoveredBox === i ? box.color + "66" : C.border}`,
                borderRadius: 20, padding: "36px 28px", cursor: "pointer",
                transition: "all 0.3s", transform: hoveredBox === i ? "translateY(-6px)" : "none",
                boxShadow: hoveredBox === i ? `0 20px 60px ${box.color}22` : "none",
                position: "relative", overflow: "hidden"
              }}>
              {/* Glow */}
              {hoveredBox === i && <div style={{ position: "absolute", top: -40, right: -40, width: 150, height: 150, background: `radial-gradient(circle, ${box.color}33, transparent 70%)`, pointerEvents: "none" }} />}

              <div style={{ fontSize: 40, marginBottom: 16 }}>{box.icon}</div>
              <div style={{ fontSize: 11, fontWeight: 800, color: box.color, letterSpacing: 2, marginBottom: 8 }}>{box.subtitle.toUpperCase()}</div>
              <h3 style={{ fontSize: 24, fontWeight: 800, margin: "0 0 12px", color: C.text }}>{box.title}</h3>
              <p style={{ color: C.muted, fontSize: 14, lineHeight: 1.7, margin: "0 0 24px" }}>{box.desc}</p>
              <div style={{ color: box.color, fontSize: 14, fontWeight: 700 }}>{box.cta}</div>
            </div>
          ))}
        </div>
      </div>

      {/* HOW IT HELPS */}
      <div style={{ background: "#0d1626", padding: "80px 48px", borderBottom: `1px solid ${C.border}` }}>
        <div style={{ textAlign: "center", marginBottom: 56 }}>
          <h2 style={{ fontSize: 36, fontWeight: 800, margin: "0 0 12px", letterSpacing: -1 }}>How can this platform help?</h2>
          <p style={{ color: C.muted, fontSize: 16 }}>Everything you need to get back on your feet — mind, career, and money.</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 28, maxWidth: 900, margin: "0 auto" }}>
          {features.map(f => (
            <div key={f.title} style={{ background: C.bgCard, borderRadius: 16, padding: "28px 24px", border: `1px solid ${C.border}` }}>
              <div style={{ fontSize: 36, marginBottom: 16 }}>{f.icon}</div>
              <h3 style={{ fontSize: 17, fontWeight: 700, margin: "0 0 10px" }}>{f.title}</h3>
              <p style={{ color: C.muted, fontSize: 14, lineHeight: 1.7, margin: 0 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* FOOTER */}
      <footer style={{ padding: "40px 48px", textAlign: "center" }}>
        <div style={{ fontWeight: 900, fontSize: 20, marginBottom: 8 }}>
          <span style={{ color: C.accent }}>Re</span>launch
        </div>
        <p style={{ color: C.muted, fontSize: 13, margin: "0 0 16px" }}>Built with ❤️ by <span style={{ color: C.accent, fontWeight: 700 }}>Shuchi Shukla</span></p>
      </footer>
    </div>
  );
}

// ── MENTAL HEALTH PAGE ─────────────────────────────────────────
const MH_OPTIONS = ["🧘 Meditation", "📓 Journaling", "🧘‍♀️ Yoga", "📚 Reading"];

function MentalHealth({ onBack }) {
  const [step, setStep] = useState(0); // 0=pick, 1=followup, 2=result
  const [choice, setChoice] = useState("");
  const [mood, setMood] = useState("");
  const [goal, setGoal] = useState("");
  const [ai, setAi] = useState("");
  const [loading, setLoading] = useState(false);

  const followups = {
    "🧘 Meditation": { q: "How long have you been feeling stressed?", opts: ["Just today", "A few days", "Weeks", "Months"] },
    "📓 Journaling": { q: "What do you most want to process right now?", opts: ["Anger & frustration", "Fear & uncertainty", "Grief for my old job", "Hopes for the future"] },
    "🧘‍♀️ Yoga": { q: "What's your yoga experience?", opts: ["Complete beginner", "Done it before", "Regular practitioner", "Need gentle movement only"] },
    "📚 Reading": { q: "What kind of reading helps you most?", opts: ["Inspiring stories", "Practical advice", "Fiction to escape", "Short articles"] },
  };

  // Image sets per activity (Unsplash free, no key needed)
  const ACTIVITY_IMAGES = {
    "🧘 Meditation": [
      "https://images.pexels.com/photos/3822622/pexels-photo-3822622.jpeg?auto=compress&cs=tinysrgb&w=600",
      "https://images.pexels.com/photos/1051838/pexels-photo-1051838.jpeg?auto=compress&cs=tinysrgb&w=600",
      "https://images.pexels.com/photos/775417/pexels-photo-775417.jpeg?auto=compress&cs=tinysrgb&w=600",
    ],
    "📓 Journaling": [
      "https://images.pexels.com/photos/733852/pexels-photo-733852.jpeg?auto=compress&cs=tinysrgb&w=600",
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQykArLMbABEtmclp4eSkC2OD8eXnPCtO2jor_ZIKuDUd_2FTlDqsO_hzQ&s=10",
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ-4OrAY7LEkEJytbwhUJEh9isYP8zBXt6EXaBr1KUCzY2mXbqH5AxDXnzB&s=10",
    ],
    "🧘‍♀️ Yoga": [
      "https://images.pexels.com/photos/1812964/pexels-photo-1812964.jpeg?auto=compress&cs=tinysrgb&w=600",
      "https://images.pexels.com/photos/3822356/pexels-photo-3822356.jpeg?auto=compress&cs=tinysrgb&w=600",
      "https://images.pexels.com/photos/4056723/pexels-photo-4056723.jpeg?auto=compress&cs=tinysrgb&w=600",
    ],
    "📚 Reading": [
      "https://images.pexels.com/photos/762687/pexels-photo-762687.jpeg?auto=compress&cs=tinysrgb&w=600",
      "https://images.pexels.com/photos/1765033/pexels-photo-1765033.jpeg?auto=compress&cs=tinysrgb&w=600",
      "https://media.istockphoto.com/id/1353475989/photo/cozy-window-nook-with-open-journal-and-coffee.jpg?s=612x612&w=0&k=20&c=wmol_pCwaJOxNWERG90ikyMR9xSZXC9odUNuu1ZS7S4=",
    ],
  };

  const generate = async () => {
    setLoading(true); setAi("");
    const res = await callClaude(
      `You are a compassionate mental health guide helping someone who just got laid off. They are stressed, possibly lonely, and exhausted from job searching. Your tone is warm, human, and practical — never clinical. Generate a personalized step-by-step ${choice.replace(/[^\w\s]/g, "").trim()} practice for them. Include: a short empathetic opener (2 sentences), then 5–7 numbered steps that are very specific and actionable, with timing. If meditation or yoga, describe body positioning and breathing. End with a warm closing note. Use simple language. No bullet points for steps — use numbered list.`,
      `Stress buster chosen: ${choice}\nMood/situation: ${mood}\nAdditional context: ${goal}`
    );
    setAi(res);
    setLoading(false);
    setStep(2);
    pendo.track('mental_health_plan_generated', { activity: choice.replace(/[^\w\s]/g, '').trim(), mood, hasAdditionalContext: !!goal });
  };

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.text, fontFamily: "'Inter', system-ui, sans-serif", padding: "40px 24px" }}>
      <div style={{ maxWidth: 620, margin: "0 auto" }}>
        <Back onClick={onBack} />

        <div style={{ marginBottom: 32 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: `${C.accentPurple}18`, border: `1px solid ${C.accentPurple}44`, borderRadius: 99, padding: "6px 16px", marginBottom: 16, fontSize: 12, color: C.accentPurple, fontWeight: 700, letterSpacing: 1 }}>🧠 MENTAL HEALTH</div>
          <h1 style={{ fontSize: 32, fontWeight: 900, margin: "0 0 10px", letterSpacing: -1 }}>You're allowed to not be okay.</h1>
          <p style={{ color: C.muted, fontSize: 16, lineHeight: 1.7, margin: 0 }}>Rejection is exhausting. Uncertainty is heavy. Let's find something that helps — just for you.</p>
        </div>

        {/* Step 0: Pick stress buster */}
        {step === 0 && (
          <div>
            <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 20, color: C.text }}>What stress buster speaks to you right now?</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              {MH_OPTIONS.map(opt => (
                <div key={opt} onClick={() => { setChoice(opt); setStep(1); }}
                  style={{ background: C.bgCard, border: `1.5px solid ${C.border}`, borderRadius: 14, padding: "24px 20px", cursor: "pointer", fontSize: 18, fontWeight: 700, textAlign: "center", transition: "all 0.2s" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = C.accentPurple; e.currentTarget.style.background = C.bgCardHover; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.background = C.bgCard; }}>
                  {opt}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 1: Follow-up */}
        {step === 1 && (
          <div>
            <div style={{ background: C.bgCard, border: `1px solid ${C.accentPurple}44`, borderRadius: 14, padding: "20px 22px", marginBottom: 24, fontSize: 15, color: C.accentPurple, fontWeight: 600 }}>
              Great choice — {choice}
            </div>
            <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>{followups[choice]?.q}</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 24 }}>
              {followups[choice]?.opts.map(opt => (
                <div key={opt} onClick={() => setMood(opt)}
                  style={{ background: mood === opt ? `${C.accentPurple}22` : C.bgCard, border: `1.5px solid ${mood === opt ? C.accentPurple : C.border}`, borderRadius: 12, padding: "14px 16px", cursor: "pointer", fontSize: 14, fontWeight: 600, transition: "all 0.2s", color: mood === opt ? C.accentPurple : C.text }}>
                  {opt}
                </div>
              ))}
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: C.muted, display: "block", marginBottom: 8 }}>Anything else you want to share? (optional)</label>
              <Textarea rows={3} value={goal} onChange={setGoal} placeholder="e.g. I've been feeling anxious at night, can't sleep..." color={C.accentPurple} />
            </div>
            <div style={{ display: "flex", gap: 12 }}>
              <Btn variant="purple" onClick={generate} disabled={!mood || loading}>{loading ? "Creating your plan…" : "✦ Build my personal plan"}</Btn>
              <Btn variant="ghost" onClick={() => setStep(0)} style={{ color: C.muted, borderColor: C.border }}>← Change</Btn>
            </div>
          </div>
        )}

        {/* Step 2: Result with images */}
        {step === 2 && (
          <div>
            <div style={{ background: `${C.accentPurple}18`, border: `1px solid ${C.accentPurple}44`, borderRadius: 14, padding: "16px 20px", marginBottom: 20, fontSize: 15, color: C.accentPurple, fontWeight: 700 }}>
              ✨ Your personalized {choice} plan
            </div>

            {/* 3 images row */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 24 }}>
              {(ACTIVITY_IMAGES[choice] || []).map((src, i) => (
                <div key={i} style={{ borderRadius: 12, overflow: "hidden", aspectRatio: "1", border: `1px solid ${C.accentPurple}33` }}>
                  <img src={src} alt={choice} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                </div>
              ))}
            </div>

            {/* Formatted steps */}
            {loading ? (
              <div style={{ background: "#0d1626", border: `1px solid ${C.accentPurple}33`, borderRadius: 12, padding: "20px", color: C.accentPurple, fontStyle: "italic" }}>Creating your plan…</div>
            ) : (
              <div style={{ background: "#0d1626", border: `1px solid ${C.accentPurple}33`, borderRadius: 12, padding: "20px 24px" }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: C.accentPurple, marginBottom: 14, letterSpacing: 2 }}>✦ YOUR PLAN</div>
                {ai.split("\n").map((line, i) => {
                  const firstChar = line.trim().charAt(0);
                  const secondChar = line.trim().charAt(1);
                  const isNumbered = firstChar >= "1" && firstChar <= "9" && (secondChar === "." || secondChar === ")");
                  const isOpener = i < 3 && !isNumbered && line.trim().length > 0;
                  if (!line.trim()) return <div key={i} style={{ height: 8 }} />;
                  const stepNum = isNumbered ? firstChar : null;
                  const stepText = isNumbered ? line.trim().slice(2).trim() : line;
                  return (
                    <div key={i} style={{
                      display: "flex", gap: 12, alignItems: "flex-start", marginBottom: isNumbered ? 14 : 6,
                      background: isNumbered ? `${C.accentPurple}10` : "transparent",
                      borderRadius: isNumbered ? 10 : 0,
                      padding: isNumbered ? "10px 14px" : "0",
                    }}>
                      {isNumbered && (
                        <div style={{ width: 26, height: 26, borderRadius: "50%", background: C.accentPurple, color: "#0A0F1E", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 900, flexShrink: 0, marginTop: 1 }}>
                          {stepNum}
                        </div>
                      )}
                      <p style={{ margin: 0, fontSize: isOpener ? 15 : 14, lineHeight: 1.7, color: isOpener ? C.text : C.muted, fontStyle: isOpener ? "italic" : "normal", fontWeight: isOpener ? 500 : 400 }}>
                        {isNumbered ? stepText : line}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            <div style={{ marginTop: 24, display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Btn variant="purple" onClick={() => { setStep(0); setChoice(""); setMood(""); setGoal(""); setAi(""); }}>Try another activity</Btn>
              <Btn variant="ghost" onClick={onBack} style={{ color: C.muted, borderColor: C.border }}>Back to home</Btn>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── CAREER PAGE ────────────────────────────────────────────────
const CAREER_STEPS = ["Profile", "Resume", "Job Search", "Interview", "Export"];

function Career({ onBack }) {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState({ role: "", industry: "", years: "", skills: "", goal: "" });
  const [results, setResults] = useState({ profile: "", resume: "", jobs: "", prep: "" });
  const updateResults = (key, val) => setResults(r => ({ ...r, [key]: val }));

  const ProgressBar = () => (
    <div style={{ display: "flex", alignItems: "center", marginBottom: 36 }}>
      {CAREER_STEPS.map((s, i) => (
        <div key={s} style={{ display: "flex", alignItems: "center", flex: i < CAREER_STEPS.length - 1 ? 1 : "none" }}>
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: i <= step ? C.accent : C.bgCard, border: `2px solid ${i <= step ? C.accent : C.border}`, color: i <= step ? "#0A0F1E" : C.muted, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800, flexShrink: 0, boxShadow: i === step ? `0 0 0 4px ${C.accent}33` : "none", transition: "all 0.3s" }}>
            {i < step ? "✓" : i + 1}
          </div>
          {i < CAREER_STEPS.length - 1 && <div style={{ flex: 1, height: 2, background: i < step ? C.accent : C.border, transition: "background 0.3s" }} />}
        </div>
      ))}
    </div>
  );

  const exportPDF = () => {
    const sectionsCompleted = ['profile', 'resume', 'jobs', 'prep'].filter(k => results[k]);
    pendo.track('career_report_exported', { sectionsCompleted, sectionsCount: sectionsCompleted.length });
    const esc = s => (s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const section = (icon, title, content) => {
      if (!content) return "";
      const lines = esc(content).split("\n").map(l => `<p style="margin:3px 0;font-size:12px;line-height:1.7">${l || "&nbsp;"}</p>`).join("");
      return `<div style="margin-bottom:28px;page-break-inside:avoid"><div style="background:#1e3a5f;color:#6ee7b7;font-weight:800;font-size:13px;padding:10px 14px;border-radius:8px;margin-bottom:12px">${icon} ${title}</div>${lines}</div>`;
    };
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Career Relaunch Report</title><style>body{font-family:Arial,sans-serif;color:#1e293b;margin:0;padding:0;background:#fff}.header{background:linear-gradient(135deg,#0f172a,#1e3a5f);color:white;padding:32px 40px}.header h1{margin:0 0 6px;font-size:24px;font-weight:900}.header p{margin:0;font-size:12px;opacity:.7}.profile{background:#f0f9ff;padding:14px 40px;font-size:12px;color:#0369a1;border-bottom:2px solid #bae6fd}.content{padding:28px 40px}.footer{text-align:center;font-size:11px;color:#94a3b8;padding:20px;border-top:1px solid #e2e8f0}@media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body>
    <div class="header"><h1>🚀 Career Relaunch Report</h1><p>${esc(profile.role) || "Job Seeker"} · Generated ${new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p></div>
    <div class="profile">${[profile.role && `Role: ${esc(profile.role)}`, profile.industry && `Industry: ${esc(profile.industry)}`, profile.years && `Experience: ${esc(profile.years)}`, profile.skills && `Skills: ${esc(profile.skills)}`].filter(Boolean).join(" &nbsp;|&nbsp; ")}</div>
    <div class="content">${section("🙋", "Profile Insights", results.profile)}${section("📄", "Resume Feedback", results.resume)}${section("🔍", "Job Search Strategy", results.jobs)}${section("🎯", "Interview Preparation", results.prep)}</div>
    <div class="footer">Built by Shuchi Shukla · Powered by Claude AI · ReLaunch Platform</div>
    <script>window.onload=()=>{setTimeout(()=>window.print(),300)}<\/script></body></html>`;
    const w = window.open("", "_blank");
    if (!w) { alert("Please allow pop-ups for this page, then try again."); return; }
    if (typeof pendo !== "undefined") {
      pendo.track("career_report_exported", {
        has_profile_insights: Boolean(results.profile),
        has_resume_feedback: Boolean(results.resume),
        has_job_strategy: Boolean(results.jobs),
        has_interview_prep: Boolean(results.prep),
        sections_completed_count: [results.profile, results.resume, results.jobs, results.prep].filter(Boolean).length,
        role: profile.role
      });
    }
    w.document.write(html); w.document.close();
  };

  const inputStyle = { width: "100%", boxSizing: "border-box", padding: "12px 14px", borderRadius: 10, border: `1.5px solid ${C.border}`, fontSize: 14, fontFamily: "inherit", outline: "none", color: C.text, background: "#0d1626", transition: "border-color 0.2s" };

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.text, fontFamily: "'Inter', system-ui, sans-serif", padding: "40px 24px" }}>
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        <Back onClick={onBack} />
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: `${C.accent}18`, border: `1px solid ${C.accent}44`, borderRadius: 99, padding: "6px 16px", marginBottom: 16, fontSize: 12, color: C.accent, fontWeight: 700, letterSpacing: 1 }}>💼 CAREER RELAUNCH</div>
          <h1 style={{ fontSize: 28, fontWeight: 900, margin: "0 0 8px", letterSpacing: -1 }}>Your Job Search, Guided by AI</h1>
          <p style={{ color: C.muted, fontSize: 15, margin: 0 }}>Step-by-step resume review, job strategy, and interview prep.</p>
        </div>

        <div style={{ background: C.bgCard, borderRadius: 20, padding: "32px", border: `1px solid ${C.border}` }}>
          <ProgressBar />
          <CareerStep step={step} setStep={setStep} profile={profile} setProfile={setProfile} results={results} updateResults={updateResults} exportPDF={exportPDF} inputStyle={inputStyle} />
        </div>
      </div>
    </div>
  );
}

function CareerStep({ step, setStep, profile, setProfile, results, updateResults, exportPDF, inputStyle }) {
  const [ai, setAi] = useState("");
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState("");

  const run = async (sys, usr, key) => {
    setLoading(true); setAi("");
    const res = await callClaude(sys, usr);
    setAi(res); updateResults(key, res); setLoading(false);
    const eventMap = { profile: 'career_profile_analyzed', resume: 'resume_reviewed', jobs: 'job_search_strategy_generated', prep: 'interview_prep_generated' };
    if (eventMap[key]) pendo.track(eventMap[key], { role: profile.role, industry: profile.industry, yearsExperience: profile.years });
  };

  if (step === 0) return (
    <div>
      <h3 style={{ fontSize: 18, fontWeight: 800, margin: "0 0 20px" }}>🙋 Tell us about yourself</h3>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
        {[["Most recent job title *", "role", "e.g. Product Manager"], ["Industry", "industry", "e.g. SaaS, Finance"], ["Years of experience", "years", "e.g. 5 years"], ["Top skills *", "skills", "e.g. Python, leadership"]].map(([label, key, ph]) => (
          <div key={key}>
            <label style={{ fontSize: 12, fontWeight: 700, color: C.muted, display: "block", marginBottom: 6, letterSpacing: 0.5 }}>{label.toUpperCase()}</label>
            <input value={profile[key]} onChange={e => setProfile({ ...profile, [key]: e.target.value })} placeholder={ph}
              style={inputStyle} onFocus={e => e.target.style.borderColor = C.accent} onBlur={e => e.target.style.borderColor = C.border} />
          </div>
        ))}
      </div>
      <label style={{ fontSize: 12, fontWeight: 700, color: C.muted, display: "block", marginBottom: 6, letterSpacing: 0.5 }}>WHAT ARE YOU LOOKING FOR NEXT?</label>
      <Textarea rows={2} value={profile.goal} onChange={v => setProfile({ ...profile, goal: v })} placeholder="e.g. Senior role, pivot to a different industry..." />
      <div style={{ marginTop: 20, display: "flex", gap: 12, alignItems: "center" }}>
        <Btn onClick={async () => { const res = await run("You are a compassionate career coach. Give 3–4 short warm actionable insights about their transferable strengths and target roles. Use bullet points. Under 200 words.", `Role:${profile.role} Industry:${profile.industry} Years:${profile.years} Skills:${profile.skills} Goal:${profile.goal}`, "profile"); if (res && !res.startsWith("⚠️") && typeof pendo !== "undefined") { pendo.track("career_profile_analyzed", { role: profile.role, industry: profile.industry, years_experience: profile.years, skills: profile.skills, has_goal: Boolean(profile.goal) }); } }} disabled={!profile.role || !profile.skills || loading}>{loading ? "Analyzing…" : "✦ Get AI insights"}</Btn>
        {ai && <Btn onClick={() => { setStep(1); setAi(""); }}>Next →</Btn>}
      </div>
      <AIBox loading={loading} text={ai} />
    </div>
  );

  if (step === 1) return (
    <div>
      <h3 style={{ fontSize: 18, fontWeight: 800, margin: "0 0 8px" }}>📄 Resume Review</h3>
      <p style={{ color: C.muted, fontSize: 14, marginBottom: 20 }}>Paste your resume or a few bullet points for instant expert feedback.</p>
      <Textarea rows={9} value={text} onChange={setText} placeholder={"Paste your resume text here...\n\n• Led cross-functional team of 8 to deliver...\n• Managed $2M budget and reduced costs by..."} />
      <div style={{ marginTop: 16, display: "flex", gap: 12, alignItems: "center" }}>
        <Btn onClick={async () => { const res = await run("You are an expert resume coach. Give specific feedback in 4 areas: (1) Impact & metrics (2) Wording & clarity (3) Structure tips (4) Rewrite one weak bullet as a strong example. Use bold headers.", `Profile:${profile.role},${profile.skills}\nResume:\n${text}`, "resume"); if (res && !res.startsWith("⚠️") && typeof pendo !== "undefined") { pendo.track("resume_reviewed", { resume_text_length: text.length, role: profile.role, skills: profile.skills }); } }} disabled={!text || loading}>{loading ? "Reviewing…" : "✦ Review my resume"}</Btn>
        {ai && <Btn onClick={() => { setStep(2); setAi(""); setText(""); }}>Next →</Btn>}
      </div>
      <AIBox loading={loading} text={ai} />
    </div>
  );

  if (step === 2) return (
    <div>
      <h3 style={{ fontSize: 18, fontWeight: 800, margin: "0 0 8px" }}>🔍 Job Search Strategy</h3>
      <p style={{ color: C.muted, fontSize: 14, marginBottom: 20 }}>Tell us your target and get a complete search plan.</p>
      <Textarea rows={2} value={text} onChange={setText} placeholder="e.g. Senior Product Manager at a startup, open to remote..." />
      <div style={{ marginTop: 16, display: "flex", gap: 12, alignItems: "center" }}>
        <Btn onClick={async () => { const res = await run("You are a career strategist. Give: (1) 5 specific job titles to search with short explanation (2) 4 best platforms for this role (3) 3 networking moves for this week (4) One LinkedIn tip. Be specific.", `Background:${profile.role},${profile.industry},${profile.years},${profile.skills}\nTarget:${text || profile.goal}`, "jobs"); if (res && !res.startsWith("⚠️") && typeof pendo !== "undefined") { pendo.track("job_search_strategy_generated", { has_custom_target: Boolean(text), role: profile.role, industry: profile.industry, years_experience: profile.years, skills: profile.skills }); } }} disabled={loading}>{loading ? "Building…" : "✦ Build my plan"}</Btn>
        {ai && <Btn onClick={() => { setStep(3); setAi(""); setText(""); }}>Next →</Btn>}
      </div>
      <AIBox loading={loading} text={ai} />
    </div>
  );

  if (step === 3) return (
    <div>
      <h3 style={{ fontSize: 18, fontWeight: 800, margin: "0 0 8px" }}>🎯 Interview Preparation</h3>
      <p style={{ color: C.muted, fontSize: 14, marginBottom: 20 }}>Paste a job description and get tailored interview questions + tips.</p>
      <Textarea rows={7} value={text} onChange={setText} placeholder="Paste the job description here..." />
      <div style={{ marginTop: 16, display: "flex", gap: 12, alignItems: "center" }}>
        <Btn onClick={async () => { const res = await run("You are an interview coach. Give: (1) 5 tailored interview questions for this role (2) For each, a specific tip using their background (3) 2 questions they should ask the interviewer. Be specific.", `Candidate:${profile.role},${profile.skills},${profile.years}\nJob:\n${text}`, "prep"); if (res && !res.startsWith("⚠️") && typeof pendo !== "undefined") { pendo.track("interview_prep_generated", { job_description_length: text.length, role: profile.role, skills: profile.skills, years_experience: profile.years }); } }} disabled={!text || loading}>{loading ? "Preparing…" : "✦ Prepare me"}</Btn>
        {ai && <Btn onClick={() => { setStep(4); setAi(""); setText(""); }}>Next: Export →</Btn>}
      </div>
      <AIBox loading={loading} text={ai} />
    </div>
  );

  if (step === 4) {
    const has = results.profile || results.resume || results.jobs || results.prep;
    return (
      <div>
        <h3 style={{ fontSize: 18, fontWeight: 800, margin: "0 0 8px" }}>📥 Export Your Report</h3>
        <p style={{ color: C.muted, fontSize: 14, marginBottom: 24 }}>Download everything as a clean PDF — your profile insights, resume feedback, job strategy, and interview prep.</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 28 }}>
          {[["🙋", "Profile Insights", "profile"], ["📄", "Resume Feedback", "resume"], ["🔍", "Job Strategy", "jobs"], ["🎯", "Interview Prep", "prep"]].map(([icon, label, key]) => (
            <div key={key} style={{ background: results[key] ? `${C.accent}12` : C.bgCard, border: `1.5px solid ${results[key] ? C.accent + "55" : C.border}`, borderRadius: 12, padding: "16px", display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 22 }}>{icon}</span>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: results[key] ? C.accent : C.muted }}>{label}</div>
                <div style={{ fontSize: 11, color: results[key] ? C.accent : C.border }}>{results[key] ? "✓ Ready" : "Not completed"}</div>
              </div>
            </div>
          ))}
        </div>
        {!has && <div style={{ background: "#2d1a0a", border: "1px solid #92400e", borderRadius: 10, padding: "12px 16px", marginBottom: 20, color: "#fbbf24", fontSize: 14 }}>⚠️ Complete at least one step to include content in the PDF.</div>}
        <Btn onClick={exportPDF} disabled={!has}>⬇ Download PDF Report</Btn>
        <div style={{ marginTop: 16, background: "#0d1626", border: `1px solid ${C.accent}33`, borderRadius: 10, padding: "14px 16px" }}><p style={{ color: C.accent, fontSize: 13, margin: "0 0 6px", fontWeight: 700 }}>📋 How to save your PDF:</p><p style={{ color: C.muted, fontSize: 12, margin: 0, lineHeight: 1.8 }}>1. Click the button — a new tab opens automatically<br/>2. A Print dialog appears in a few seconds<br/>3. Set Destination to "Save as PDF"<br/>4. Click Save ✅<br/><span style={{ color: "#f59e0b" }}>⚠️ Nothing opening? Allow pop-ups for this page and try again.</span></p></div>
      </div>
    );
  }
}

// ── FINANCE PAGE ───────────────────────────────────────────────
function Finance({ onBack }) {
  const [data, setData] = useState({ savings: "", monthly: "", notice: "", dependents: "", fixed: "" });
  const [ai, setAi] = useState("");
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true); setAi("");
    const res = await callClaude(
      "You are a compassionate personal finance advisor helping someone who just got laid off. Based on their financial situation, provide: (1) Their estimated runway in months (2) A realistic monthly budget breakdown with specific amounts (3) Top 3 expenses to cut immediately with practical tips (4) 3 ways to stretch their savings further (5) One emergency income idea they can start this week. Be specific with numbers. Use a warm but practical tone. Format with clear numbered sections and bold headers.",
      `Savings: ₹${data.savings}\nMonthly expenses currently: ₹${data.monthly}\nNotice period / severance: ${data.notice}\nDependents: ${data.dependents}\nBiggest fixed costs: ${data.fixed}`
    );
    setAi(res); setLoading(false);
    pendo.track('financial_plan_generated', { hasSeverance: !!data.notice, hasDependents: !!data.dependents, hasFixedCosts: !!data.fixed });
  };

  const ready = data.savings && data.monthly;

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.text, fontFamily: "'Inter', system-ui, sans-serif", padding: "40px 24px" }}>
      <div style={{ maxWidth: 620, margin: "0 auto" }}>
        <Back onClick={onBack} />
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: `${C.accentGold}18`, border: `1px solid ${C.accentGold}44`, borderRadius: 99, padding: "6px 16px", marginBottom: 16, fontSize: 12, color: C.accentGold, fontWeight: 700, letterSpacing: 1 }}>💰 FINANCIAL PLANNING</div>
          <h1 style={{ fontSize: 32, fontWeight: 900, margin: "0 0 10px", letterSpacing: -1 }}>Protect your runway.</h1>
          <p style={{ color: C.muted, fontSize: 16, lineHeight: 1.7, margin: 0 }}>Know exactly how long your savings last and where to cut smart — not desperately.</p>
        </div>

        <div style={{ background: C.bgCard, borderRadius: 20, padding: "32px", border: `1px solid ${C.border}` }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
            {[
              ["Total savings (₹) *", "savings", "e.g. 200000"],
              ["Monthly expenses (₹) *", "monthly", "e.g. 35000"],
              ["Notice period / severance", "notice", "e.g. 2 months salary"],
              ["Number of dependents", "dependents", "e.g. 2 (spouse + child)"],
            ].map(([label, key, ph]) => (
              <div key={key}>
                <label style={{ fontSize: 12, fontWeight: 700, color: C.muted, display: "block", marginBottom: 6, letterSpacing: 0.5 }}>{label.toUpperCase()}</label>
                <input value={data[key]} onChange={e => setData({ ...data, [key]: e.target.value })} placeholder={ph}
                  style={{ width: "100%", boxSizing: "border-box", padding: "12px 14px", borderRadius: 10, border: `1.5px solid ${C.border}`, fontSize: 14, fontFamily: "inherit", outline: "none", color: C.text, background: "#0d1626", transition: "border-color 0.2s" }}
                  onFocus={e => e.target.style.borderColor = C.accentGold} onBlur={e => e.target.style.borderColor = C.border} />
              </div>
            ))}
          </div>
          <div style={{ marginBottom: 24 }}>
            <label style={{ fontSize: 12, fontWeight: 700, color: C.muted, display: "block", marginBottom: 6, letterSpacing: 0.5 }}>BIGGEST FIXED COSTS</label>
            <Textarea rows={2} value={data.fixed} onChange={v => setData({ ...data, fixed: v })} placeholder="e.g. Rent ₹15,000, EMI ₹8,000, insurance..." color={C.accentGold} />
          </div>
          <Btn variant="gold" onClick={generate} disabled={!ready || loading}>{loading ? "Calculating…" : "✦ Build my survival budget"}</Btn>
          <AIBox loading={loading} text={ai} color={C.accentGold} />
        </div>
      </div>
    </div>
  );
}

// ── APP ROOT ───────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("home");
  const pages = {
    home: <Landing onNav={setPage} />,
    mental: <MentalHealth onBack={() => setPage("home")} />,
    career: <Career onBack={() => setPage("home")} />,
    finance: <Finance onBack={() => setPage("home")} />,
  };
  return (
    <>
      {/* Reset default browser margin/background so no stray border shows around the app */}
      <style>{`
        * { box-sizing: border-box; }
        html, body { margin: 0; padding: 0; background: ${C.bg}; }
      `}</style>
      {pages[page] || pages.home}
    </>
  );
}
