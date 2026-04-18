// Compare sayfası - tüm Marvel karakterleri karşılaştırılabiliyor
// Favori karakterler dropdown'da en üstte görünüyor

import { useEffect, useState, useMemo } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { getAllHeroes, filterMarvelHeroes, searchHeroes, sortWithFavoritesFirst } from "../services/api";
import { getFavorites } from "../services/favorites";
import { Loading, ErrorMessage } from "../components/LoadingError";

const STATS = ["intelligence", "strength", "speed", "durability", "power", "combat"];

const STAT_COLORS = {
  intelligence: "#60a5fa",
  strength: "#f87171",
  speed: "#34d399",
  durability: "#a78bfa",
  power: "#F5A623",
  combat: "#E62429",
};

function HeroSelector({ heroes, favoriteIds, selectedId, onSelect, label }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  // Favoriler üstte, arama filtresi uygulı
  const results = useMemo(() => {
    const searched = query ? searchHeroes(heroes, query) : heroes;
    const sorted = sortWithFavoritesFirst(searched, favoriteIds);
    return sorted.slice(0, 30);
  }, [heroes, favoriteIds, query]);

  const selected = heroes.find((h) => h.id === selectedId);
  const favSet = new Set(favoriteIds);

  return (
    <div style={{ position: "relative" }}>
      <label style={{ display: "block", color: "#6b7280", fontSize: "0.7rem", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "2px", marginBottom: "8px", textTransform: "uppercase" }}>{label}</label>
      <button onClick={() => setOpen(!open)}
        style={{ width: "100%", background: "#1a1a1a", border: `1px solid ${open ? "#E62429" : "#2a2a2a"}`, color: selected ? "white" : "#6b7280", padding: "12px 16px", borderRadius: "4px", textAlign: "left", cursor: "pointer", fontFamily: "'Barlow', sans-serif", fontSize: "0.9rem", display: "flex", alignItems: "center", gap: "10px", transition: "border-color 0.2s" }}>
        {selected && <img src={selected.images?.sm} alt="" style={{ width: "28px", height: "28px", borderRadius: "50%", objectFit: "cover", objectPosition: "top" }} />}
        {selected ? selected.name : "Select a character..."}
        {selected && favSet.has(selected.id) && <span style={{ color: "#E62429", fontSize: "0.75rem" }}>♥</span>}
        <span style={{ marginLeft: "auto", color: "#6b7280" }}>▾</span>
      </button>

      {open && (
        <div style={{ position: "absolute", top: "100%", left: 0, right: 0, zIndex: 50, background: "#1a1a1a", border: "1px solid #E62429", borderRadius: "4px", boxShadow: "0 8px 32px rgba(0,0,0,0.8)", overflow: "hidden", marginTop: "4px" }}>
          <div style={{ padding: "8px" }}>
            <input autoFocus type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search all characters..."
              style={{ width: "100%", background: "#0a0a0a", border: "1px solid #2a2a2a", color: "white", padding: "8px 12px", borderRadius: "4px", fontFamily: "'Barlow', sans-serif", outline: "none" }} />
          </div>
          {favoriteIds.length > 0 && !query && (
            <div style={{ padding: "4px 12px", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.6rem", color: "#E62429", letterSpacing: "2px" }}>♥ FAVORITES</div>
          )}
          <div style={{ maxHeight: "300px", overflowY: "auto" }}>
            {results.map((h, idx) => {
              const isFav = favSet.has(h.id);
              const prevFav = idx > 0 && favSet.has(results[idx - 1].id);
              const showDivider = !isFav && (idx === 0 || prevFav) && favoriteIds.length > 0 && !query;
              return (
                <>
                  {showDivider && <div key={`div-${h.id}`} style={{ padding: "4px 12px", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.6rem", color: "#4b5563", letterSpacing: "2px", borderTop: "1px solid #2a2a2a" }}>ALL CHARACTERS</div>}
                  <button key={h.id}
                    onClick={() => { onSelect(h.id); setOpen(false); setQuery(""); }}
                    style={{ display: "flex", alignItems: "center", gap: "10px", width: "100%", background: h.id === selectedId ? "#2a0000" : "none", border: "none", color: "white", padding: "8px 12px", cursor: "pointer", textAlign: "left", fontFamily: "'Barlow', sans-serif", fontSize: "0.85rem", transition: "background 0.15s" }}
                    onMouseEnter={(e) => { if (h.id !== selectedId) e.currentTarget.style.background = "#1f1f1f"; }}
                    onMouseLeave={(e) => { if (h.id !== selectedId) e.currentTarget.style.background = "none"; }}>
                    <img src={h.images?.sm} alt="" style={{ width: "32px", height: "32px", borderRadius: "50%", objectFit: "cover", objectPosition: "top", flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ fontWeight: 600 }}>{h.name}</span>
                        {isFav && <span style={{ color: "#E62429", fontSize: "0.7rem" }}>♥</span>}
                      </div>
                      <div style={{ color: "#6b7280", fontSize: "0.75rem" }}>{h.biography?.alignment}</div>
                    </div>
                    <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.65rem", color: "#4b5563" }}>
                      PWR {h.powerstats?.power || "?"}
                    </div>
                  </button>
                </>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function CompareStatRow({ stat, val1, val2 }) {
  const [w1, setW1] = useState(0);
  const [w2, setW2] = useState(0);
  useEffect(() => { const t = setTimeout(() => { setW1(val1 || 0); setW2(val2 || 0); }, 200); return () => clearTimeout(t); }, [val1, val2]);
  const winner = val1 > val2 ? 1 : val2 > val1 ? 2 : 0;
  const color = STAT_COLORS[stat];

  return (
    <div style={{ marginBottom: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
        <span style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1.3rem", letterSpacing: "2px", color: winner === 1 ? color : "#4b5563" }}>{val1 || 0}</span>
        <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", letterSpacing: "3px", color: "#6b7280", textTransform: "uppercase" }}>{stat}</span>
        <span style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1.3rem", letterSpacing: "2px", color: winner === 2 ? color : "#4b5563" }}>{val2 || 0}</span>
      </div>
      <div style={{ display: "flex", height: "8px", borderRadius: "4px", overflow: "hidden", gap: "2px" }}>
        <div style={{ flex: 1, background: "#1a1a1a", display: "flex", justifyContent: "flex-end", borderRadius: "4px 0 0 4px", overflow: "hidden" }}>
          <div style={{ width: `${w1}%`, background: color, transition: "width 0.8s ease", borderRadius: "4px 0 0 4px" }} />
        </div>
        <div style={{ flex: 1, background: "#1a1a1a", display: "flex", borderRadius: "0 4px 4px 0", overflow: "hidden" }}>
          <div style={{ width: `${w2}%`, background: color, transition: "width 0.8s ease", borderRadius: "0 4px 4px 0" }} />
        </div>
      </div>
    </div>
  );
}

export default function Compare() {
  const [searchParams] = useSearchParams();
  const [allHeroes, setAllHeroes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hero1Id, setHero1Id] = useState(searchParams.get("hero1") ? parseInt(searchParams.get("hero1")) : null);
  const [hero2Id, setHero2Id] = useState(null);
  const favoriteIds = getFavorites();

  useEffect(() => {
    getAllHeroes()
      .then((all) => { setAllHeroes(filterMarvelHeroes(all)); setLoading(false); })
      .catch((e) => { setError(e.message); setLoading(false); });
  }, []);

  const hero1 = allHeroes.find((h) => h.id === hero1Id);
  const hero2 = allHeroes.find((h) => h.id === hero2Id);

  const winner = useMemo(() => {
    if (!hero1 || !hero2) return null;
    const s1 = STATS.reduce((a, s) => a + (hero1.powerstats?.[s] || 0), 0);
    const s2 = STATS.reduce((a, s) => a + (hero2.powerstats?.[s] || 0), 0);
    return s1 > s2 ? hero1 : s2 > s1 ? hero2 : null;
  }, [hero1, hero2]);

  return (
    <main style={{ maxWidth: "1100px", margin: "0 auto", padding: "48px 24px" }}>
      <div style={{ textAlign: "center", marginBottom: "48px" }}>
        <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", letterSpacing: "4px", color: "#E62429", marginBottom: "8px" }}>HEAD TO HEAD</div>
        <h1 style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "4rem", letterSpacing: "6px", color: "white" }}>COMPARE</h1>
        <p style={{ color: "#6b7280" }}>All Marvel characters available · Favorites appear first ♥</p>
      </div>

      {loading && <Loading text="Loading full roster..." />}
      {error && <ErrorMessage message={error} />}

      {!loading && !error && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: "24px", alignItems: "end", marginBottom: "48px" }}>
            <HeroSelector heroes={allHeroes} favoriteIds={favoriteIds} selectedId={hero1Id} onSelect={setHero1Id} label="Character 1" />
            <div style={{ textAlign: "center", fontFamily: "'Bebas Neue', cursive", fontSize: "2rem", color: "#E62429", letterSpacing: "4px", paddingBottom: "10px" }}>VS</div>
            <HeroSelector heroes={allHeroes} favoriteIds={favoriteIds} selectedId={hero2Id} onSelect={setHero2Id} label="Character 2" />
          </div>

          {(hero1 || hero2) && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: "24px", marginBottom: "40px", alignItems: "center" }}>
              <HeroPortrait hero={hero1} winner={winner} />
              <div style={{ textAlign: "center", fontFamily: "'Bebas Neue', cursive", fontSize: "3rem", color: "#2a2a2a", letterSpacing: "4px" }}>VS</div>
              <HeroPortrait hero={hero2} winner={winner} right />
            </div>
          )}

          {hero1 && hero2 && (
            <div style={{ background: "#111111", border: "1px solid #2a2a2a", borderRadius: "8px", padding: "32px" }}>
              <h2 style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1.5rem", letterSpacing: "4px", color: "white", marginBottom: "28px", textAlign: "center" }}>POWERSTATS COMPARISON</h2>
              {STATS.map((stat) => (
                <CompareStatRow key={stat} stat={stat} val1={hero1.powerstats?.[stat]} val2={hero2.powerstats?.[stat]} />
              ))}
              <div style={{ borderTop: "1px solid #2a2a2a", paddingTop: "20px", marginTop: "8px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "2.5rem", color: winner?.id === hero1.id ? "#F5A623" : "#E62429" }}>
                    {STATS.reduce((a, s) => a + (hero1.powerstats?.[s] || 0), 0)}
                  </span>
                  <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", letterSpacing: "3px", color: "#6b7280", textTransform: "uppercase" }}>Total Score</span>
                  <span style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "2.5rem", color: winner?.id === hero2.id ? "#F5A623" : "#E62429" }}>
                    {STATS.reduce((a, s) => a + (hero2.powerstats?.[s] || 0), 0)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {!hero1 && !hero2 && (
            <div style={{ textAlign: "center", padding: "60px 0", color: "#4b5563" }}>
              <div style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "5rem", letterSpacing: "8px", opacity: 0.2 }}>VS</div>
              <p style={{ fontFamily: "'Share Tech Mono', monospace", letterSpacing: "2px" }}>Select two characters above to begin</p>
            </div>
          )}
        </>
      )}
    </main>
  );
}

function HeroPortrait({ hero, winner, right }) {
  if (!hero) return (
    <div style={{ textAlign: "center" }}>
      <div style={{ width: "180px", height: "220px", border: "2px dashed #2a2a2a", borderRadius: "8px", margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "center", color: "#4b5563", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.75rem" }}>SELECT</div>
    </div>
  );
  const isWinner = winner?.id === hero.id;
  return (
    <div style={{ textAlign: "center" }}>
      <Link to={`/hero/${hero.id}`}>
        <img src={hero.images?.lg || hero.images?.md} alt={hero.name}
          style={{ width: "180px", height: "220px", objectFit: "cover", objectPosition: "top", borderRadius: "8px", border: isWinner ? "2px solid #F5A623" : "2px solid #2a2a2a", boxShadow: isWinner ? "0 0 30px rgba(245,166,35,0.4)" : "none", transition: "all 0.5s", display: "block", margin: "0 auto 12px" }} />
      </Link>
      <div style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1.5rem", letterSpacing: "3px", color: "white" }}>{hero.name}</div>
      {isWinner && <div style={{ color: "#F5A623", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.75rem", letterSpacing: "3px", marginTop: "4px" }}>★ WINNER</div>}
    </div>
  );
}
