import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation } from "convex/react";
import { useUser, SignInButton, UserButton } from "@clerk/clerk-react";
import { api } from "../convex/_generated/api";

// ── Constants ──────────────────────────────────────────────────────────────
const FAST_START = new Date("2026-02-18T19:00:00");
const FAST_END   = new Date("2026-03-20T19:00:00");
const TOTAL_DAYS = 30;

const DAILY_INTENTIONS = [
  { theme: "The Threshold", intention: "I stand at the edge of the ordinary. Today I release what no longer serves and step into the sacred unknown.", scripture: "Be still and know." },
  { theme: "Silence", intention: "I let silence be my teacher. In the quiet, my true voice grows stronger.", scripture: "Stillness is not emptiness — it is fullness waiting to be recognized." },
  { theme: "Surrender", intention: "I release control. I surrender the outcome and trust the process that is already unfolding.", scripture: "Let go and let the deeper wisdom lead." },
  { theme: "The Body as Temple", intention: "I honor this vessel. Every cell is cleansing. Every breath is a prayer of restoration.", scripture: "The body knows how to heal when we stop standing in its way." },
  { theme: "Clarity Emerging", intention: "The fog is lifting. I welcome the clarity that comes when distraction is removed.", scripture: "Truth doesn't shout. It whispers. Now I am quiet enough to hear it." },
  { theme: "Purpose", intention: "My purpose is not something I find — it is something I remember. Today I remember.", scripture: "You were made for more than ordinary." },
  { theme: "Strength", intention: "The strength I am building is not just physical. It is the strength of a disciplined spirit.", scripture: "I am stronger than my cravings, my fears, my habits." },
  { theme: "Autophagy & Renewal", intention: "My cells are feasting on what no longer belongs. Renewal is happening in the unseen places.", scripture: "Death and rebirth are the same river." },
  { theme: "Alignment", intention: "I ask today: where am I out of alignment? I listen without judgment and return to center.", scripture: "Alignment is not a destination. It is a daily homecoming." },
  { theme: "Gratitude", intention: "Even in the fast, I am rich. I count what cannot be taken: wisdom, love, presence, purpose.", scripture: "Gratitude is the frequency of abundance." },
  { theme: "Mental Sovereignty", intention: "My mind is mine. No gossip, no complaint, no noise. Today I am the gatekeeper of my own thoughts.", scripture: "What I feed, grows. I choose carefully." },
  { theme: "Ancestors & Legacy", intention: "I fast on behalf of something larger than myself. I carry my lineage and I build for those who come after.", scripture: "I am the answer to someone's prayer." },
  { theme: "The Midpoint", intention: "I have come too far to return and not far enough to stop. I rest in this sacred middle place.", scripture: "The breakthrough is always on the other side of the breakdown." },
  { theme: "Vision", intention: "Today I sit with my vision without rushing it. I let it become more vivid, more specific, more mine.", scripture: "Where there is no vision, the people perish." },
  { theme: "Detachment", intention: "I release attachment to how things must look. I hold my desires without gripping them.", scripture: "Open hands receive more than closed fists." },
  { theme: "Deep Healing", intention: "Something deep is healing now — something older than this fast. I give it space and time and love.", scripture: "Healing is not linear. It is layered." },
  { theme: "Solitude", intention: "I am good company for myself. In solitude I discover I lack nothing essential.", scripture: "The one who knows how to be alone is never lonely." },
  { theme: "Discernment", intention: "I ask my body, my spirit, and my mind to speak clearly. I practice listening to all three.", scripture: "Discernment is wisdom in motion." },
  { theme: "Identity", intention: "I am not my habits, my hunger, my history. Today I remember who I truly am beneath all of that.", scripture: "Beneath every mask is the face you were born with." },
  { theme: "Courage", intention: "The fast is an act of courage. I carry that courage into every other area of my life today.", scripture: "Do the thing you fear and the death of fear is certain." },
  { theme: "Spiritual Wealth", intention: "I am accumulating something the world cannot measure. Clarity. Discipline. Depth. These are my true assets.", scripture: "Inner wealth cannot be taken." },
  { theme: "Release", intention: "I release an old story today. I write the new one with intention, not by default.", scripture: "The prison was only as strong as the belief in its walls." },
  { theme: "Flow", intention: "I stop forcing. I return to flow. My work, my giving, my being — all from ease and alignment.", scripture: "The river does not struggle to reach the sea." },
  { theme: "The Long Game", intention: "This fast is one chapter. I am writing a long and worthy book. I write with patience and vision.", scripture: "A tree that survives the storm grew deep roots in the quiet." },
  { theme: "Service", intention: "Everything I am building is in service of others. That remembrance gives this fast its deepest meaning.", scripture: "The purpose of a candle is to give light." },
  { theme: "Integration", intention: "I am not separating spiritual from business, sacred from practical. I am weaving them into one life.", scripture: "Wholeness is the work." },
  { theme: "The Unseen Work", intention: "Most of what is transforming cannot be seen yet. I trust what is happening beneath the surface.", scripture: "The seed does not announce the flower." },
  { theme: "Completion", intention: "I am not finishing — I am arriving. This fast has been a portal and I walk through it changed.", scripture: "Every ending is a threshold." },
  { theme: "New Ground", intention: "I stand on ground I have never stood before. The view from here is different. I take it all in.", scripture: "You cannot step into the same river twice." },
  { theme: "The Return", intention: "I return to the world renewed — not with more noise, but with more light. I carry the fast within me always.", scripture: "Go forth and be what you have become." },
];

const PRACTICES = [
  { id: "morning_prayer",     label: "Morning Prayer",     time: "AM"  },
  { id: "morning_meditation", label: "Morning Meditation", time: "AM"  },
  { id: "journaling",         label: "Journaling",         time: "AM"  },
  { id: "breathwork",         label: "Breathwork",         time: "ANY" },
  { id: "spiritual_reading",  label: "Spiritual Reading",  time: "ANY" },
  { id: "movement",           label: "Movement / Walk",    time: "ANY" },
  { id: "evening_meditation", label: "Evening Meditation", time: "PM"  },
  { id: "evening_prayer",     label: "Evening Prayer",     time: "PM"  },
];

const MEASUREMENT_FIELDS = [
  { key: "weight", label: "Weight",  unit: "lbs", isWeight: true },
  { key: "neck",   label: "Neck",    unit: "in" },
  { key: "chest",  label: "Chest",   unit: "in" },
  { key: "waist",  label: "Waist",   unit: "in" },
  { key: "hips",   label: "Hips",    unit: "in" },
  { key: "bicep",  label: "Bicep",   unit: "in" },
  { key: "tricep", label: "Tricep",  unit: "in" },
  { key: "wrist",  label: "Wrist",   unit: "in" },
  { key: "thigh",  label: "Thigh",   unit: "in" },
  { key: "knee",   label: "Knee",    unit: "in" },
  { key: "calf",   label: "Calf",    unit: "in" },
  { key: "ankle",  label: "Ankle",   unit: "in" },
];

const TABS = ["Today", "Journal", "History", "Measurements"];

// ── Helpers ────────────────────────────────────────────────────────────────
function getDayNumber() {
  const now = new Date();
  if (now < FAST_START) return 1;
  if (now > FAST_END)   return TOTAL_DAYS;
  return Math.min(Math.floor((now - FAST_START) / (1000 * 60 * 60 * 24)) + 1, TOTAL_DAYS);
}

function getDateForDay(dayNum) {
  const d = new Date(FAST_START);
  d.setDate(d.getDate() + dayNum - 1);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function emptyMeasurements() {
  const obj = { energy: "", notes: "" };
  MEASUREMENT_FIELDS.forEach(f => { obj[f.key] = ""; });
  return obj;
}

function calcDiff(start, end) {
  const results = {};
  let totalInches = 0, weightDiff = null;
  MEASUREMENT_FIELDS.forEach(f => {
    const s = parseFloat(start?.[f.key]);
    const e = parseFloat(end?.[f.key]);
    if (!isNaN(s) && !isNaN(e)) {
      const diff = s - e;
      results[f.key] = { start: s, end: e, diff };
      if (f.isWeight) weightDiff = diff;
      else totalInches += diff;
    }
  });
  return { results, totalInches, weightDiff };
}

// ── Shared styles ──────────────────────────────────────────────────────────
const labelStyle = {
  fontFamily: "'Jost', sans-serif", fontSize: "0.65rem", letterSpacing: "0.3em",
  color: "#7a7060", display: "block", marginBottom: "8px",
};

// ── Sub-components ─────────────────────────────────────────────────────────
function SectionHeader({ icon, label }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:"10px", marginBottom:"14px" }}>
      <span style={{ color:"#c9a84c", fontSize:"1rem" }}>{icon}</span>
      <div style={{ fontFamily:"'Jost', sans-serif", fontSize:"0.65rem", letterSpacing:"0.3em", color:"#7a7060" }}>{label}</div>
      <div style={{ flex:1, height:"1px", background:"#1e1b14" }} />
    </div>
  );
}

function DayNav({ day, setDay, currentDay }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:"12px", marginBottom:"24px" }}>
      <button onClick={() => setDay(Math.max(1, day - 1))} style={{ background:"transparent", border:"1px solid #2e2a20", color:"#7a7060", width:"36px", height:"36px", borderRadius:"2px", cursor:"pointer", fontSize:"1rem", display:"flex", alignItems:"center", justifyContent:"center" }}>‹</button>
      <div style={{ flex:1, textAlign:"center" }}>
        <div style={{ fontFamily:"'Jost', sans-serif", fontSize:"0.6rem", letterSpacing:"0.3em", color:"#7a7060" }}>{day === currentDay ? "TODAY" : "VIEWING"}</div>
        <div style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:"1.15rem", color:"#c9a84c" }}>Day {day} · {getDateForDay(day)}</div>
      </div>
      <button onClick={() => setDay(Math.min(TOTAL_DAYS, day + 1))} style={{ background:"transparent", border:"1px solid #2e2a20", color:"#7a7060", width:"36px", height:"36px", borderRadius:"2px", cursor:"pointer", fontSize:"1rem", display:"flex", alignItems:"center", justifyContent:"center" }}>›</button>
    </div>
  );
}

function MeasurementDisplay({ data, onEdit, editLabel }) {
  if (!data) return null;
  return (
    <div>
      <div style={{ background:"linear-gradient(135deg,#13100a,#1a1710)", border:"1px solid #2e2a20", borderRadius:"4px", padding:"24px", marginBottom:"16px" }}>
        {data.recordedAt && (
          <div style={{ fontFamily:"'Jost', sans-serif", fontSize:"0.6rem", letterSpacing:"0.3em", color:"#7a7060", marginBottom:"16px" }}>
            RECORDED {new Date(data.recordedAt).toLocaleDateString("en-US", { month:"short", day:"numeric", year:"numeric" }).toUpperCase()}
          </div>
        )}
        {MEASUREMENT_FIELDS.filter(f => data[f.key]).map(f => (
          <div key={f.key} style={{ display:"flex", justifyContent:"space-between", padding:"10px 0", borderBottom:"1px solid #1a1710" }}>
            <span style={{ fontFamily:"'Jost', sans-serif", fontSize:"0.75rem", color:"#7a7060" }}>{f.label}</span>
            <span style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:"1.1rem", color:"#c9a84c" }}>{data[f.key]} <span style={{ fontSize:"0.7rem", color:"#7a6c50" }}>{f.unit}</span></span>
          </div>
        ))}
        {data.energy && (
          <div style={{ display:"flex", justifyContent:"space-between", padding:"10px 0", borderBottom:"1px solid #1a1710" }}>
            <span style={{ fontFamily:"'Jost', sans-serif", fontSize:"0.75rem", color:"#7a7060" }}>Energy Level</span>
            <span style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:"1.1rem", color:"#c9a84c" }}>{data.energy} <span style={{ fontSize:"0.7rem", color:"#7a6c50" }}>/ 10</span></span>
          </div>
        )}
        {data.notes && (
          <div style={{ marginTop:"14px" }}>
            <div style={{ fontFamily:"'Jost', sans-serif", fontSize:"0.6rem", letterSpacing:"0.3em", color:"#4a4535", marginBottom:"6px" }}>REFLECTIONS</div>
            <div style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:"0.9rem", color:"#7a6c50", fontStyle:"italic", lineHeight:1.7 }}>{data.notes}</div>
          </div>
        )}
      </div>
      <button className="btn-ghost" onClick={onEdit}>Update {editLabel} Measurements</button>
    </div>
  );
}

function MeasurementForm({ draft, setDraft, onSave, onCancel, notesPlaceholder, showCancel, saveStatus }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:"14px" }}>
      {MEASUREMENT_FIELDS.map(f => (
        <div key={f.key}>
          <label style={labelStyle}>{f.label.toUpperCase()} ({f.unit})</label>
          <input type="number" placeholder={f.isWeight ? "e.g. 165" : "e.g. 12"} value={draft[f.key] || ""}
            onChange={e => setDraft({...draft, [f.key]: e.target.value})} />
        </div>
      ))}
      <div>
        <label style={labelStyle}>ENERGY LEVEL (1–10)</label>
        <input type="number" min="1" max="10" placeholder="e.g. 6" value={draft.energy || ""}
          onChange={e => setDraft({...draft, energy: e.target.value})} />
      </div>
      <div>
        <label style={labelStyle}>REFLECTIONS</label>
        <textarea placeholder={notesPlaceholder} value={draft.notes || ""}
          onChange={e => setDraft({...draft, notes: e.target.value})} />
      </div>
      <div style={{ display:"flex", gap:"12px", alignItems:"center" }}>
        <button className="btn-gold" onClick={onSave} style={{ flex:1 }}>Save Measurements</button>
        {showCancel && <button className="btn-ghost" onClick={onCancel}>Cancel</button>}
      </div>
      {saveStatus && <span style={{ fontFamily:"'Jost', sans-serif", fontSize:"0.75rem", color:"#c9a84c" }}>{saveStatus}</span>}
    </div>
  );
}

// ── Main App ───────────────────────────────────────────────────────────────
export default function App() {
  const { isSignedIn, user, isLoaded } = useUser();
  const [activeTab,    setActiveTab]    = useState("Today");
  const [currentDay]                   = useState(getDayNumber());
  const [todayDayView, setTodayDayView] = useState(getDayNumber());
  const [measTab,      setMeasTab]      = useState("start");
  const [showStartForm, setShowStartForm] = useState(false);
  const [showEndForm,   setShowEndForm]   = useState(false);
  const [startDraft,   setStartDraft]   = useState(emptyMeasurements());
  const [endDraft,     setEndDraft]     = useState(emptyMeasurements());
  const [journalDraft, setJournalDraft] = useState({ weight:"", emotional:"", mental:"", physical:"", spiritual:"", gratitude:"", morning_notes:"", evening_notes:"" });
  const [saveStatus,   setSaveStatus]   = useState("");

  // ── Convex queries (userId now comes from auth, not args) ──
  const startData  = useQuery(api.measurements.get, isSignedIn ? { type: "start" } : "skip");
  const endData    = useQuery(api.measurements.get, isSignedIn ? { type: "end"   } : "skip");
  const allLogs    = useQuery(api.dailyLogs.getAll, isSignedIn ? {} : "skip");

  // ── Convex mutations ──
  const saveMeasurement  = useMutation(api.measurements.save);
  const saveLog          = useMutation(api.dailyLogs.save);
  const togglePracticeFn = useMutation(api.dailyLogs.togglePractice);

  // Sync journal draft when day changes
  useEffect(() => {
    if (!allLogs) return;
    const log = allLogs[todayDayView] || {};
    setJournalDraft({
      weight:        log.weight        || "",
      emotional:     log.emotional     || "",
      mental:        log.mental        || "",
      physical:      log.physical      || "",
      spiritual:     log.spiritual     || "",
      gratitude:     log.gratitude     || "",
      morning_notes: log.morning_notes || "",
      evening_notes: log.evening_notes || "",
    });
  }, [todayDayView, allLogs]);

  // Pre-fill measurement drafts when data loads
  useEffect(() => { if (startData) setStartDraft(startData); }, [startData]);
  useEffect(() => { if (endData)   setEndDraft(endData);     }, [endData]);

  function flash(msg) { setSaveStatus(msg); setTimeout(() => setSaveStatus(""), 2500); }

  async function handleSaveStart() {
    await saveMeasurement({ type: "start", ...startDraft, recordedAt: new Date().toISOString() });
    setShowStartForm(false); flash("Saved ✓");
  }

  async function handleSaveEnd() {
    await saveMeasurement({ type: "end", ...endDraft, recordedAt: new Date().toISOString() });
    setShowEndForm(false); flash("Saved ✓");
  }

  async function handleSaveJournal() {
    await saveLog({ day: todayDayView, ...journalDraft, savedAt: new Date().toISOString() });
    flash("Saved ✓");
  }

  async function togglePractice(day, practiceId) {
    await togglePracticeFn({ day, practiceId });
  }

  const progress = Math.min((currentDay / TOTAL_DAYS) * 100, 100);
  const todayIntention = DAILY_INTENTIONS[(todayDayView - 1) % DAILY_INTENTIONS.length];
  const { results: diffResults, totalInches, weightDiff } = calcDiff(startData, endData);

  if (!isLoaded) return (
    <div style={{ background:"#0d0b0e", minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center" }}>
      <div style={{ color:"#c9a84c", fontFamily:"Georgia, serif", fontSize:"1.2rem", letterSpacing:"0.3em" }}>PREPARING YOUR SANCTUARY…</div>
    </div>
  );

  if (!isSignedIn) return (
    <div style={{ background:"#0d0b0e", minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column", gap:"32px" }}>
      <div style={{ textAlign:"center" }}>
        <div style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.65rem", letterSpacing:"0.4em", color:"#7a7060", marginBottom:"12px" }}>Sacred Fast · 30 Days</div>
        <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"2.4rem", fontWeight:300, color:"#e8dfc8", lineHeight:1.1, marginBottom:"8px" }}>Jaye's Journey</div>
        <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"1rem", color:"#7a6c50", fontStyle:"italic" }}>Sign in to begin your sacred record.</div>
      </div>
      <SignInButton mode="modal">
        <button className="btn-gold" style={{ padding:"14px 40px", fontSize:"0.9rem" }}>Sign In with Google</button>
      </SignInButton>
    </div>
  );

  const loading = startData === undefined || allLogs === undefined;

  if (loading) return (
    <div style={{ background:"#0d0b0e", minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center" }}>
      <div style={{ color:"#c9a84c", fontFamily:"Georgia, serif", fontSize:"1.2rem", letterSpacing:"0.3em" }}>PREPARING YOUR SANCTUARY…</div>
    </div>
  );

  return (
    <div style={{ background:"#0d0b0e", minHeight:"100vh", color:"#e8dfc8", fontFamily:"'Georgia', serif", maxWidth:"480px", margin:"0 auto" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=Jost:wght@300;400;500&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }
        body { background:#0d0b0e; }
        textarea { background:#1a1710; border:1px solid #2e2a20; color:#e8dfc8; font-family:'Georgia',serif; font-size:0.9rem; line-height:1.7; padding:12px; border-radius:4px; width:100%; resize:vertical; min-height:80px; outline:none; transition:border-color 0.2s; }
        textarea:focus { border-color:#c9a84c; }
        input[type="number"] { background:#1a1710; border:1px solid #2e2a20; color:#e8dfc8; font-family:'Georgia',serif; font-size:0.95rem; padding:10px 14px; border-radius:4px; width:100%; outline:none; transition:border-color 0.2s; }
        input:focus { border-color:#c9a84c; }
        .btn-gold { background:#c9a84c; color:#0d0b0e; border:none; padding:12px 28px; font-family:'Jost',sans-serif; font-weight:500; font-size:0.85rem; letter-spacing:0.15em; text-transform:uppercase; cursor:pointer; border-radius:2px; transition:opacity 0.2s; }
        .btn-gold:hover { opacity:0.85; }
        .btn-ghost { background:transparent; color:#7a7060; border:1px solid #2e2a20; padding:10px 20px; font-family:'Jost',sans-serif; font-size:0.8rem; letter-spacing:0.1em; text-transform:uppercase; cursor:pointer; border-radius:2px; transition:all 0.2s; }
        .btn-ghost:hover { border-color:#c9a84c; color:#c9a84c; }
        .divider { border:none; border-top:1px solid #1e1b14; margin:20px 0; }
        .fade-in { animation:fadeIn 0.35s ease; }
        @keyframes fadeIn { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:translateY(0); } }
        .practice-item { display:flex; align-items:center; gap:12px; padding:11px 14px; border:1px solid #2e2a20; border-radius:4px; cursor:pointer; transition:all 0.2s; background:#0f0e0a; user-select:none; }
        .practice-item.done { background:#111009; border-color:#2a2518; }
        .check-box { width:18px; height:18px; border:1.5px solid #3a3020; border-radius:2px; display:flex; align-items:center; justify-content:center; flex-shrink:0; transition:all 0.2s; }
        .check-box.checked { background:#c9a84c; border-color:#c9a84c; }
        ::-webkit-scrollbar { width:4px; }
        ::-webkit-scrollbar-track { background:#0d0b0e; }
        ::-webkit-scrollbar-thumb { background:#2e2a20; border-radius:2px; }
      `}</style>

      {/* Header */}
      <div style={{ padding:"32px 24px 20px", borderBottom:"1px solid #1e1b14" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
          <div>
            <div style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.65rem", letterSpacing:"0.4em", color:"#7a7060", marginBottom:"6px" }}>Sacred Fast · 30 Days</div>
            <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"2.1rem", fontWeight:300, color:"#e8dfc8", lineHeight:1.1 }}>Jaye's Journey</div>
          </div>
          <UserButton afterSignOutUrl="/" />
        </div>
        <div style={{ marginTop:"20px" }}>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"8px" }}>
            <span style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.75rem", color:"#7a7060" }}>DAY {currentDay} OF {TOTAL_DAYS}</span>
            <span style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.75rem", color:"#c9a84c" }}>{Math.round(progress)}% COMPLETE</span>
          </div>
          <div style={{ height:"3px", background:"#1e1b14", borderRadius:"2px", overflow:"hidden" }}>
            <div style={{ height:"100%", width:`${progress}%`, background:"linear-gradient(90deg,#7a5c1e,#c9a84c)", borderRadius:"2px", transition:"width 1s ease" }} />
          </div>
          <div style={{ display:"flex", justifyContent:"space-between", marginTop:"6px" }}>
            <span style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.65rem", color:"#4a4535" }}>Feb 18</span>
            <span style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.65rem", color:"#4a4535" }}>Mar 20</span>
          </div>
        </div>
      </div>

      {/* Nav */}
      <div style={{ display:"flex", borderBottom:"1px solid #1e1b14" }}>
        {TABS.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={{
            flex:1, background:"transparent", border:"none",
            borderBottom: activeTab === tab ? "2px solid #c9a84c" : "2px solid transparent",
            color: activeTab === tab ? "#c9a84c" : "#4a4535",
            padding:"14px 6px", fontFamily:"'Jost',sans-serif", fontSize:"0.65rem",
            letterSpacing:"0.12em", textTransform:"uppercase", cursor:"pointer",
          }}>{tab}</button>
        ))}
      </div>

      <div style={{ padding:"24px", paddingBottom:"48px" }} className="fade-in">

        {/* ── TODAY ── */}
        {activeTab === "Today" && (
          <div>
            <DayNav day={todayDayView} setDay={setTodayDayView} currentDay={currentDay} />

            <div style={{ background:"linear-gradient(135deg,#13100a,#1a1710)", border:"1px solid #2e2a20", borderTop:"3px solid #c9a84c", padding:"24px", borderRadius:"4px", marginBottom:"20px" }}>
              <div style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.6rem", letterSpacing:"0.4em", color:"#7a7060", marginBottom:"8px" }}>TODAY'S THEME</div>
              <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"1.6rem", color:"#c9a84c", fontWeight:300, marginBottom:"14px" }}>{todayIntention.theme}</div>
              <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"1rem", lineHeight:1.8, color:"#c4b896", marginBottom:"16px", fontStyle:"italic" }}>"{todayIntention.intention}"</div>
              <div style={{ borderTop:"1px solid #2e2a20", paddingTop:"14px" }}>
                <div style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.6rem", letterSpacing:"0.3em", color:"#4a4535", marginBottom:"6px" }}>MANTRA</div>
                <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"0.9rem", color:"#7a6c50" }}>{todayIntention.scripture}</div>
              </div>
            </div>

            {/* Practices checklist */}
            <div style={{ marginBottom:"20px" }}>
              <div style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.6rem", letterSpacing:"0.35em", color:"#7a7060", marginBottom:"12px" }}>DAILY PRACTICES</div>
              <div style={{ display:"flex", flexDirection:"column", gap:"8px" }}>
                {PRACTICES.map(p => {
                  const done = !!(allLogs?.[todayDayView]?.practices?.[p.id]);
                  return (
                    <div key={p.id} className={`practice-item${done ? " done" : ""}`} onClick={() => togglePractice(todayDayView, p.id)}>
                      <div className={`check-box${done ? " checked" : ""}`}>
                        {done && <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4l3 3 5-6" stroke="#0d0b0e" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                      </div>
                      <span style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.8rem", color: done ? "#5a5040" : "#c4b896", textDecoration: done ? "line-through" : "none", flex:1, transition:"all 0.2s" }}>{p.label}</span>
                      <span style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.6rem", color:"#4a4535" }}>{p.time}</span>
                    </div>
                  );
                })}
              </div>
              <div style={{ marginTop:"10px", textAlign:"right", fontFamily:"'Jost',sans-serif", fontSize:"0.65rem", color:"#c9a84c" }}>
                {Object.values(allLogs?.[todayDayView]?.practices || {}).filter(Boolean).length} / {PRACTICES.length} complete
              </div>
            </div>

            {/* Protocol */}
            <div style={{ background:"#0f0e0a", border:"1px solid #1e1b14", borderRadius:"4px", padding:"16px" }}>
              <div style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.6rem", letterSpacing:"0.3em", color:"#4a4535", marginBottom:"10px" }}>YOUR SACRED PROTOCOL</div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"6px" }}>
                {["Water","Green Herbal Tea","Black Coffee","Electrolytes","Magnesium","Potassium","Celtic Sea Salt"].map(item => (
                  <div key={item} style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.75rem", color:"#7a6c50", display:"flex", alignItems:"center", gap:"6px" }}>
                    <span style={{ color:"#c9a84c", fontSize:"0.5rem" }}>◆</span>{item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── JOURNAL ── */}
        {activeTab === "Journal" && (
          <div>
            <DayNav day={todayDayView} setDay={setTodayDayView} currentDay={currentDay} />
            <div style={{ marginBottom:"20px" }}>
              <label style={labelStyle}>TODAY'S WEIGHT (lbs)</label>
              <input type="number" placeholder="Enter weight…" value={journalDraft.weight} onChange={e => setJournalDraft({...journalDraft, weight: e.target.value})} />
            </div>
            <hr className="divider" />
            <SectionHeader icon="☀" label="MORNING — PRAYER & MEDITATION" />
            <div style={{ marginBottom:"20px" }}>
              <label style={labelStyle}>MORNING NOTES & INSIGHTS</label>
              <textarea placeholder="What arose in your morning prayer or meditation? Any messages, images, feelings, or clarity that came through…" value={journalDraft.morning_notes} onChange={e => setJournalDraft({...journalDraft, morning_notes: e.target.value})} style={{ minHeight:"110px" }} />
            </div>
            <hr className="divider" />
            <SectionHeader icon="◈" label="DAILY REFLECTIONS" />
            {[
              { key:"emotional", label:"Emotional Landscape", placeholder:"What are you feeling? What emotions are arising or releasing?" },
              { key:"mental",    label:"Mental State",        placeholder:"How is your mind today? Clarity, fog, insights, challenges…" },
              { key:"physical",  label:"Physical Experience", placeholder:"How does your body feel? Energy, sensations, symptoms, strength…" },
              { key:"spiritual", label:"Spiritual Observations", placeholder:"What is your spirit noticing? Any signs, messages, breakthroughs…" },
              { key:"gratitude", label:"Gratitude",           placeholder:"What are you grateful for today, in this fast?" },
            ].map(({ key, label, placeholder }) => (
              <div key={key} style={{ marginBottom:"18px" }}>
                <label style={labelStyle}>{label.toUpperCase()}</label>
                <textarea placeholder={placeholder} value={journalDraft[key]} onChange={e => setJournalDraft({...journalDraft, [key]: e.target.value})} />
              </div>
            ))}
            <hr className="divider" />
            <SectionHeader icon="☽" label="EVENING — PRAYER & MEDITATION" />
            <div style={{ marginBottom:"20px" }}>
              <label style={labelStyle}>EVENING NOTES & INSIGHTS</label>
              <textarea placeholder="What came through in your evening prayer or meditation? Reflections on the day, guidance received, peace found…" value={journalDraft.evening_notes} onChange={e => setJournalDraft({...journalDraft, evening_notes: e.target.value})} style={{ minHeight:"110px" }} />
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:"12px" }}>
              <button className="btn-gold" onClick={handleSaveJournal} style={{ flex:1 }}>Save Entry</button>
              {saveStatus && <span style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.75rem", color:"#c9a84c" }}>{saveStatus}</span>}
            </div>
          </div>
        )}

        {/* ── HISTORY ── */}
        {activeTab === "History" && (
          <div>
            <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"1.4rem", color:"#e8dfc8", marginBottom:"20px", fontWeight:300 }}>Your Record</div>
            {allLogs && Object.keys(allLogs).filter(d => allLogs[d]?.weight).length > 0 && (
              <div style={{ marginBottom:"28px" }}>
                <div style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.65rem", letterSpacing:"0.3em", color:"#7a7060", marginBottom:"12px" }}>WEIGHT JOURNEY</div>
                <div style={{ display:"flex", alignItems:"flex-end", gap:"3px", height:"64px" }}>
                  {Array.from({length: TOTAL_DAYS}, (_, i) => i + 1).map(day => {
                    const log = allLogs?.[day];
                    const w = log ? parseFloat(log.weight) : null;
                    const allW = Object.values(allLogs || {}).map(l => parseFloat(l?.weight)).filter(n => !isNaN(n));
                    const min = Math.min(...allW), max = Math.max(...allW);
                    const pct = w && max > min ? ((w - min) / (max - min)) : (w ? 0.5 : 0);
                    return <div key={day} title={w ? `Day ${day}: ${w} lbs` : `Day ${day}`} style={{ flex:1, height: w ? `${Math.max(8,(1-pct)*52+8)}px` : "4px", background: w ? "#c9a84c" : "#1e1b14", borderRadius:"1px", opacity: day <= currentDay ? 1 : 0.25 }} />;
                  })}
                </div>
                <div style={{ display:"flex", justifyContent:"space-between", marginTop:"4px" }}>
                  <span style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.6rem", color:"#4a4535" }}>D1</span>
                  <span style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.6rem", color:"#4a4535" }}>D{TOTAL_DAYS}</span>
                </div>
              </div>
            )}
            {Array.from({length: TOTAL_DAYS}, (_, i) => i + 1).reverse().map(day => {
              const log = allLogs?.[day];
              const intention = DAILY_INTENTIONS[(day-1) % DAILY_INTENTIONS.length];
              const hasPast = day <= currentDay;
              const practiceCount = Object.values(log?.practices || {}).filter(Boolean).length;
              return (
                <div key={day} style={{ background:"#0f0e0a", border:"1px solid", borderRadius:"4px", borderColor: log ? "#2e2a20" : "#1a1710", padding:"16px", marginBottom:"10px", opacity: hasPast ? 1 : 0.35 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                    <div>
                      <div style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.65rem", letterSpacing:"0.2em", color:"#7a7060" }}>DAY {day} · {getDateForDay(day)}</div>
                      <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"1rem", color:"#c9a84c", marginTop:"2px" }}>{intention.theme}</div>
                    </div>
                    <div style={{ textAlign:"right" }}>
                      {log?.weight && <div style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.9rem", color:"#e8dfc8" }}>{log.weight} lbs</div>}
                      {log && practiceCount > 0 && <div style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.6rem", color:"#c9a84c", marginTop:"3px" }}>{practiceCount}/{PRACTICES.length} practices</div>}
                      {!log && hasPast && <div style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.65rem", color:"#4a4535", marginTop:"4px" }}>No entry</div>}
                      {!hasPast && <div style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.65rem", color:"#4a4535", marginTop:"4px" }}>Upcoming</div>}
                    </div>
                  </div>
                  {log?.emotional && <div style={{ borderTop:"1px solid #1e1b14", paddingTop:"10px", marginTop:"10px" }}><div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"0.85rem", color:"#7a6c50", fontStyle:"italic" }}>"{log.emotional.substring(0,120)}{log.emotional.length > 120 ? "…" : ""}"</div></div>}
                  {hasPast && <button onClick={() => { setTodayDayView(day); setActiveTab("Journal"); }} className="btn-ghost" style={{ marginTop:"12px", fontSize:"0.65rem", padding:"6px 12px" }}>{log ? "Edit Entry" : "Add Entry"}</button>}
                </div>
              );
            })}
          </div>
        )}

        {/* ── MEASUREMENTS ── */}
        {activeTab === "Measurements" && (
          <div>
            <div style={{ display:"flex", marginBottom:"24px", border:"1px solid #2e2a20", borderRadius:"4px", overflow:"hidden" }}>
              {[["start","Starting"],["end","Ending"],["compare","Results"]].map(([val,label]) => (
                <button key={val} onClick={() => setMeasTab(val)} style={{ flex:1, background: measTab===val ? "#1a1710" : "transparent", border:"none", borderRight: val!=="compare" ? "1px solid #2e2a20" : "none", color: measTab===val ? "#c9a84c" : "#4a4535", padding:"10px 4px", fontFamily:"'Jost',sans-serif", fontSize:"0.65rem", letterSpacing:"0.1em", textTransform:"uppercase", cursor:"pointer" }}>{label}</button>
              ))}
            </div>

            {measTab === "start" && (
              <div>
                <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"1.4rem", color:"#e8dfc8", marginBottom:"6px", fontWeight:300 }}>Starting Measurements</div>
                <div style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.75rem", color:"#7a7060", marginBottom:"20px" }}>Your beginning — the baseline for witnessing your full transformation.</div>
                {startData && !showStartForm
                  ? <MeasurementDisplay data={startData} onEdit={() => setShowStartForm(true)} editLabel="Starting" />
                  : <MeasurementForm draft={startDraft} setDraft={setStartDraft} onSave={handleSaveStart} onCancel={startData ? () => setShowStartForm(false) : null} notesPlaceholder="How are you feeling as you begin? What are you hoping to transform?" showCancel={!!startData} saveStatus={saveStatus} />
                }
              </div>
            )}

            {measTab === "end" && (
              <div>
                <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"1.4rem", color:"#e8dfc8", marginBottom:"6px", fontWeight:300 }}>Ending Measurements</div>
                <div style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.75rem", color:"#7a7060", marginBottom:"20px" }}>Record when you complete your fast. Day 30 — who you have become.</div>
                {endData && !showEndForm
                  ? <MeasurementDisplay data={endData} onEdit={() => setShowEndForm(true)} editLabel="Ending" />
                  : <MeasurementForm draft={endDraft} setDraft={setEndDraft} onSave={handleSaveEnd} onCancel={endData ? () => setShowEndForm(false) : null} notesPlaceholder="How do you feel at the end? What has shifted in you?" showCancel={!!endData} saveStatus={saveStatus} />
                }
              </div>
            )}

            {measTab === "compare" && (
              <div>
                <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"1.4rem", color:"#e8dfc8", marginBottom:"6px", fontWeight:300 }}>Your Transformation</div>
                <div style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.75rem", color:"#7a7060", marginBottom:"20px" }}>The full picture of what 30 days of sacred discipline produced.</div>
                {(!startData || !endData) ? (
                  <div style={{ background:"#0f0e0a", border:"1px solid #1e1b14", borderRadius:"4px", padding:"24px", textAlign:"center" }}>
                    <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"1rem", color:"#7a7060", fontStyle:"italic", lineHeight:1.8 }}>
                      {!startData ? "Add your starting measurements first." : "Add your ending measurements to see your transformation."}
                    </div>
                    <button className="btn-ghost" style={{ marginTop:"16px" }} onClick={() => setMeasTab(!startData ? "start" : "end")}>
                      {!startData ? "Add Starting" : "Add Ending"}
                    </button>
                  </div>
                ) : (
                  <div>
                    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"12px", marginBottom:"24px" }}>
                      {weightDiff !== null && (
                        <div style={{ background:"linear-gradient(135deg,#13100a,#1a1710)", border:"1px solid #2e2a20", borderTop:"3px solid #c9a84c", borderRadius:"4px", padding:"16px", textAlign:"center" }}>
                          <div style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.55rem", letterSpacing:"0.3em", color:"#7a7060", marginBottom:"8px" }}>WEIGHT LOST</div>
                          <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"2.2rem", color:"#c9a84c", lineHeight:1 }}>{weightDiff > 0 ? weightDiff.toFixed(1) : "0"}</div>
                          <div style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.65rem", color:"#7a6c50", marginTop:"4px" }}>pounds</div>
                        </div>
                      )}
                      <div style={{ background:"linear-gradient(135deg,#13100a,#1a1710)", border:"1px solid #2e2a20", borderTop:"3px solid #c9a84c", borderRadius:"4px", padding:"16px", textAlign:"center" }}>
                        <div style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.55rem", letterSpacing:"0.3em", color:"#7a7060", marginBottom:"8px" }}>TOTAL INCHES</div>
                        <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"2.2rem", color:"#c9a84c", lineHeight:1 }}>{totalInches > 0 ? totalInches.toFixed(1) : "0"}</div>
                        <div style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.65rem", color:"#7a6c50", marginTop:"4px" }}>inches lost</div>
                      </div>
                    </div>
                    <div style={{ background:"#0f0e0a", border:"1px solid #1e1b14", borderRadius:"4px", overflow:"hidden" }}>
                      <div style={{ display:"grid", gridTemplateColumns:"1.2fr 0.8fr 0.8fr 0.8fr", padding:"10px 16px", borderBottom:"1px solid #1e1b14" }}>
                        {["AREA","START","END","CHANGE"].map(h => <div key={h} style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.55rem", letterSpacing:"0.2em", color:"#4a4535" }}>{h}</div>)}
                      </div>
                      {MEASUREMENT_FIELDS.map(f => {
                        const d = diffResults[f.key];
                        if (!d) return null;
                        const color = d.diff > 0 ? "#c9a84c" : d.diff < 0 ? "#8a6060" : "#7a7060";
                        const sign  = d.diff > 0 ? "-" : d.diff < 0 ? "+" : "";
                        return (
                          <div key={f.key} style={{ display:"grid", gridTemplateColumns:"1.2fr 0.8fr 0.8fr 0.8fr", padding:"11px 16px", borderBottom:"1px solid #1a1710" }}>
                            <div style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.7rem", color:"#7a7060" }}>{f.label}</div>
                            <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"0.9rem", color:"#c4b896" }}>{d.start}<span style={{ fontSize:"0.6rem", color:"#4a4535" }}>{f.unit}</span></div>
                            <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"0.9rem", color:"#c4b896" }}>{d.end}<span style={{ fontSize:"0.6rem", color:"#4a4535" }}>{f.unit}</span></div>
                            <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"0.9rem", color }}>{sign}{Math.abs(d.diff).toFixed(1)}<span style={{ fontSize:"0.6rem", color:"#4a4535" }}>{f.unit}</span></div>
                          </div>
                        );
                      })}
                    </div>
                    {(startData?.notes || endData?.notes) && (
                      <div style={{ marginTop:"20px", display:"flex", flexDirection:"column", gap:"14px" }}>
                        {startData?.notes && <div style={{ background:"#0f0e0a", border:"1px solid #1e1b14", borderRadius:"4px", padding:"16px" }}><div style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.6rem", letterSpacing:"0.3em", color:"#4a4535", marginBottom:"8px" }}>BEGINNING REFLECTIONS</div><div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"0.9rem", color:"#7a6c50", fontStyle:"italic", lineHeight:1.7 }}>{startData.notes}</div></div>}
                        {endData?.notes && <div style={{ background:"#0f0e0a", border:"1px solid #1e1b14", borderRadius:"4px", padding:"16px" }}><div style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.6rem", letterSpacing:"0.3em", color:"#4a4535", marginBottom:"8px" }}>ENDING REFLECTIONS</div><div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"0.9rem", color:"#c4b896", fontStyle:"italic", lineHeight:1.7 }}>{endData.notes}</div></div>}
                      </div>
                    )}
                  </div>
                )}

                {/* Habit Tracking Summary */}
                {allLogs && (() => {
                  const totalPossible = currentDay * PRACTICES.length;
                  const totalCompleted = Array.from({length: currentDay}, (_, i) => i + 1)
                    .reduce((sum, d) => sum + Object.values(allLogs[d]?.practices || {}).filter(Boolean).length, 0);
                  const overallPct = totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0;
                  return (
                    <div style={{ marginTop:"28px" }}>
                      <SectionHeader icon="◈" label="HABIT TRACKING" />
                      <div style={{ background:"linear-gradient(135deg,#13100a,#1a1710)", border:"1px solid #2e2a20", borderTop:"3px solid #c9a84c", borderRadius:"4px", padding:"16px", textAlign:"center", marginBottom:"20px" }}>
                        <div style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.55rem", letterSpacing:"0.3em", color:"#7a7060", marginBottom:"8px" }}>OVERALL CONSISTENCY</div>
                        <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"2.2rem", color:"#c9a84c", lineHeight:1 }}>{overallPct}%</div>
                        <div style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.65rem", color:"#7a6c50", marginTop:"4px" }}>{totalCompleted} / {totalPossible} practices</div>
                      </div>
                      {PRACTICES.map(p => {
                        const completed = Array.from({length: currentDay}, (_, i) => i + 1)
                          .filter(d => allLogs[d]?.practices?.[p.id]).length;
                        const pct = currentDay > 0 ? Math.round((completed / currentDay) * 100) : 0;
                        return (
                          <div key={p.id} style={{ marginBottom:"10px" }}>
                            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"4px" }}>
                              <span style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.7rem", color:"#7a7060" }}>{p.label}</span>
                              <span style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.7rem", color:"#c9a84c" }}>{completed}/{currentDay} ({pct}%)</span>
                            </div>
                            <div style={{ height:"4px", background:"#1e1b14", borderRadius:"2px", overflow:"hidden" }}>
                              <div style={{ height:"100%", width:`${pct}%`, background:"linear-gradient(90deg,#7a5c1e,#c9a84c)", borderRadius:"2px", transition:"width 0.5s ease" }} />
                            </div>
                          </div>
                        );
                      })}
                      {/* Daily grid */}
                      <div style={{ marginTop:"20px" }}>
                        <div style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.55rem", letterSpacing:"0.3em", color:"#4a4535", marginBottom:"10px" }}>DAILY COMPLETION</div>
                        <div style={{ display:"flex", gap:"3px", flexWrap:"wrap" }}>
                          {Array.from({length: TOTAL_DAYS}, (_, i) => i + 1).map(day => {
                            const dayPractices = allLogs[day]?.practices || {};
                            const done = Object.values(dayPractices).filter(Boolean).length;
                            const ratio = done / PRACTICES.length;
                            const isPast = day <= currentDay;
                            return (
                              <div key={day} title={`Day ${day}: ${done}/${PRACTICES.length}`} style={{
                                width:"12px", height:"12px", borderRadius:"2px",
                                background: !isPast ? "#1a1710" : ratio === 0 ? "#2e2a20" : ratio < 0.5 ? "#5a4a1e" : ratio < 1 ? "#8a7030" : "#c9a84c",
                                opacity: isPast ? 1 : 0.3,
                              }} />
                            );
                          })}
                        </div>
                        <div style={{ display:"flex", gap:"12px", marginTop:"8px" }}>
                          {[["#2e2a20","None"],["#5a4a1e","< Half"],["#8a7030","Half+"],["#c9a84c","All"]].map(([bg,lbl]) => (
                            <div key={lbl} style={{ display:"flex", alignItems:"center", gap:"4px" }}>
                              <div style={{ width:"8px", height:"8px", borderRadius:"1px", background:bg }} />
                              <span style={{ fontFamily:"'Jost',sans-serif", fontSize:"0.55rem", color:"#4a4535" }}>{lbl}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
