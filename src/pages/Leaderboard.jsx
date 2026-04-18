// Leaderboard - her istatistik kategorisinde en iyi Marvel karakterlerini sıralayan sayfa
import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { getAllHeroes, filterMarvelHeroes } from "../services/api";
import { getFavorites } from "../services/favorites";
import { Loading, ErrorMessage } from "../components/LoadingError";

const STATS = [
  { key: "power",        label: "Power",        icon: "⚡", color: "#F5A623" },
  { key: "strength",     label: "Strength",     icon: "💪", color: "#f87171" },
  { key: "intelligence", label: "Intelligence", icon: "🧠", color: "#60a5fa" },
  { key: "speed",        label: "Speed",        icon: "💨", color: "#34d399" },
  { key: "durability",   label: "Durability",   icon: "🛡", color: "#a78bfa" },
  { key: "combat",       label: "Combat",       icon: "⚔", color: "#E62429"  },
];

// Her istatistik için podium (ilk 3) ve listenin geri kalanı
function StatLeaderboard({ stat, heroes, favoriteIds }) {
  const favSet = new Set(favoriteIds);
  const top = heroes.slice(0, 10);
  const podium = top.slice(0, 3);
  const rest   = top.slice(3);

  const podiumOrder = [podium[1], podium[0], podium[2]]; // 2-1-3 sıralaması (görsel)
  const podiumHeights = [140, 180, 110];
  const podiumRanks   = [2, 1, 3];
  const podiumColors  = ["#9ca3af", "#F5A623", "#cd7c2f"];

  return (
    <div style={{ background: "#111", border: "1px solid #2a2a2a", borderRadius: "12px", overflow: "hidden" }}>
      {/* Başlık */}
      <div style={{ padding: "18px 24px", background: "#1a1a1a", borderBottom: "1px solid #2a2a2a", display: "flex", alignItems: "center", gap: "10px" }}>
        <span style={{ fontSize: "1.4rem" }}>{stat.icon}</span>
        <h2 style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1.6rem", letterSpacing: "4px", color: stat.color }}>{stat.label}</h2>
        <span style={{ marginLeft: "auto", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", color: "#4b5563", letterSpacing: "2px" }}>TOP 10</span>
      </div>

      {/* Podyum */}
      <div style={{ padding: "24px 24px 0", display: "flex", alignItems: "flex-end", justifyContent: "center", gap: "8px" }}>
        {podiumOrder.map((hero, i) => {
          if (!hero) return <div key={i} style={{ width: "100px" }} />;
          const isFav = favSet.has(hero.id);
          return (
            <div key={hero.id} style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100px" }}>
              {/* Rank rozeti */}
              <div style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1rem", color: podiumColors[i], letterSpacing: "2px", marginBottom: "4px" }}>
                #{podiumRanks[i]}
              </div>
              {/* Karakter resmi */}
              <Link to={`/hero/${hero.id}`}>
                <div style={{ position: "relative" }}>
                  <img
                    src={hero.images?.sm || hero.images?.md}
                    alt={hero.name}
                    style={{
                      width: podiumRanks[i] === 1 ? "72px" : "56px",
                      height: podiumRanks[i] === 1 ? "86px" : "66px",
                      objectFit: "cover", objectPosition: "top",
                      borderRadius: "8px",
                      border: `2px solid ${podiumColors[i]}`,
                      boxShadow: podiumRanks[i] === 1 ? `0 0 20px ${stat.color}44` : "none",
                      display: "block",
                    }}
                  />
                  {isFav && (
                    <span style={{ position: "absolute", top: "-6px", right: "-6px", fontSize: "0.7rem", color: "#E62429" }}>♥</span>
                  )}
                </div>
              </Link>
              {/* İsim */}
              <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.6rem", color: "#9ca3af", textAlign: "center", marginTop: "6px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "90px" }}>
                {hero.name}
              </div>
              {/* Skor */}
              <div style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1.2rem", color: podiumColors[i] }}>
                {hero.powerstats?.[stat.key] || 0}
              </div>
              {/* Podyum kaidesi */}
              <div style={{
                width: "100%",
                height: `${podiumHeights[i]}px`,
                background: `linear-gradient(180deg, ${podiumColors[i]}22, ${podiumColors[i]}08)`,
                borderTop: `2px solid ${podiumColors[i]}`,
                borderRadius: "4px 4px 0 0",
                marginTop: "6px",
                display: "flex", alignItems: "flex-start", justifyContent: "center", paddingTop: "8px",
              }}>
                <span style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1.8rem", color: `${podiumColors[i]}44` }}>{podiumRanks[i]}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* 4-10 sıra listesi */}
      <div style={{ padding: "0 24px 20px" }}>
        {rest.map((hero, i) => {
          const rank = i + 4;
          const val  = hero.powerstats?.[stat.key] || 0;
          const pct  = Math.round((val / 100) * 100);
          const isFav = favSet.has(hero.id);
          return (
            <div key={hero.id} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px 0", borderBottom: "1px solid #1a1a1a" }}>
              <span style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1rem", color: "#4b5563", width: "22px", textAlign: "right", flexShrink: 0 }}>{rank}</span>
              <Link to={`/hero/${hero.id}`}>
                <img src={hero.images?.sm} alt={hero.name} style={{ width: "32px", height: "36px", objectFit: "cover", objectPosition: "top", borderRadius: "4px", border: "1px solid #2a2a2a", display: "block" }} />
              </Link>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "3px" }}>
                  <Link to={`/hero/${hero.id}`} style={{ textDecoration: "none" }}>
                    <span style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "0.95rem", letterSpacing: "1px", color: "white", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{hero.name}</span>
                  </Link>
                  {isFav && <span style={{ color: "#E62429", fontSize: "0.65rem", flexShrink: 0 }}>♥</span>}
                </div>
                <div style={{ height: "4px", background: "#1f1f1f", borderRadius: "2px", overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${pct}%`, background: `linear-gradient(90deg, ${stat.color}66, ${stat.color})`, borderRadius: "2px", transition: "width 0.8s ease" }} />
                </div>
              </div>
              <span style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1.1rem", color: stat.color, flexShrink: 0, minWidth: "28px", textAlign: "right" }}>{val}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Leaderboard() {
  const [allHeroes, setAllHeroes] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState(null);
  const [activeStat, setActiveStat] = useState("power");
  const [filter, setFilter] = useState("all"); // all | heroes | villains
  const favoriteIds = getFavorites();

  useEffect(() => {
    getAllHeroes()
      .then((all) => { setAllHeroes(filterMarvelHeroes(all)); setLoading(false); })
      .catch((e)  => { setError(e.message); setLoading(false); });
  }, []);

  // Aktif stat ve alignment filtresine göre sıralı top 10
  const rankedByAll = useMemo(() => {
    const base = filter === "all" ? allHeroes
      : filter === "heroes"   ? allHeroes.filter((h) => h.biography?.alignment === "good")
      : allHeroes.filter((h) => h.biography?.alignment === "bad");

    return STATS.reduce((acc, stat) => {
      acc[stat.key] = [...base]
        .filter((h) => (h.powerstats?.[stat.key] || 0) > 0)
        .sort((a, b) => (b.powerstats?.[stat.key] || 0) - (a.powerstats?.[stat.key] || 0))
        .slice(0, 10);
      return acc;
    }, {});
  }, [allHeroes, filter]);

  // "En iyi genel" - tüm statların toplamına göre
  const overallTop = useMemo(() => {
    const base = filter === "all" ? allHeroes
      : filter === "heroes" ? allHeroes.filter((h) => h.biography?.alignment === "good")
      : allHeroes.filter((h) => h.biography?.alignment === "bad");
    return [...base]
      .map((h) => ({
        ...h,
        total: Object.values(h.powerstats || {}).filter(Boolean).reduce((a, b) => a + b, 0),
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);
  }, [allHeroes, filter]);

  if (loading) return <main style={{ padding: "80px 24px" }}><Loading text="Calculating rankings..." /></main>;
  if (error)   return <main style={{ padding: "80px 24px" }}><ErrorMessage message={error} /></main>;

  const tabStyle = (active) => ({
    fontFamily: "'Share Tech Mono', monospace", fontSize: "0.75rem", letterSpacing: "2px",
    padding: "8px 18px", textTransform: "uppercase",
    background: active ? "#E62429" : "transparent",
    border: `1px solid ${active ? "#E62429" : "#2a2a2a"}`,
    color: active ? "white" : "#9ca3af", cursor: "pointer", borderRadius: "4px", transition: "all 0.2s",
  });

  return (
    <main style={{ maxWidth: "1280px", margin: "0 auto", padding: "48px 24px" }}>
      {/* Başlık */}
      <div style={{ marginBottom: "40px" }}>
        <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", letterSpacing: "4px", color: "#E62429", marginBottom: "8px" }}>MARVEL POWER RANKINGS</div>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
          <div style={{ width: "4px", height: "48px", background: "#E62429", borderRadius: "2px" }} />
          <h1 style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "3.5rem", letterSpacing: "4px", color: "white" }}>LEADERBOARD</h1>
        </div>
        <p style={{ color: "#6b7280", paddingLeft: "16px" }}>Top 10 in every power category · Favorites marked ♥</p>
      </div>

      {/* Filtreler */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "32px", flexWrap: "wrap" }}>
        {[["all","All"], ["heroes","Heroes Only"], ["villains","Villains Only"]].map(([v, l]) => (
          <button key={v} style={tabStyle(filter === v)} onClick={() => setFilter(v)}>{l}</button>
        ))}
      </div>

      {/* Genel sıralama özeti */}
      <div style={{ background: "#0d0d0d", border: "1px solid #2a2a2a", borderRadius: "10px", padding: "24px", marginBottom: "40px" }}>
        <h2 style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1.4rem", letterSpacing: "4px", color: "white", marginBottom: "20px" }}>
          🏆 OVERALL POWER RANKING <span style={{ color: "#4b5563", fontSize: "1rem" }}>— Combined Stats</span>
        </h2>
        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
          {overallTop.map((hero, i) => {
            const medals = ["🥇","🥈","🥉","4️⃣","5️⃣"];
            const isFav  = favoriteIds.includes(hero.id);
            return (
              <Link key={hero.id} to={`/hero/${hero.id}`} style={{ textDecoration: "none", flex: "1", minWidth: "140px" }}>
                <div style={{ background: "#111", border: `1px solid ${i === 0 ? "#F5A62344" : "#2a2a2a"}`, borderRadius: "8px", padding: "16px", textAlign: "center", transition: "border-color 0.2s", cursor: "pointer" }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = "#E62429"}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = i === 0 ? "#F5A62344" : "#2a2a2a"}>
                  <div style={{ fontSize: "1.5rem", marginBottom: "8px" }}>{medals[i]}</div>
                  <img src={hero.images?.sm} alt={hero.name} style={{ width: "56px", height: "64px", objectFit: "cover", objectPosition: "top", borderRadius: "6px", border: "1px solid #2a2a2a", display: "block", margin: "0 auto 8px" }} />
                  <div style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "0.95rem", letterSpacing: "2px", color: "white", marginBottom: "2px" }}>{hero.name}</div>
                  {isFav && <span style={{ color: "#E62429", fontSize: "0.65rem" }}>♥ </span>}
                  <div style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1.4rem", color: "#F5A623" }}>{hero.total}</div>
                  <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.6rem", color: "#4b5563" }}>TOTAL</div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Stat seçici tab bar */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "32px", flexWrap: "wrap" }}>
        {STATS.map((s) => (
          <button key={s.key}
            onClick={() => setActiveStat(s.key)}
            style={{
              fontFamily: "'Share Tech Mono', monospace", fontSize: "0.75rem", letterSpacing: "2px",
              padding: "10px 16px", textTransform: "uppercase", cursor: "pointer", borderRadius: "6px", transition: "all 0.2s",
              background: activeStat === s.key ? `${s.color}22` : "transparent",
              border: `1px solid ${activeStat === s.key ? s.color : "#2a2a2a"}`,
              color: activeStat === s.key ? s.color : "#9ca3af",
              display: "flex", alignItems: "center", gap: "6px",
            }}>
            <span>{s.icon}</span> {s.label}
          </button>
        ))}
        <button onClick={() => setActiveStat("all")}
          style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.75rem", letterSpacing: "2px", padding: "10px 16px", textTransform: "uppercase", cursor: "pointer", borderRadius: "6px", transition: "all 0.2s", background: activeStat === "all" ? "#ffffff11" : "transparent", border: `1px solid ${activeStat === "all" ? "#9ca3af" : "#2a2a2a"}`, color: activeStat === "all" ? "white" : "#9ca3af" }}>
          📊 All Stats
        </button>
      </div>

      {/* Tek stat görünümü */}
      {activeStat !== "all" && (
        <StatLeaderboard
          stat={STATS.find((s) => s.key === activeStat)}
          heroes={rankedByAll[activeStat] || []}
          favoriteIds={favoriteIds}
        />
      )}

      {/* Tüm statlar grid görünümü */}
      {activeStat === "all" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(380px, 1fr))", gap: "24px" }}>
          {STATS.map((stat) => (
            <StatLeaderboard key={stat.key} stat={stat} heroes={rankedByAll[stat.key] || []} favoriteIds={favoriteIds} />
          ))}
        </div>
      )}
    </main>
  );
}
