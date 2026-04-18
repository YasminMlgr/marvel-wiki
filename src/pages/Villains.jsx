// Villains sayfası - sadece Marvel kötü karakterlerini listeleyen sayfa
// Heroes sayfasıyla benzer yapıda ama alignment filtresi yok (hepsi zaten "bad")

import { useEffect, useState, useMemo } from "react";
import { getAllHeroes, filterMarvelHeroes, searchHeroes, sortByPowerstat } from "../services/api";
import HeroCard from "../components/HeroCard";
import SearchBar from "../components/SearchBar";
import { Loading, ErrorMessage } from "../components/LoadingError";

// Sayfa başına gösterilecek karakter sayısı
const ITEMS_PER_PAGE = 24;

export default function Villains() {
  // Sadece kötü karakterleri tutuyoruz (alignment === "bad")
  const [villains, setVillains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filtre state'leri
  const [search, setSearch] = useState("");
  const [sortStat, setSortStat] = useState("");
  const [page, setPage] = useState(1);

  // Veriyi çek ve sadece kötü karakterleri filtrele
  useEffect(() => {
    getAllHeroes()
      .then((all) => {
        const marvel = filterMarvelHeroes(all);
        // alignment === "bad" olanları al
        const bad = marvel.filter((h) => h.biography?.alignment === "bad");
        setVillains(bad);
        setLoading(false);
      })
      .catch((e) => { setError(e.message); setLoading(false); });
  }, []);

  // Arama ve sıralama uygulanmış liste
  // useMemo ile gereksiz yeniden hesaplamaları önlüyoruz
  const filtered = useMemo(() => {
    let result = searchHeroes(villains, search);
    result = sortByPowerstat(result, sortStat);
    return result;
  }, [villains, search, sortStat]);

  // Filtre değişince 1. sayfaya dön
  useEffect(() => { setPage(1); }, [search, sortStat]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  // Buton stil fonksiyonu - aktif/pasif duruma göre stil döndürüyor
  const btnStyle = (active) => ({
    padding: "8px 16px",
    background: active ? "#E62429" : "#1a1a1a",
    border: `1px solid ${active ? "#E62429" : "#2a2a2a"}`,
    color: active ? "white" : "#9ca3af",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "0.8rem",
    fontFamily: "'Share Tech Mono', monospace",
    textTransform: "uppercase",
    letterSpacing: "1px",
    transition: "all 0.2s",
  });

  return (
    <main style={{ maxWidth: "1280px", margin: "0 auto", padding: "48px 24px" }}>
      
      {/* ===== SAYFA BAŞLIĞI ===== */}
      {/* position: relative kullandık çünkü "Classified" etiketi absolute konumlu */}
      <div style={{ marginBottom: "40px", position: "relative" }}>
        {/* Üstteki gizli dosya etiketi - sadece görsel detay */}
        <div
          style={{
            position: "absolute",
            top: "-20px",
            left: 0,
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: "0.7rem",
            letterSpacing: "4px",
            color: "#E62429",
            textTransform: "uppercase",
          }}
        >
          ▮ Classified
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
          <div style={{ width: "4px", height: "40px", background: "#E62429", borderRadius: "2px" }} />
          <h1 style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "3rem", letterSpacing: "4px", color: "white" }}>
            MARVEL VILLAINS
          </h1>
        </div>
        {/* Kaç kötü karakter bulunduğunu göster */}
        {!loading && (
          <p style={{ color: "#6b7280", paddingLeft: "16px", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.85rem" }}>
            {filtered.length} threats identified
          </p>
        )}
      </div>

      {/* ===== FİLTRE PANELİ ===== */}
      {/* Villain temasıyla koyu kırmızı arka plan kullandık */}
      <div
        style={{
          background: "#110000",
          border: "1px solid #3a1010",
          borderRadius: "8px",
          padding: "20px",
          marginBottom: "32px",
          display: "flex",
          flexWrap: "wrap",
          gap: "16px",
          alignItems: "flex-end",
        }}
      >
        {/* İsme göre arama */}
        <div style={{ flex: "1", minWidth: "220px" }}>
          <label style={{ display: "block", color: "#6b7280", fontSize: "0.7rem", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "2px", marginBottom: "8px" }}>
            SEARCH THREAT
          </label>
          <SearchBar value={search} onChange={setSearch} placeholder="e.g. Thanos, Magneto..." />
        </div>

        {/* Tehdit seviyesine göre sıralama */}
        <div>
          <label style={{ display: "block", color: "#6b7280", fontSize: "0.7rem", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "2px", marginBottom: "8px" }}>
            SORT BY THREAT LEVEL
          </label>
          <select
            value={sortStat}
            onChange={(e) => setSortStat(e.target.value)}
            style={{
              background: "#1a0000",
              border: "1px solid #3a1010",
              color: "white",
              padding: "8px 14px",
              borderRadius: "4px",
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: "0.8rem",
              cursor: "pointer",
              outline: "none",
            }}
          >
            <option value="">Default</option>
            <option value="power">Power</option>
            <option value="strength">Strength</option>
            <option value="intelligence">Intelligence</option>
            <option value="combat">Combat</option>
          </select>
        </div>
      </div>

      {/* Yükleme ve hata durumları */}
      {loading && <Loading text="Identifying threats..." />}
      {error && <ErrorMessage message={error} />}

      {/* ===== VİLLAIN LİSTESİ VE SAYFALAMA ===== */}
      {!loading && !error && (
        <>
          {paginated.length === 0 ? (
            <div style={{ textAlign: "center", padding: "80px 0", color: "#4b5563" }}>
              <div style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "2rem" }}>No villains found</div>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "20px", marginBottom: "48px" }}>
              {paginated.map((hero) => (
                <HeroCard key={hero.id} hero={hero} />
              ))}
            </div>
          )}

          {/* Sayfalama butonları */}
          {totalPages > 1 && (
            <div style={{ display: "flex", justifyContent: "center", gap: "8px", flexWrap: "wrap" }}>
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} style={{ ...btnStyle(false), opacity: page === 1 ? 0.4 : 1 }}>
                ← Prev
              </button>
              {/* Sayfa numaralarını dinamik hesapla */}
              {Array.from({ length: Math.min(7, totalPages) }, (_, i) => {
                let p = totalPages <= 7 ? i + 1 : page <= 4 ? i + 1 : page >= totalPages - 3 ? totalPages - 6 + i : page - 3 + i;
                return <button key={p} onClick={() => setPage(p)} style={btnStyle(page === p)}>{p}</button>;
              })}
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} style={{ ...btnStyle(false), opacity: page === totalPages ? 0.4 : 1 }}>
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
}
