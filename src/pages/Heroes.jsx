// Heroes sayfası - tüm Marvel kahramanlarını listeleyen sayfa
// Arama, filtreleme, sıralama ve sayfalama özellikleri içeriyor

import { useEffect, useState, useMemo } from "react";
import { getAllHeroes, filterMarvelHeroes, searchHeroes, filterByAlignment, sortByPowerstat } from "../services/api";
import HeroCard from "../components/HeroCard";
import SearchBar from "../components/SearchBar";
import { Loading, ErrorMessage } from "../components/LoadingError";

// Bir sayfada kaç karakter göstereceğimizi sabitleyen sabit
const ITEMS_PER_PAGE = 24;

// Sıralama seçenekleri - value: API'deki alan adı, label: kullanıcıya gösterilen ad
const STAT_OPTIONS = [
  { value: "", label: "Default" },
  { value: "power", label: "Power" },
  { value: "strength", label: "Strength" },
  { value: "speed", label: "Speed" },
  { value: "intelligence", label: "Intelligence" },
  { value: "combat", label: "Combat" },
  { value: "durability", label: "Durability" },
];

export default function Heroes() {
  // Tüm Marvel karakterleri - filtrelenmemiş ham liste
  const [allMarvel, setAllMarvel] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filtre state'leri - kullanıcının seçimlerini tutuyoruz
  const [search, setSearch] = useState("");       // arama metni
  const [alignment, setAlignment] = useState("all"); // good / bad / neutral / all
  const [sortStat, setSortStat] = useState("");   // hangi istatistiğe göre sıralanacak
  const [page, setPage] = useState(1);            // mevcut sayfa numarası

  // Sayfa ilk açıldığında veriyi çek
  useEffect(() => {
    getAllHeroes()
      .then((all) => {
        // Sadece Marvel Comics karakterlerini al
        setAllMarvel(filterMarvelHeroes(all));
        setLoading(false);
      })
      .catch((e) => { setError(e.message); setLoading(false); });
  }, []); // [] → sadece bir kez çalış

  // useMemo: filtreler değiştiğinde listeyi yeniden hesapla
  // Her render'da değil, sadece bağımlılıklar değiştiğinde çalışır (performans optimizasyonu)
  const filtered = useMemo(() => {
    let result = allMarvel;
    result = searchHeroes(result, search);       // önce isim araması
    result = filterByAlignment(result, alignment); // sonra alignment filtresi
    result = sortByPowerstat(result, sortStat);  // son olarak sıralama
    return result;
  }, [allMarvel, search, alignment, sortStat]); // bu değerler değişince yeniden hesapla

  // Filtre değişince sayfa 1'e dön (yoksa 5. sayfada kalıp boş sonuç görebiliriz)
  useEffect(() => { setPage(1); }, [search, alignment, sortStat]);

  // Toplam sayfa sayısını hesapla
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  // Mevcut sayfanın karakterlerini al (slice ile)
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  // Filtre butonlarının stilini hesaplayan fonksiyon
  // active true ise kırmızı (seçili), false ise koyu gri
  const filterBtnStyle = (active) => ({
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
      <div style={{ marginBottom: "40px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
          {/* Sol dekoratif kırmızı çizgi */}
          <div style={{ width: "4px", height: "40px", background: "#E62429", borderRadius: "2px" }} />
          <h1 style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "3rem", letterSpacing: "4px", color: "white" }}>
            MARVEL CHARACTERS
          </h1>
        </div>
        {/* Yükleme bittikten sonra kaç sonuç bulunduğunu göster */}
        {!loading && (
          <p style={{ color: "#6b7280", paddingLeft: "16px", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.85rem" }}>
            {filtered.length} characters found
          </p>
        )}
      </div>

      {/* ===== FİLTRE PANELİ ===== */}
      <div
        style={{
          background: "#111111",
          border: "1px solid #2a2a2a",
          borderRadius: "8px",
          padding: "20px",
          marginBottom: "32px",
          display: "flex",
          flexWrap: "wrap", // küçük ekranlarda alt satıra geçiyor
          gap: "16px",
          alignItems: "flex-end",
        }}
      >
        {/* Metin arama */}
        <div style={{ flex: "1", minWidth: "220px" }}>
          <label style={{ display: "block", color: "#6b7280", fontSize: "0.7rem", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "2px", marginBottom: "8px" }}>
            SEARCH
          </label>
          {/* SearchBar'a value ve onChange geçiyoruz - controlled component pattern */}
          <SearchBar value={search} onChange={setSearch} placeholder="e.g. Spider-Man, Thor..." />
        </div>

        {/* Alignment buton grubu - "all", "good", "bad", "neutral" */}
        <div>
          <label style={{ display: "block", color: "#6b7280", fontSize: "0.7rem", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "2px", marginBottom: "8px" }}>
            ALIGNMENT
          </label>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {["all", "good", "bad", "neutral"].map((a) => (
              <button
                key={a}
                style={filterBtnStyle(alignment === a)} // aktif olan farklı renk
                onClick={() => setAlignment(a)}
              >
                {a}
              </button>
            ))}
          </div>
        </div>

        {/* İstatistiğe göre sıralama dropdown'ı */}
        <div>
          <label style={{ display: "block", color: "#6b7280", fontSize: "0.7rem", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "2px", marginBottom: "8px" }}>
            SORT BY
          </label>
          <select
            value={sortStat}
            onChange={(e) => setSortStat(e.target.value)}
            style={{
              background: "#1a1a1a",
              border: "1px solid #2a2a2a",
              color: "white",
              padding: "8px 14px",
              borderRadius: "4px",
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: "0.8rem",
              cursor: "pointer",
              outline: "none",
            }}
          >
            {STAT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Yükleme ve hata durumları */}
      {loading && <Loading text="Loading characters..." />}
      {error && <ErrorMessage message={error} />}

      {/* ===== KARAKTER LİSTESİ VE SAYFALAMA ===== */}
      {!loading && !error && (
        <>
          {/* Sonuç bulunamadıysa mesaj göster */}
          {paginated.length === 0 ? (
            <div style={{ textAlign: "center", padding: "80px 0", color: "#4b5563" }}>
              <div style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "2rem", letterSpacing: "4px" }}>
                No characters found
              </div>
              <p style={{ fontFamily: "'Share Tech Mono', monospace", marginTop: "8px" }}>
                Try adjusting your search or filters
              </p>
            </div>
          ) : (
            // Responsive grid - ekran genişliğine göre sütun sayısı otomatik değişiyor
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
                gap: "20px",
                marginBottom: "48px",
              }}
            >
              {paginated.map((hero) => (
                <HeroCard key={hero.id} hero={hero} />
              ))}
            </div>
          )}

          {/* Sayfalama - sadece birden fazla sayfa varsa göster */}
          {totalPages > 1 && (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
              {/* Önceki sayfa butonu */}
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))} // 1'den küçük olmasın
                disabled={page === 1}
                style={{
                  ...filterBtnStyle(false),
                  opacity: page === 1 ? 0.4 : 1, // ilk sayfadaysa soluk göster
                  cursor: page === 1 ? "not-allowed" : "pointer",
                }}
              >
                ← Prev
              </button>

              {/* Sayfa numaraları - max 7 numara gösteriyoruz */}
              {Array.from({ length: Math.min(7, totalPages) }, (_, i) => {
                // Sayfa numarasını hesapla: mevcut sayfaya göre kaydır
                let pageNum;
                if (totalPages <= 7) pageNum = i + 1;
                else if (page <= 4) pageNum = i + 1;
                else if (page >= totalPages - 3) pageNum = totalPages - 6 + i;
                else pageNum = page - 3 + i;
                return (
                  <button
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    style={filterBtnStyle(page === pageNum)} // aktif sayfa kırmızı
                  >
                    {pageNum}
                  </button>
                );
              })}

              {/* Sonraki sayfa butonu */}
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))} // son sayfayı geçmesin
                disabled={page === totalPages}
                style={{
                  ...filterBtnStyle(false),
                  opacity: page === totalPages ? 0.4 : 1,
                  cursor: page === totalPages ? "not-allowed" : "pointer",
                }}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
}
