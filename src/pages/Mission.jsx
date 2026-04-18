// Mission Planner - görev parametrelerine göre en uygun ekibi öneren sayfa
import { useEffect, useState, useMemo } from "react";
import { getAllHeroes, filterMarvelHeroes } from "../services/api";
import { getFavorites, getTeams } from "../services/favorites";
import { calcMissionScore, getMissionVerdict, getTeamScore } from "../services/missionEngine";
import { Loading, ErrorMessage } from "../components/LoadingError";
import { Link } from "react-router-dom";

const MISSION_TYPES = [
  { value: "combat",  label: "Direct Combat",   icon: "⚔",  desc: "Full-scale battle engagement" },
  { value: "stealth", label: "Covert Op",        icon: "👁",  desc: "Infiltration & intelligence" },
  { value: "rescue",  label: "Rescue Mission",   icon: "🛡",  desc: "Extract civilians or assets" },
  { value: "space",   label: "Space Operation",  icon: "🚀",  desc: "Cosmic or off-world threat" },
  { value: "cyber",   label: "Cyber Warfare",    icon: "💻",  desc: "Digital & technological threat" },
];

const RISK_LEVELS = [
  { value: "low",    label: "Low",    icon: "🟢", desc: "Local threat, manageable risk" },
  { value: "medium", label: "Medium", icon: "🟡", desc: "Regional threat, skilled opposition" },
  { value: "high",   label: "High",   icon: "🔴", desc: "National threat, elite enemies" },
  { value: "omega",  label: "Omega",  icon: "💀", desc: "Extinction-level event" },
];

const ENEMY_TYPES = [
  { value: "robot",  label: "Robots / AI",   icon: "🤖" },
  { value: "alien",  label: "Alien Forces",  icon: "👽" },
  { value: "mutant", label: "Mutants",       icon: "⚡" },
  { value: "mystic", label: "Mystic Entity", icon: "🔮" },
  { value: "army",   label: "Army / Military",icon: "🪖" },
];

function SelectCard({ options, value, onChange }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: "10px" }}>
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button key={opt.value} onClick={() => onChange(opt.value)}
            style={{ background: active ? "rgba(230,36,41,0.15)" : "#111", border: `1px solid ${active ? "#E62429" : "#2a2a2a"}`, borderRadius: "8px", padding: "14px", cursor: "pointer", textAlign: "left", transition: "all 0.2s", color: "white" }}>
            <div style={{ fontSize: "1.6rem", marginBottom: "6px" }}>{opt.icon}</div>
            <div style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1rem", letterSpacing: "2px", color: active ? "#E62429" : "white", marginBottom: "2px" }}>{opt.label}</div>
            {opt.desc && <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.65rem", color: "#6b7280", lineHeight: 1.4 }}>{opt.desc}</div>}
          </button>
        );
      })}
    </div>
  );
}

function ScoreBar({ score, color, label }) {
  const [w, setW] = useState(0);
  useEffect(() => { const t = setTimeout(() => setW(score), 200); return () => clearTimeout(t); }, [score]);
  return (
    <div style={{ marginBottom: "10px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
        <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", color: "#6b7280", textTransform: "uppercase", letterSpacing: "1px" }}>{label}</span>
        <span style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1rem", color }}>{score}</span>
      </div>
      <div className="stat-bar"><div className="stat-bar-fill" style={{ width: `${w}%`, background: `linear-gradient(90deg, ${color}88, ${color})`, transition: "width 0.8s ease" }} /></div>
    </div>
  );
}

export default function Mission() {
  const [allHeroes, setAllHeroes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [missionType, setMissionType] = useState("combat");
  const [riskLevel, setRiskLevel] = useState("medium");
  const [enemyType, setEnemyType] = useState("robot");
  const [analyzed, setAnalyzed] = useState(false);

  // Simülasyon state'leri
  const [simRunning, setSimRunning]   = useState(false);
  const [simPhase, setSimPhase]       = useState(0);   // 0=idle, 1-5=aşamalar, 6=bitti
  const [simOutcome, setSimOutcome]   = useState(null); // "success"|"partial"|"fail"
  const [simLog, setSimLog]           = useState([]);   // olay günlüğü
  const [simRoll, setSimRoll]         = useState(null); // final zar sonucu

  useEffect(() => {
    getAllHeroes()
      .then((all) => { setAllHeroes(filterMarvelHeroes(all)); setLoading(false); })
      .catch((e) => { setError(e.message); setLoading(false); });
  }, []);

  // Tüm karakterleri skor ile hesapla
  const scoredHeroes = useMemo(() => {
    if (!allHeroes.length) return [];
    return allHeroes
      .filter((h) => h.biography?.alignment !== "bad")
      .map((h) => ({ ...h, mScore: calcMissionScore(h, missionType, enemyType) }))
      .sort((a, b) => b.mScore - a.mScore);
  }, [allHeroes, missionType, enemyType]);

  const scoredVillains = useMemo(() => {
    if (!allHeroes.length) return [];
    return allHeroes
      .filter((h) => h.biography?.alignment === "bad")
      .map((h) => ({ ...h, mScore: calcMissionScore(h, missionType, enemyType) }))
      .sort((a, b) => b.mScore - a.mScore)
      .slice(0, 5);
  }, [allHeroes, missionType, enemyType]);

  const favoriteIds = getFavorites();
  const teams = getTeams();

  // Top 5 önerilen hero
  const topHeroes = useMemo(() => scoredHeroes.slice(0, 5), [scoredHeroes]);
  // Favorilerden top 3
  const favRecommended = useMemo(() => {
    const favSet = new Set(favoriteIds);
    return scoredHeroes.filter((h) => favSet.has(h.id)).slice(0, 3);
  }, [scoredHeroes, favoriteIds]);

  // Takımlardan en iyi takım
  const bestTeam = useMemo(() => {
    if (!teams.length || !allHeroes.length) return null;
    const scored = teams.map((team) => {
      const members = allHeroes.filter((h) => team.memberIds.includes(h.id));
      const score = getTeamScore(members, missionType, enemyType);
      return { ...team, members, score };
    });
    return scored.sort((a, b) => b.score - a.score)[0];
  }, [teams, allHeroes, missionType, enemyType]);

  // ---- SİMÜLASYON MOTORU ----
  function runSimulation() {
    if (simRunning || !topHeroes.length) return;
    setSimRunning(true);
    setSimPhase(0);
    setSimLog([]);
    setSimOutcome(null);
    setSimRoll(null);
    setAnalyzed(true);

    const hero = topHeroes[0];
    const heroScore = hero.mScore;
    const riskThreshold = { low: 50, medium: 65, high: 78, omega: 90 }[riskLevel];

    // Olay havuzu — görev tipine göre farklı mesajlar
    const eventPool = {
      combat:  ["Enemy forces engage at the perimeter.", "Reinforcements incoming from the east flank.", "Structural damage detected — civilians at risk.", "Hostile commander spotted — priority target."],
      stealth: ["Patrol routes have shifted unexpectedly.", "Security camera blind spot identified.", "Radio chatter indicates a sweep is imminent.", "Guard rotation changed — window closing."],
      rescue:  ["Target located — extraction is complicated.", "Debris collapse blocks primary route.", "Hostile patrol circling the extraction zone.", "Civilian count higher than intelligence suggested."],
      space:   ["Gravitational anomaly detected near objective.", "Enemy fleet dropping out of FTL.", "Atmospheric breach in sector 4.", "Alien signal scrambling comms."],
      cyber:   ["Firewall adaptation detected — countermeasure needed.", "Decryption at 60% — enemy aware of intrusion.", "Secondary AI defense initializing.", "Data corruption cascade — manual override required."],
    };

    const events = (eventPool[missionType] || eventPool.combat).sort(() => Math.random() - 0.5);

    // Adım adım simülasyon
    const phases = [
      { phase: 1, delay: 800,  log: `📡 Mission briefing acknowledged. ${hero.name} deploying to sector.` },
      { phase: 2, delay: 1800, log: `⚡ ${events[0]}` },
      { phase: 3, delay: 2900, log: `🛡 ${hero.name} responds — combat effectiveness at ${heroScore}%.` },
      { phase: 4, delay: 4000, log: `⚠ ${events[1] || "Unexpected variable detected."}` },
      { phase: 5, delay: 5200, log: `🎯 Final push initiated. Risk threshold: ${riskThreshold}. Hero score: ${heroScore}.` },
    ];

    phases.forEach(({ phase, delay, log }) => {
      setTimeout(() => {
        setSimPhase(phase);
        setSimLog((prev) => [...prev, log]);
      }, delay);
    });

    // Final sonuç — biraz rastgelelik ekle (±15 puan)
    setTimeout(() => {
      const variance = Math.floor(Math.random() * 30) - 15;
      const finalScore = Math.max(0, Math.min(100, heroScore + variance));
      const roll = Math.floor(Math.random() * 100) + 1;
      setSimRoll(roll);

      let outcome;
      if (finalScore >= riskThreshold + 10 && roll > 20) outcome = "success";
      else if (finalScore >= riskThreshold - 10 && roll > 40) outcome = "partial";
      else outcome = "fail";

      const outcomeLog = {
        success: `✅ MISSION SUCCESS — ${hero.name} neutralized the threat. All objectives cleared.`,
        partial: `🟡 PARTIAL SUCCESS — Primary objective secured, but collateral damage reported.`,
        fail:    `❌ MISSION FAILED — ${hero.name} was overwhelmed. Retreat and reassess.`,
      }[outcome];

      setSimLog((prev) => [...prev, outcomeLog]);
      setSimOutcome(outcome);
      setSimPhase(6);
      setSimRunning(false);
    }, 6600);
  }

  if (loading) return <main style={{ padding: "80px 24px" }}><Loading text="Initializing mission systems..." /></main>;
  if (error) return <main style={{ padding: "80px 24px" }}><ErrorMessage message={error} /></main>;

  const riskColor = { low: "#4ade80", medium: "#F5A623", high: "#f87171", omega: "#a855f7" }[riskLevel];

  return (
    <main style={{ maxWidth: "1200px", margin: "0 auto", padding: "48px 24px" }}>
      {/* Başlık */}
      <div style={{ marginBottom: "48px" }}>
        <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", letterSpacing: "4px", color: "#E62429", marginBottom: "8px" }}>S.H.I.E.L.D. TACTICAL SYSTEM</div>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
          <div style={{ width: "4px", height: "48px", background: "#E62429", borderRadius: "2px" }} />
          <h1 style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "3.5rem", letterSpacing: "4px", color: "white" }}>MISSION PLANNER</h1>
        </div>
        <p style={{ color: "#6b7280", paddingLeft: "16px" }}>Configure mission parameters to receive optimal hero recommendations.</p>
      </div>

      {/* PARAMETRELER */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "32px", marginBottom: "40px" }}>

        <ParameterBlock step="01" label="MISSION TYPE">
          <SelectCard options={MISSION_TYPES} value={missionType} onChange={setMissionType} />
        </ParameterBlock>

        <ParameterBlock step="02" label="RISK LEVEL">
          <SelectCard options={RISK_LEVELS} value={riskLevel} onChange={setRiskLevel} />
        </ParameterBlock>

        <ParameterBlock step="03" label="ENEMY TYPE">
          <SelectCard options={ENEMY_TYPES} value={enemyType} onChange={setEnemyType} />
        </ParameterBlock>
      </div>

      {/* BUTONLAR */}
      <div style={{ display: "flex", gap: "16px", justifyContent: "center", marginBottom: "48px", flexWrap: "wrap" }}>
        <button
          onClick={() => { setAnalyzed(true); setSimOutcome(null); setSimPhase(0); setSimLog([]); }}
          className="btn-primary"
          style={{ fontSize: "1.1rem", padding: "16px 48px", letterSpacing: "4px" }}
        >
          🎯 ANALYZE MISSION
        </button>
        <button
          onClick={() => runSimulation()}
          disabled={simRunning}
          style={{
            fontSize: "1.1rem", padding: "16px 48px", letterSpacing: "4px",
            background: simRunning ? "#1a1a1a" : "transparent",
            border: "1px solid #F5A623", color: simRunning ? "#4b5563" : "#F5A623",
            borderRadius: "4px", cursor: simRunning ? "not-allowed" : "pointer",
            fontFamily: "'Barlow', sans-serif", fontWeight: 600, textTransform: "uppercase",
            transition: "all 0.2s",
          }}
        >
          {simRunning ? "⟳ RUNNING..." : "🎲 RUN SIMULATION"}
        </button>
      </div>

      {/* SONUÇLAR */}
      {analyzed && (
        <div style={{ display: "flex", flexDirection: "column", gap: "32px", animation: "fadeIn 0.5s ease" }}>
          <style>{`@keyframes fadeIn { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }`}</style>

          {/* ÖZET */}
          <div style={{ background: "#0d0d0d", border: `1px solid ${riskColor}33`, borderRadius: "10px", padding: "28px", display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "24px", textAlign: "center" }}>
            {[
              { label: "Mission Type", value: MISSION_TYPES.find((m) => m.value === missionType)?.label },
              { label: "Risk Level", value: RISK_LEVELS.find((r) => r.value === riskLevel)?.label, color: riskColor },
              { label: "Primary Threat", value: ENEMY_TYPES.find((e) => e.value === enemyType)?.label },
            ].map((item) => (
              <div key={item.label}>
                <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.65rem", color: "#4b5563", letterSpacing: "3px", textTransform: "uppercase", marginBottom: "6px" }}>{item.label}</div>
                <div style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1.5rem", letterSpacing: "3px", color: item.color || "white" }}>{item.value}</div>
              </div>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
            {/* TOP 5 HERO */}
            <ResultCard title="🏆 RECOMMENDED HEROES" subtitle="Best suited for this mission">
              {topHeroes.map((h, i) => {
                const { verdict, color, successChance } = getMissionVerdict(h.mScore, riskLevel);
                return (
                  <HeroResultRow key={h.id} hero={h} rank={i + 1} score={h.mScore} verdict={verdict} verdictColor={color} successChance={successChance} />
                );
              })}
            </ResultCard>

            {/* YÜKSEK RİSKLİ VİLLAİNS */}
            <ResultCard title="⚠ HIGH-RISK THREATS" subtitle="Villains effective in this scenario">
              {scoredVillains.map((h, i) => (
                <div key={h.id} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "10px 0", borderBottom: "1px solid #1f1f1f" }}>
                  <span style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1rem", color: "#4b5563", width: "20px" }}>{i + 1}</span>
                  <img src={h.images?.sm} alt={h.name} style={{ width: "36px", height: "40px", objectFit: "cover", objectPosition: "top", borderRadius: "4px", border: "1px solid #3a1010" }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1rem", letterSpacing: "2px", color: "white" }}>{h.name}</div>
                    <ScoreBar score={h.mScore} color="#f87171" label="Threat" />
                  </div>
                </div>
              ))}
            </ResultCard>

            {/* FAVORİ KAHRAMANLAR */}
            {favRecommended.length > 0 && (
              <ResultCard title="♥ FROM YOUR FAVORITES" subtitle="Your saved heroes for this mission">
                {favRecommended.map((h, i) => {
                  const { verdict, color, successChance } = getMissionVerdict(h.mScore, riskLevel);
                  return <HeroResultRow key={h.id} hero={h} rank={i + 1} score={h.mScore} verdict={verdict} verdictColor={color} successChance={successChance} />;
                })}
                {favRecommended.length === 0 && (
                  <p style={{ color: "#4b5563", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.8rem" }}>No favorited heroes yet.</p>
                )}
              </ResultCard>
            )}

            {/* EN İYİ EKİP */}
            {bestTeam && (
              <ResultCard title="⚡ BEST TEAM" subtitle={`"${bestTeam.name}" — ${bestTeam.members.length} members`}>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "16px" }}>
                  {bestTeam.members.map((h) => (
                    <Link key={h.id} to={`/hero/${h.id}`}>
                      <img src={h.images?.sm} alt={h.name} title={h.name} style={{ width: "48px", height: "56px", objectFit: "cover", objectPosition: "top", borderRadius: "6px", border: "1px solid #2a2a2a", display: "block" }} />
                    </Link>
                  ))}
                </div>
                <ScoreBar score={bestTeam.score} color="#4ade80" label="Team Mission Score" />
                {(() => {
                  const { verdict, color, successChance } = getMissionVerdict(bestTeam.score, riskLevel);
                  return (
                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: "12px" }}>
                      <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.75rem", color }}>{verdict}</span>
                      <span style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1.1rem", color: "#4ade80" }}>~{successChance}% success</span>
                    </div>
                  );
                })()}
              </ResultCard>
            )}
          </div>

          {/* ÖZET RAPOR */}
          <div style={{ background: "#0d0d0d", border: "1px solid #2a2a2a", borderRadius: "10px", padding: "28px" }}>
            <h2 style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1.5rem", letterSpacing: "4px", color: "white", marginBottom: "20px" }}>📋 MISSION BRIEFING</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "16px" }}>
              {topHeroes.slice(0, 3).map((h) => {
                const { verdict, color, successChance } = getMissionVerdict(h.mScore, riskLevel);
                return (
                  <div key={h.id} style={{ background: "#111", border: `1px solid ${color}33`, borderRadius: "8px", padding: "16px" }}>
                    <div style={{ display: "flex", gap: "10px", alignItems: "center", marginBottom: "10px" }}>
                      <img src={h.images?.sm} alt={h.name} style={{ width: "44px", height: "50px", objectFit: "cover", objectPosition: "top", borderRadius: "6px" }} />
                      <div>
                        <div style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1rem", letterSpacing: "2px", color: "white" }}>{h.name}</div>
                        <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.65rem", color }}>{verdict}</div>
                      </div>
                    </div>
                    <div style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "2rem", color, textAlign: "center" }}>{successChance}%</div>
                    <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.6rem", color: "#4b5563", textAlign: "center" }}>SUCCESS RATE</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ===== SİMÜLASYON PANELİ ===== */}
      {(simRunning || simOutcome) && (
        <div style={{ marginTop: "40px", animation: "fadeIn 0.4s ease" }}>
          <SimulationPanel
            phase={simPhase}
            log={simLog}
            outcome={simOutcome}
            roll={simRoll}
            hero={topHeroes[0]}
            riskLevel={riskLevel}
            onReset={() => { setSimOutcome(null); setSimPhase(0); setSimLog([]); setSimRoll(null); }}
          />
        </div>
      )}
    </main>
  );
}

function ParameterBlock({ step, label, children }) {
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
        <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", color: "#E62429", letterSpacing: "2px" }}>{step}</span>
        <div style={{ height: "1px", width: "20px", background: "#E62429" }} />
        <h2 style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1.3rem", letterSpacing: "4px", color: "white" }}>{label}</h2>
      </div>
      {children}
    </div>
  );
}

function ResultCard({ title, subtitle, children }) {
  return (
    <div style={{ background: "#111", border: "1px solid #2a2a2a", borderRadius: "10px", padding: "24px" }}>
      <h3 style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1.2rem", letterSpacing: "3px", color: "white", marginBottom: "4px" }}>{title}</h3>
      <p style={{ color: "#4b5563", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", letterSpacing: "1px", marginBottom: "20px" }}>{subtitle}</p>
      {children}
    </div>
  );
}

function HeroResultRow({ hero, rank, score, verdict, verdictColor, successChance }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "10px 0", borderBottom: "1px solid #1f1f1f" }}>
      <span style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1.2rem", color: rank === 1 ? "#F5A623" : "#4b5563", width: "20px" }}>{rank}</span>
      <Link to={`/hero/${hero.id}`}>
        <img src={hero.images?.sm} alt={hero.name} style={{ width: "36px", height: "40px", objectFit: "cover", objectPosition: "top", borderRadius: "4px", border: "1px solid #2a2a2a", display: "block" }} />
      </Link>
      <div style={{ flex: 1 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
          <Link to={`/hero/${hero.id}`} style={{ textDecoration: "none" }}>
            <span style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1rem", letterSpacing: "2px", color: "white" }}>{hero.name}</span>
          </Link>
          <span style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "0.9rem", color: verdictColor }}>~{successChance}%</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.65rem", color: verdictColor }}>{verdict}</span>
          <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.65rem", color: "#6b7280" }}>score: {score}</span>
        </div>
      </div>
    </div>
  );
}

// ===== SİMÜLASYON PANELİ BİLEŞENİ =====
function SimulationPanel({ phase, log, outcome, roll, hero, riskLevel, onReset }) {
  const PHASES = ["DEPLOYING", "CONTACT", "ENGAGING", "COMPLICATION", "FINAL PUSH", "OUTCOME"];
  const outcomeConfig = {
    success: { color: "#4ade80", bg: "rgba(74,222,128,0.08)", border: "#4ade8033", icon: "✅", title: "MISSION SUCCESS", sub: "All objectives achieved. Hero returning to base." },
    partial: { color: "#F5A623",  bg: "rgba(245,166,35,0.08)",  border: "#F5A62333", icon: "🟡", title: "PARTIAL SUCCESS", sub: "Primary objective met. Secondary losses reported." },
    fail:    { color: "#f87171",  bg: "rgba(248,113,113,0.08)", border: "#f8717133", icon: "❌", title: "MISSION FAILED",  sub: "Hero overwhelmed. Tactical withdrawal executed." },
  };
  const cfg = outcome ? outcomeConfig[outcome] : null;

  return (
    <div style={{ background: "#0a0a0a", border: "1px solid #2a2a2a", borderRadius: "12px", overflow: "hidden" }}>

      {/* Başlık */}
      <div style={{ padding: "18px 28px", background: "#111", borderBottom: "1px solid #2a2a2a", display: "flex", alignItems: "center", gap: "14px" }}>
        <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", color: "#E62429", letterSpacing: "3px" }}>LIVE SIMULATION</div>
        {hero && (
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginLeft: "auto" }}>
            <img src={hero.images?.sm} alt={hero.name} style={{ width: "30px", height: "34px", objectFit: "cover", objectPosition: "top", borderRadius: "4px", border: "1px solid #2a2a2a" }} />
            <span style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1rem", letterSpacing: "2px", color: "#9ca3af" }}>{hero.name}</span>
          </div>
        )}
      </div>

      {/* Aşama progress bar */}
      <div style={{ padding: "20px 28px 0" }}>
        <div style={{ display: "flex", gap: "4px", marginBottom: "20px" }}>
          {PHASES.map((label, i) => {
            const done    = i < phase;
            const active  = i === phase - 1;
            const pending = i >= phase;
            return (
              <div key={label} style={{ flex: 1, textAlign: "center" }}>
                <div style={{
                  height: "4px", borderRadius: "2px", marginBottom: "6px",
                  background: done ? "#E62429" : active ? "#F5A623" : "#1f1f1f",
                  transition: "background 0.5s",
                  boxShadow: active ? "0 0 8px #F5A62388" : "none",
                }} />
                <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.55rem", color: done ? "#E62429" : active ? "#F5A623" : "#3a3a3a", letterSpacing: "1px", textTransform: "uppercase" }}>
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: "24px", padding: "0 28px 28px" }}>

        {/* Olay günlüğü */}
        <div style={{ background: "#0d0d0d", border: "1px solid #1f1f1f", borderRadius: "8px", padding: "16px", minHeight: "200px", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.8rem", lineHeight: 2 }}>
          <div style={{ color: "#E62429", letterSpacing: "3px", fontSize: "0.65rem", marginBottom: "12px" }}>MISSION LOG</div>
          {log.map((entry, i) => (
            <div key={i} style={{
              color: i === log.length - 1 ? "white" : "#6b7280",
              opacity: i === log.length - 1 ? 1 : 0.7,
              borderLeft: i === log.length - 1 ? "2px solid #E62429" : "2px solid transparent",
              paddingLeft: "10px",
              marginBottom: "6px",
              transition: "all 0.3s",
              animation: "logEntry 0.3s ease forwards",
            }}>
              {entry}
            </div>
          ))}
          {/* Yanıp sönen imleç */}
          {phase > 0 && phase < 6 && (
            <span style={{ color: "#E62429", animation: "blink 0.8s step-end infinite" }}>▮</span>
          )}
        </div>

        {/* Sağ panel: risk metre + zar */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px", minWidth: "180px" }}>

          {/* Animasyonlu risk metre */}
          <div style={{ background: "#0d0d0d", border: "1px solid #1f1f1f", borderRadius: "8px", padding: "16px", textAlign: "center" }}>
            <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.65rem", color: "#4b5563", letterSpacing: "2px", marginBottom: "12px" }}>RISK METER</div>
            <div style={{ position: "relative", width: "80px", height: "80px", margin: "0 auto 10px" }}>
              <svg viewBox="0 0 80 80" style={{ transform: "rotate(-90deg)" }}>
                <circle cx="40" cy="40" r="30" fill="none" stroke="#1f1f1f" strokeWidth="8" />
                <circle cx="40" cy="40" r="30" fill="none"
                  stroke={{ low: "#4ade80", medium: "#F5A623", high: "#f87171", omega: "#a855f7" }[riskLevel]}
                  strokeWidth="8"
                  strokeDasharray={`${2 * Math.PI * 30}`}
                  strokeDashoffset={`${2 * Math.PI * 30 * (1 - { low: 0.25, medium: 0.5, high: 0.75, omega: 0.95 }[riskLevel])}`}
                  strokeLinecap="round"
                  style={{ transition: "stroke-dashoffset 1s ease" }}
                />
              </svg>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Bebas Neue', cursive", fontSize: "1.2rem", color: "white", transform: "rotate(0deg)" }}>
                {{ low:"LOW", medium:"MED", high:"HIGH", omega:"Ω" }[riskLevel]}
              </div>
            </div>
            <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.65rem", color: "#4b5563" }}>
              {{ low:"Manageable", medium:"Elevated", high:"Critical", omega:"Apocalyptic" }[riskLevel]}
            </div>
          </div>

          {/* Zar sonucu */}
          {roll !== null && (
            <div style={{ background: "#0d0d0d", border: "1px solid #1f1f1f", borderRadius: "8px", padding: "16px", textAlign: "center", animation: "popIn 0.4s cubic-bezier(0.34,1.56,0.64,1) forwards" }}>
              <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.65rem", color: "#4b5563", letterSpacing: "2px", marginBottom: "8px" }}>FATE ROLL</div>
              <div style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "3rem", color: roll > 50 ? "#4ade80" : "#f87171", lineHeight: 1 }}>{roll}</div>
              <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.6rem", color: "#4b5563" }}>/100</div>
            </div>
          )}
        </div>
      </div>

      {/* Outcome kartı */}
      {outcome && cfg && (
        <div style={{ margin: "0 28px 28px", background: cfg.bg, border: `1px solid ${cfg.border}`, borderRadius: "10px", padding: "24px", display: "flex", alignItems: "center", gap: "20px", animation: "popIn 0.5s cubic-bezier(0.34,1.56,0.64,1) forwards" }}>
          <div style={{ fontSize: "2.5rem", flexShrink: 0 }}>{cfg.icon}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "2rem", letterSpacing: "4px", color: cfg.color, marginBottom: "4px" }}>{cfg.title}</div>
            <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.8rem", color: "#9ca3af" }}>{cfg.sub}</div>
          </div>
          <button onClick={onReset}
            style={{ background: "transparent", border: `1px solid ${cfg.color}`, color: cfg.color, padding: "10px 20px", borderRadius: "6px", cursor: "pointer", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.75rem", letterSpacing: "2px", textTransform: "uppercase", flexShrink: 0, transition: "all 0.2s" }}>
            ↺ Reset
          </button>
        </div>
      )}

      <style>{`
        @keyframes logEntry { from{opacity:0;transform:translateX(-8px)} to{opacity:1;transform:translateX(0)} }
        @keyframes blink    { 0%,100%{opacity:1} 50%{opacity:0} }
        @keyframes popIn    { from{opacity:0;transform:scale(0.9)} to{opacity:1;transform:scale(1)} }
      `}</style>
    </div>
  );
}
