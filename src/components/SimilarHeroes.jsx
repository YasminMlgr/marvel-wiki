// SimilarHeroes - detay sayfasının altında "bunlara da bak" bölümü
// Aynı alignment + benzer stat profili olan karakterleri öneriyor

import { useMemo } from "react";
import { Link } from "react-router-dom";

// İki karakterin stat profilinin ne kadar benzediğini hesapla (0-100)
function similarityScore(a, b) {
  const stats = ["intelligence","strength","speed","durability","power","combat"];
  const statsA = a.powerstats || {};
  const statsB = b.powerstats || {};
  let diff = 0;
  let count = 0;
  for (const s of stats) {
    const va = statsA[s] || 0;
    const vb = statsB[s] || 0;
    if (va > 0 || vb > 0) { diff += Math.abs(va - vb); count++; }
  }
  if (!count) return 0;
  return Math.round(100 - (diff / count));
}

const STAT_COLORS = { intelligence:"#60a5fa", strength:"#f87171", speed:"#34d399", durability:"#a78bfa", power:"#F5A623", combat:"#E62429" };

export default function SimilarHeroes({ currentHero, allHeroes }) {
  const similar = useMemo(() => {
    if (!currentHero || !allHeroes.length) return [];
    const alignment = currentHero.biography?.alignment;
    return allHeroes
      .filter((h) =>
        h.id !== currentHero.id &&
        h.biography?.alignment === alignment &&
        h.images?.sm
      )
      .map((h) => ({ ...h, similarity: similarityScore(currentHero, h) }))
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 5);
  }, [currentHero, allHeroes]);

  if (!similar.length) return null;

  return (
    <div style={{ marginBottom: "48px" }}>
      {/* Bölüm başlığı */}
      <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px" }}>
        <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", color: "#E62429", letterSpacing: "2px" }}>05</div>
        <div style={{ height: "1px", width: "24px", background: "#E62429" }} />
        <h2 style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1.8rem", letterSpacing: "4px", color: "white" }}>SIMILAR CHARACTERS</h2>
        <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.65rem", color: "#4b5563", letterSpacing: "2px" }}>BASED ON POWER PROFILE</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "16px" }}>
        {similar.map((hero) => {
          // Hangi stat en yüksek?
          const topStat = Object.entries(hero.powerstats || {})
            .filter(([, v]) => v > 0)
            .sort(([, a], [, b]) => b - a)[0];

          return (
            <Link key={hero.id} to={`/hero/${hero.id}`} style={{ textDecoration: "none" }}>
              <div
                style={{ background: "#111", border: "1px solid #2a2a2a", borderRadius: "10px", overflow: "hidden", transition: "all 0.25s", cursor: "pointer" }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#E62429"; e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 12px 28px rgba(230,36,41,0.2)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#2a2a2a"; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
              >
                {/* Resim */}
                <div style={{ position: "relative", paddingTop: "110%", background: "#1a1a1a" }}>
                  <img
                    src={hero.images?.sm}
                    alt={hero.name}
                    loading="lazy"
                    style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }}
                  />
                  <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "55%", background: "linear-gradient(transparent, #111)" }} />
                  {/* Benzerlik yüzdesi rozeti */}
                  <div style={{ position: "absolute", top: "8px", right: "8px", background: "rgba(0,0,0,0.75)", border: "1px solid #3a3a3a", borderRadius: "20px", padding: "2px 8px", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.6rem", color: "#9ca3af" }}>
                    {hero.similarity}% match
                  </div>
                </div>

                {/* Bilgi */}
                <div style={{ padding: "10px 12px" }}>
                  <div style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1rem", letterSpacing: "1px", color: "white", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", marginBottom: "6px" }}>
                    {hero.name}
                  </div>
                  {/* En yüksek stat */}
                  {topStat && (
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.6rem", color: "#6b7280", textTransform: "uppercase", letterSpacing: "1px" }}>{topStat[0]}</span>
                      <span style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1rem", color: STAT_COLORS[topStat[0]] || "white" }}>{topStat[1]}</span>
                    </div>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
