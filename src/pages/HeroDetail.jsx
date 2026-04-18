// HeroDetail - karakter detay sayfası
// Kaydırdıkça yeni bölümler açılıyor (progressive reveal)
// Favori ekleme, ekibe ekleme, bölge/tehdit bilgisi içeriyor

import { useEffect, useState, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { getHeroById, getAllHeroes, filterMarvelHeroes } from "../services/api";
import { Loading, ErrorMessage } from "../components/LoadingError";
import FavoriteButton from "../components/FavoriteButton";
import SimilarHeroes from "../components/SimilarHeroes";
import { getTeams, addToTeam, createTeam } from "../services/favorites";
import { getRegionAffinity, getThreatCounters } from "../services/missionEngine";

// Animasyonlu stat bar
function StatRow({ label, value, color, delay = 0 }) {
  const [width, setWidth] = useState(0);
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    // IntersectionObserver ile ekrana girince animasyon başlat
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.1 }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(() => setWidth(value || 0), 150 + delay);
    return () => clearTimeout(t);
  }, [visible, value, delay]);

  return (
    <div ref={ref} style={{ marginBottom: "16px", opacity: visible ? 1 : 0, transform: visible ? "translateX(0)" : "translateX(-20px)", transition: `opacity 0.4s ${delay}ms, transform 0.4s ${delay}ms` }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
        <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.75rem", letterSpacing: "2px", color: "#6b7280", textTransform: "uppercase" }}>{label}</span>
        <span style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1.1rem", color: color || "white" }}>{value || "—"}</span>
      </div>
      <div className="stat-bar">
        <div className="stat-bar-fill" style={{ width: `${width}%`, background: color ? `linear-gradient(90deg, ${color}88, ${color})` : "linear-gradient(90deg, #E62429, #F5A623)", transition: "width 1s cubic-bezier(0.4, 0, 0.2, 1)" }} />
      </div>
    </div>
  );
}

// Kaydırdıkça görünen bölüm
function RevealSection({ children, delay = 0 }) {
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.05 }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={ref} style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(32px)", transition: `opacity 0.6s ${delay}ms ease, transform 0.6s ${delay}ms ease` }}>
      {children}
    </div>
  );
}

function InfoRow({ label, value }) {
  if (!value || value === "-" || value === "null") return null;
  return (
    <div style={{ display: "flex", gap: "16px", padding: "10px 0", borderBottom: "1px solid #1f1f1f" }}>
      <span style={{ minWidth: "140px", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.75rem", letterSpacing: "1px", color: "#6b7280", textTransform: "uppercase", flexShrink: 0 }}>{label}</span>
      <span style={{ color: "#d1d5db", fontSize: "0.9rem" }}>{value}</span>
    </div>
  );
}

const STAT_COLORS = {
  intelligence: "#60a5fa",
  strength: "#f87171",
  speed: "#34d399",
  durability: "#a78bfa",
  power: "#F5A623",
  combat: "#E62429",
};

// Ekibe ekle modalı
function AddToTeamModal({ heroId, heroName, onClose }) {
  const [teams, setTeams] = useState(getTeams());
  const [newTeamName, setNewTeamName] = useState("");
  const [msg, setMsg] = useState("");

  function handleAdd(teamId) {
    addToTeam(teamId, heroId);
    setMsg(`${heroName} added to team!`);
    setTimeout(onClose, 1200);
  }

  function handleCreate() {
    if (!newTeamName.trim()) return;
    const team = createTeam(newTeamName.trim());
    addToTeam(team.id, heroId);
    setMsg(`Team "${team.name}" created with ${heroName}!`);
    setTimeout(onClose, 1200);
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", zIndex: 999, display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
      <div style={{ background: "#111", border: "1px solid #E62429", borderRadius: "12px", padding: "32px", maxWidth: "440px", width: "100%" }}>
        <h2 style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "2rem", letterSpacing: "4px", color: "white", marginBottom: "8px" }}>ADD TO TEAM</h2>
        <p style={{ color: "#6b7280", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.8rem", marginBottom: "24px" }}>
          Adding: <span style={{ color: "#E62429" }}>{heroName}</span>
        </p>

        {msg ? (
          <div style={{ textAlign: "center", padding: "24px", color: "#4ade80", fontFamily: "'Bebas Neue', cursive", fontSize: "1.5rem", letterSpacing: "3px" }}>{msg}</div>
        ) : (
          <>
            {teams.length > 0 && (
              <div style={{ marginBottom: "20px" }}>
                <p style={{ color: "#6b7280", fontSize: "0.7rem", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "2px", marginBottom: "10px" }}>EXISTING TEAMS</p>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {teams.map((t) => (
                    <button key={t.id} onClick={() => handleAdd(t.id)}
                      style={{ background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: "6px", padding: "10px 16px", color: "white", cursor: "pointer", fontFamily: "'Barlow', sans-serif", display: "flex", justifyContent: "space-between", alignItems: "center", transition: "border-color 0.2s" }}
                      onMouseEnter={(e) => e.currentTarget.style.borderColor = "#E62429"}
                      onMouseLeave={(e) => e.currentTarget.style.borderColor = "#2a2a2a"}
                    >
                      <span>{t.name}</span>
                      <span style={{ color: "#6b7280", fontSize: "0.75rem" }}>{t.memberIds.length} members</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <p style={{ color: "#6b7280", fontSize: "0.7rem", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "2px", marginBottom: "10px" }}>CREATE NEW TEAM</p>
              <div style={{ display: "flex", gap: "8px" }}>
                <input
                  type="text"
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                  placeholder="Team name..."
                  style={{ flex: 1, background: "#1a1a1a", border: "1px solid #2a2a2a", color: "white", padding: "10px 14px", borderRadius: "6px", fontFamily: "'Barlow', sans-serif", outline: "none" }}
                />
                <button onClick={handleCreate} className="btn-primary">Create</button>
              </div>
            </div>

            <button onClick={onClose} style={{ marginTop: "20px", width: "100%", background: "none", border: "1px solid #2a2a2a", color: "#6b7280", padding: "10px", borderRadius: "6px", cursor: "pointer", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.8rem" }}>
              Cancel
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default function HeroDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [hero, setHero] = useState(null);
  const [allHeroes, setAllHeroes] = useState([]); // SimilarHeroes için tüm liste
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showTeamModal, setShowTeamModal] = useState(false);
  // Progressive unlock: kullanıcı sayfada zaman geçirdikçe yeni bölümler açılıyor
  const [unlocked, setUnlocked] = useState({ bio: true, stats: false, intel: false, ops: false });

  useEffect(() => {
    setLoading(true);
    setError(null);
    setUnlocked({ bio: true, stats: false, intel: false, ops: false });
    // Hero detayı + tüm liste paralel çekiliyor
    Promise.all([getHeroById(id), getAllHeroes()])
      .then(([data, all]) => {
        setHero(data);
        setAllHeroes(filterMarvelHeroes(all));
        setLoading(false);
        // Sırasıyla bölümleri aç
        setTimeout(() => setUnlocked((u) => ({ ...u, stats: true })), 800);
        setTimeout(() => setUnlocked((u) => ({ ...u, intel: true })), 2000);
        setTimeout(() => setUnlocked((u) => ({ ...u, ops: true })), 3500);
      })
      .catch((e) => { setError(e.message); setLoading(false); });
  }, [id]);

  if (loading) return <main style={{ padding: "80px 24px" }}><Loading text="Accessing classified file..." /></main>;
  if (error) return <main style={{ padding: "80px 24px" }}><ErrorMessage message={error} /></main>;
  if (!hero) return null;

  const bio = hero.biography || {};
  const stats = hero.powerstats || {};
  const appearance = hero.appearance || {};
  const work = hero.work || {};
  const connections = hero.connections || {};

  const overallPower = Math.round(
    Object.values(stats).filter(Boolean).reduce((a, b) => a + b, 0) /
    (Object.values(stats).filter(Boolean).length || 1)
  );

  const regions = getRegionAffinity(hero);
  const counters = getThreatCounters(hero);

  return (
    <main>
      {/* Geri butonu */}
      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "24px 24px 0" }}>
        <button onClick={() => navigate(-1)}
          style={{ background: "none", border: "1px solid #2a2a2a", color: "#9ca3af", padding: "8px 16px", borderRadius: "4px", cursor: "pointer", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.8rem", letterSpacing: "2px", textTransform: "uppercase", transition: "all 0.2s" }}
          onMouseEnter={(e) => { e.target.style.borderColor = "#E62429"; e.target.style.color = "white"; }}
          onMouseLeave={(e) => { e.target.style.borderColor = "#2a2a2a"; e.target.style.color = "#9ca3af"; }}
        >← Back</button>
      </div>

      {/* BANNER */}
      <div style={{ background: "linear-gradient(180deg, #1a0000 0%, #0a0a0a 100%)", borderBottom: "1px solid #2a2a2a", padding: "48px 24px", marginBottom: "0" }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto", display: "grid", gridTemplateColumns: "auto 1fr", gap: "40px", alignItems: "center" }}>
          <div style={{ position: "relative", flexShrink: 0 }}>
            <div style={{ width: "220px", height: "280px", borderRadius: "8px", overflow: "hidden", border: "2px solid #2a2a2a", boxShadow: "0 0 40px rgba(230,36,41,0.2)" }}>
              <img src={hero.images?.lg || hero.images?.md} alt={hero.name} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} />
            </div>
            <div style={{ position: "absolute", bottom: "-16px", left: "50%", transform: "translateX(-50%)", background: "#E62429", padding: "4px 16px", fontFamily: "'Bebas Neue', cursive", fontSize: "1.2rem", letterSpacing: "2px", whiteSpace: "nowrap", borderRadius: "4px" }}>
              {overallPower} PWR
            </div>
          </div>

          <div style={{ paddingTop: "8px" }}>
            <div style={{ marginBottom: "4px" }}>
              <span className={`tag ${bio.alignment === "good" ? "tag-good" : bio.alignment === "bad" ? "tag-bad" : "tag-neutral"}`} style={{ marginRight: "8px" }}>{bio.alignment || "Unknown"}</span>
              <span className="tag tag-neutral">{bio.publisher || "Marvel"}</span>
            </div>
            <h1 style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "clamp(3rem, 6vw, 5rem)", letterSpacing: "4px", color: "white", lineHeight: 1, margin: "12px 0 4px" }}>{hero.name}</h1>
            <p style={{ fontFamily: "'Share Tech Mono', monospace", color: "#6b7280", fontSize: "0.9rem", marginBottom: "24px" }}>{bio.fullName !== hero.name ? bio.fullName : ""}</p>

            <div style={{ display: "flex", gap: "24px", flexWrap: "wrap", marginBottom: "24px" }}>
              {[{ label: "Race", value: appearance.race }, { label: "Gender", value: appearance.gender }, { label: "Height", value: appearance.height?.[0] }, { label: "First App.", value: bio.firstAppearance }]
                .filter((i) => i.value && i.value !== "-")
                .map((item) => (
                  <div key={item.label}>
                    <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.65rem", letterSpacing: "2px", color: "#4b5563", textTransform: "uppercase", marginBottom: "2px" }}>{item.label}</div>
                    <div style={{ color: "#d1d5db", fontSize: "0.9rem" }}>{item.value}</div>
                  </div>
                ))}
            </div>

            {/* Aksiyon butonları */}
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <FavoriteButton heroId={hero.id} size="lg" />
              <button onClick={() => setShowTeamModal(true)} className="btn-primary" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span>⚡</span> Add to Team
              </button>
              <Link to={`/compare?hero1=${hero.id}`} style={{ textDecoration: "none" }}>
                <button style={{ background: "transparent", border: "1px solid #2a2a2a", color: "#9ca3af", fontWeight: 600, padding: "10px 20px", textTransform: "uppercase", letterSpacing: "0.1em", transition: "all 0.2s", borderRadius: "4px", fontSize: "0.8rem", cursor: "pointer", fontFamily: "'Barlow', sans-serif" }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#E62429"; e.currentTarget.style.color = "white"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#2a2a2a"; e.currentTarget.style.color = "#9ca3af"; }}>
                  ⚔ Compare
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* İÇERİK */}
      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "48px 24px" }}>

        {/* BÖLÜM 1: Biyografi - hemen açık */}
        <RevealSection>
          <SectionHeader label="01" title="BIOGRAPHY" unlocked={unlocked.bio} />
          {unlocked.bio && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", marginBottom: "48px" }}>
              <Card>
                <InfoRow label="Full Name" value={bio.fullName} />
                <InfoRow label="Alter Egos" value={bio.alterEgos !== "No alter egos found." ? bio.alterEgos : null} />
                <InfoRow label="Aliases" value={bio.aliases?.join(", ")} />
                <InfoRow label="Place of Birth" value={bio.placeOfBirth} />
                <InfoRow label="First Appearance" value={bio.firstAppearance} />
                <InfoRow label="Alignment" value={bio.alignment} />
              </Card>
              <Card>
                <InfoRow label="Gender" value={appearance.gender} />
                <InfoRow label="Race" value={appearance.race} />
                <InfoRow label="Height" value={appearance.height?.join(" / ")} />
                <InfoRow label="Weight" value={appearance.weight?.join(" / ")} />
                <InfoRow label="Eye Color" value={appearance.eyeColor} />
                <InfoRow label="Hair Color" value={appearance.hairColor} />
              </Card>
            </div>
          )}
        </RevealSection>

        {/* BÖLÜM 2: Power Stats - 0.8s sonra açılıyor */}
        <RevealSection delay={100}>
          <SectionHeader label="02" title="POWER STATS" unlocked={unlocked.stats} locked={!unlocked.stats} lockMsg="Analyzing combat data..." />
          {unlocked.stats && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", marginBottom: "48px" }}>
              <Card>
                {Object.entries(stats).map(([key, val], i) => (
                  <StatRow key={key} label={key} value={val} color={STAT_COLORS[key]} delay={i * 80} />
                ))}
              </Card>
              <Card>
                <p style={{ color: "#6b7280", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.75rem", letterSpacing: "2px", marginBottom: "16px" }}>OVERALL RATING</p>
                <div style={{ textAlign: "center", padding: "20px 0" }}>
                  <div style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "6rem", color: "#E62429", lineHeight: 1 }}>{overallPower}</div>
                  <div style={{ color: "#6b7280", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.75rem", letterSpacing: "3px" }}>/ 100</div>
                </div>
                {/* Radar-style mini chart */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginTop: "16px" }}>
                  {Object.entries(stats).map(([key, val]) => (
                    <div key={key} style={{ background: "#1a1a1a", borderRadius: "6px", padding: "8px 10px" }}>
                      <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.6rem", color: "#4b5563", letterSpacing: "1px", textTransform: "uppercase", marginBottom: "4px" }}>{key}</div>
                      <div style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1.2rem", color: STAT_COLORS[key] || "white" }}>{val || "—"}</div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}
        </RevealSection>

        {/* BÖLÜM 3: Intel - 2s sonra açılıyor */}
        <RevealSection delay={100}>
          <SectionHeader label="03" title="FIELD INTELLIGENCE" unlocked={unlocked.intel} locked={!unlocked.intel} lockMsg="Decrypting intelligence files..." />
          {unlocked.intel && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", marginBottom: "48px" }}>
              {/* Bölge uygunluğu */}
              <Card>
                <p style={{ color: "#6b7280", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.75rem", letterSpacing: "2px", marginBottom: "16px" }}>ACTIVE REGIONS</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {regions.map((r) => (
                    <span key={r} style={{ background: "rgba(29,111,164,0.2)", border: "1px solid rgba(29,111,164,0.4)", color: "#60a5fa", padding: "5px 12px", borderRadius: "20px", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.75rem" }}>
                      📍 {r}
                    </span>
                  ))}
                </div>
                <div style={{ height: "1px", background: "#2a2a2a", margin: "20px 0" }} />
                <p style={{ color: "#6b7280", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.75rem", letterSpacing: "2px", marginBottom: "16px" }}>EFFECTIVE AGAINST</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {counters.map((c) => (
                    <span key={c} style={{ background: "rgba(74,222,128,0.1)", border: "1px solid rgba(74,222,128,0.3)", color: "#4ade80", padding: "5px 12px", borderRadius: "20px", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.75rem" }}>
                      ✓ {c}
                    </span>
                  ))}
                </div>
              </Card>

              {/* Bağlantılar */}
              <Card>
                <InfoRow label="Occupation" value={work.occupation} />
                <InfoRow label="Base" value={work.base} />
                <InfoRow label="Group Affiliation" value={connections.groupAffiliation} />
                <InfoRow label="Relatives" value={connections.relatives} />
              </Card>
            </div>
          )}
        </RevealSection>

        {/* BÖLÜM 4: Ops - 3.5s sonra açılıyor */}
        <RevealSection delay={100}>
          <SectionHeader label="04" title="OPERATIONS" unlocked={unlocked.ops} locked={!unlocked.ops} lockMsg="Clearance level insufficient..." />
          {unlocked.ops && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", marginBottom: "48px" }}>
              <Card>
                <p style={{ color: "#6b7280", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.75rem", letterSpacing: "2px", marginBottom: "20px" }}>QUICK ACTIONS</p>
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  <Link to={`/compare?hero1=${hero.id}`} style={{ textDecoration: "none" }}>
                    <button style={{ width: "100%", background: "#1a1a1a", border: "1px solid #2a2a2a", color: "white", padding: "14px", borderRadius: "6px", cursor: "pointer", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.8rem", letterSpacing: "2px", textTransform: "uppercase", textAlign: "left", display: "flex", justifyContent: "space-between", transition: "border-color 0.2s" }}
                      onMouseEnter={(e) => e.currentTarget.style.borderColor = "#E62429"}
                      onMouseLeave={(e) => e.currentTarget.style.borderColor = "#2a2a2a"}>
                      <span>⚔ Head-to-Head Compare</span><span style={{ color: "#6b7280" }}>→</span>
                    </button>
                  </Link>
                  <Link to="/mission" style={{ textDecoration: "none" }}>
                    <button style={{ width: "100%", background: "#1a1a1a", border: "1px solid #2a2a2a", color: "white", padding: "14px", borderRadius: "6px", cursor: "pointer", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.8rem", letterSpacing: "2px", textTransform: "uppercase", textAlign: "left", display: "flex", justifyContent: "space-between", transition: "border-color 0.2s" }}
                      onMouseEnter={(e) => e.currentTarget.style.borderColor = "#F5A623"}
                      onMouseLeave={(e) => e.currentTarget.style.borderColor = "#2a2a2a"}>
                      <span>🎯 Plan a Mission</span><span style={{ color: "#6b7280" }}>→</span>
                    </button>
                  </Link>
                  <button onClick={() => setShowTeamModal(true)} style={{ width: "100%", background: "#1a1a1a", border: "1px solid #2a2a2a", color: "white", padding: "14px", borderRadius: "6px", cursor: "pointer", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.8rem", letterSpacing: "2px", textTransform: "uppercase", textAlign: "left", display: "flex", justifyContent: "space-between", transition: "border-color 0.2s" }}
                    onMouseEnter={(e) => e.currentTarget.style.borderColor = "#a78bfa"}
                    onMouseLeave={(e) => e.currentTarget.style.borderColor = "#2a2a2a"}>
                    <span>⚡ Add to Team</span><span style={{ color: "#6b7280" }}>→</span>
                  </button>
                </div>
              </Card>
              <Card>
                <p style={{ color: "#6b7280", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.75rem", letterSpacing: "2px", marginBottom: "20px" }}>MISSION SUITABILITY</p>
                {[
                  { type: "Combat", score: Math.round(((stats.strength || 0) * 0.4 + (stats.combat || 0) * 0.6) / 1) },
                  { type: "Stealth", score: Math.round(((stats.intelligence || 0) * 0.4 + (stats.speed || 0) * 0.3 + (stats.combat || 0) * 0.3)) },
                  { type: "Rescue", score: Math.round(((stats.speed || 0) * 0.4 + (stats.power || 0) * 0.3 + (stats.durability || 0) * 0.3)) },
                  { type: "Space", score: Math.round(((stats.power || 0) * 0.5 + (stats.durability || 0) * 0.5)) },
                ].map(({ type, score }) => {
                  const clampedScore = Math.min(score, 100);
                  const color = clampedScore >= 75 ? "#4ade80" : clampedScore >= 50 ? "#F5A623" : "#f87171";
                  return (
                    <div key={type} style={{ marginBottom: "12px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                        <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", color: "#6b7280", textTransform: "uppercase", letterSpacing: "1px" }}>{type}</span>
                        <span style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1rem", color }}>{clampedScore}</span>
                      </div>
                      <div className="stat-bar"><div className="stat-bar-fill" style={{ width: `${clampedScore}%`, background: `linear-gradient(90deg, ${color}88, ${color})` }} /></div>
                    </div>
                  );
                })}
              </Card>
            </div>
          )}
        </RevealSection>
      </div>

      {/* Benzer karakterler - ops bölümü açıldıktan sonra göster */}
      {unlocked.ops && allHeroes.length > 0 && (
        <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 24px" }}>
          <SimilarHeroes currentHero={hero} allHeroes={allHeroes} />
        </div>
      )}

      {showTeamModal && <AddToTeamModal heroId={hero.id} heroName={hero.name} onClose={() => setShowTeamModal(false)} />}
    </main>
  );
}

// Küçük yardımcı bileşenler
function Card({ children }) {
  return (
    <div style={{ background: "#111111", border: "1px solid #2a2a2a", borderRadius: "8px", padding: "28px" }}>
      {children}
    </div>
  );
}

function SectionHeader({ label, title, unlocked, locked, lockMsg }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px" }}>
      <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", color: "#E62429", letterSpacing: "2px", flexShrink: 0 }}>{label}</div>
      <div style={{ height: "1px", width: "24px", background: "#E62429" }} />
      <h2 style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1.8rem", letterSpacing: "4px", color: unlocked ? "white" : "#3a3a3a", transition: "color 0.5s" }}>{title}</h2>
      {locked && (
        <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", color: "#4b5563", letterSpacing: "2px", animation: "pulse 1.5s ease-in-out infinite" }}>
          ⟳ {lockMsg}
        </span>
      )}
      <style>{`@keyframes pulse { 0%,100%{opacity:0.4} 50%{opacity:1} }`}</style>
    </div>
  );
}
