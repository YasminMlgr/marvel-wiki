// Ana sayfa - uygulamanın ilk açıldığında görünen karşılama sayfası
// Animasyonlu başlık, istatistik sayaçları ve öne çıkan karakterler içeriyor

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAllHeroes, filterMarvelHeroes } from "../services/api";
import HeroCard from "../components/HeroCard";
import { Loading, ErrorMessage } from "../components/LoadingError";

// İstatistik sayacı bileşeni - 0'dan hedef sayıya animasyonlu şekilde sayıyor
// end: hedef sayı, label: alttaki açıklama metni
function StatNumber({ end, label }) {
  const [count, setCount] = useState(0); // sayacın anlık değeri

  useEffect(() => {
    let start = 0;
    // Her adımda ne kadar artacağını hesapla (50 adımda ulaşacak şekilde)
    const step = Math.ceil(end / 50);

    // setInterval ile her 30ms'de bir sayacı güncelliyoruz
    const timer = setInterval(() => {
      start += step;
      if (start >= end) {
        setCount(end);       // hedeften fazla geçmesin diye tam değeri set ediyoruz
        clearInterval(timer); // hedefe ulaşınca timer'ı durdur
      } else {
        setCount(start);
      }
    }, 30);

    // cleanup: bileşen unmount olursa timer'ı temizle (memory leak önlemi)
    return () => clearInterval(timer);
  }, [end]);

  return (
    <div style={{ textAlign: "center" }}>
      <div style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "3rem", color: "#E62429", letterSpacing: "2px" }}>
        {count.toLocaleString()}+ {/* toLocaleString: 1000 → 1.000 gibi formatlar */}
      </div>
      <div style={{ color: "#6b7280", fontSize: "0.8rem", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "2px", textTransform: "uppercase" }}>
        {label}
      </div>
    </div>
  );
}

export default function Home() {
  // Öne çıkan karakterler listesi
  const [featured, setFeatured] = useState([]);
  // Hero/villain/toplam sayıları
  const [stats, setStats] = useState({ heroes: 0, villains: 0, total: 0 });
  // Yükleme ve hata durumları
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Bileşen ilk render'da veriyi çekiyoruz
  useEffect(() => {
    getAllHeroes()
      .then((all) => {
        // Önce Marvel filtresi uygula
        const marvel = filterMarvelHeroes(all);

        // Kahramanları ve kötüleri ayır
        const heroes = marvel.filter((h) => h.biography?.alignment === "good");
        const villains = marvel.filter((h) => h.biography?.alignment === "bad");

        // İstatistikleri kaydet
        setStats({ heroes: heroes.length, villains: villains.length, total: marvel.length });

        // Öne çıkan bölüm için: power >= 60 olan ve resmi olan karakterler
        const wellKnown = marvel.filter((h) => h.powerstats?.power >= 60 && h.images?.md);
        // Rastgele 6 tane seç - Math.random() ile shuffle yapıyoruz
        const shuffled = wellKnown.sort(() => Math.random() - 0.5);
        setFeatured(shuffled.slice(0, 6));
        setLoading(false);
      })
      .catch((e) => {
        // Hata oluşursa hata mesajını state'e kaydet
        setError(e.message);
        setLoading(false);
      });
  }, []); // boş dependency array: sadece ilk render'da çalışsın

  return (
    <main>
      {/* ===== HERO BANNER BÖLÜMÜ ===== */}
      <section
        className="hero-grid-bg" // index.css'teki grid arka plan deseni
        style={{
          minHeight: "90vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          padding: "80px 24px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Üstteki kırmızı gradient çizgi - dekoratif */}
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, height: "3px",
          background: "linear-gradient(90deg, transparent, #E62429, transparent)"
        }} />
        {/* Alttaki ince çizgi */}
        <div style={{
          position: "absolute", bottom: 0, left: 0, right: 0, height: "1px",
          background: "linear-gradient(90deg, transparent, #E62429 50%, transparent)"
        }} />

        {/* Büyük MARVEL başlığı */}
        {/* clamp() fonksiyonu: min(5rem), tercih(15vw), max(14rem) - responsive font boyutu */}
        <div
          style={{
            fontFamily: "'Bebas Neue', cursive",
            fontSize: "clamp(5rem, 15vw, 14rem)",
            lineHeight: 0.9,
            letterSpacing: "0.05em",
            color: "white",
            marginBottom: "8px",
            animation: "fadeIn 0.8s ease forwards",
          }}
        >
          MARVEL
        </div>

        {/* WIKI alt başlığı - 0.2s gecikmeyle giriyor */}
        <div
          style={{
            fontFamily: "'Bebas Neue', cursive",
            fontSize: "clamp(1.5rem, 5vw, 4rem)",
            letterSpacing: "1em",
            color: "#E62429",
            marginBottom: "32px",
            animation: "fadeIn 0.8s 0.2s ease forwards",
            opacity: 0, // başlangıçta görünmez, animasyon açıyor
          }}
        >
          WIKI
        </div>

        {/* Açıklama metni - 0.4s gecikmeyle giriyor */}
        <p
          style={{
            color: "#9ca3af",
            maxWidth: "520px",
            lineHeight: 1.7,
            marginBottom: "40px",
            fontFamily: "'Barlow', sans-serif",
            fontSize: "1.05rem",
            animation: "fadeIn 0.8s 0.4s ease forwards",
            opacity: 0,
          }}
        >
          Explore the Marvel Universe. Dive deep into the stories, powers, 
          and origins of your favourite heroes and villains.
        </p>

        {/* CTA butonları */}
        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", justifyContent: "center" }}>
          <Link to="/heroes">
            <button className="btn-primary" style={{ fontSize: "1rem", padding: "12px 32px" }}>
              Explore Heroes
            </button>
          </Link>
          <Link to="/villains">
            {/* Outline (çerçeveli) buton - hover'da rengi değiştiriyor */}
            <button
              style={{
                background: "transparent",
                border: "1px solid #2a2a2a",
                color: "#9ca3af",
                fontWeight: 600,
                padding: "12px 32px",
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                transition: "all 0.2s",
                borderRadius: "4px",
                fontSize: "0.875rem",
                cursor: "pointer",
                fontFamily: "'Barlow', sans-serif",
              }}
              onMouseEnter={(e) => { e.target.style.borderColor = "#E62429"; e.target.style.color = "white"; }}
              onMouseLeave={(e) => { e.target.style.borderColor = "#2a2a2a"; e.target.style.color = "#9ca3af"; }}
            >
              View Villains
            </button>
          </Link>
        </div>

        {/* Giriş animasyonu CSS keyframe'i */}
        <style>{`
          @keyframes fadeIn { from { opacity:0; transform: translateY(20px); } to { opacity:1; transform: translateY(0); } }
        `}</style>
      </section>

      {/* ===== İSTATİSTİK BÖLÜMÜ ===== */}
      {/* Sadece yükleme bittikten ve hata yokken göster */}
      {!loading && !error && (
        <section
          style={{
            borderTop: "1px solid #2a2a2a",
            borderBottom: "1px solid #2a2a2a",
            padding: "48px 24px",
            background: "#111111",
          }}
        >
          {/* 3 sütunlu grid layout */}
          <div
            style={{
              maxWidth: "800px",
              margin: "0 auto",
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "32px",
            }}
          >
            {/* API'den gelen gerçek sayıları animasyonla gösteriyoruz */}
            <StatNumber end={stats.heroes} label="Heroes" />
            <StatNumber end={stats.villains} label="Villains" />
            <StatNumber end={stats.total} label="Characters" />
          </div>
        </section>
      )}

      {/* ===== ÖNE ÇIKAN KARAKTERLER BÖLÜMÜ ===== */}
      <section style={{ maxWidth: "1280px", margin: "0 auto", padding: "80px 24px" }}>
        <div style={{ marginBottom: "40px" }}>
          {/* Sol kırmızı çizgi + başlık */}
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
            <div style={{ width: "4px", height: "32px", background: "#E62429", borderRadius: "2px" }} />
            <h2
              style={{
                fontFamily: "'Bebas Neue', cursive",
                fontSize: "2.5rem",
                letterSpacing: "3px",
                color: "white",
              }}
            >
              FEATURED CHARACTERS
            </h2>
          </div>
          <p style={{ color: "#6b7280", paddingLeft: "16px" }}>
            Powerful beings from across the Marvel Universe
          </p>
        </div>

        {/* Koşullu render: yükleniyor, hata veya içerik göster */}
        {loading && <Loading text="Assembling characters..." />}
        {error && <ErrorMessage message={error} />}

        {!loading && !error && (
          // auto-fill + minmax ile responsive grid - ekrana göre sütun sayısı otomatik ayarlanıyor
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
              gap: "20px",
            }}
          >
            {/* Her karakter için HeroCard bileşeni - key olarak benzersiz id kullanıyoruz */}
            {featured.map((hero) => (
              <HeroCard key={hero.id} hero={hero} />
            ))}
          </div>
        )}

        {/* Yükleme bittikten sonra "Tümünü Gör" butonunu göster */}
        {!loading && (
          <div style={{ textAlign: "center", marginTop: "48px" }}>
            <Link to="/heroes">
              <button className="btn-primary" style={{ fontSize: "1rem", padding: "14px 40px" }}>
                View All Characters →
              </button>
            </Link>
          </div>
        )}
      </section>

      {/* ===== KARŞILAŞTIRMA CTA BÖLÜMÜ ===== */}
      <section
        style={{
          background: "linear-gradient(135deg, #1a0000 0%, #0a0a0a 50%, #001a1a 100%)",
          borderTop: "1px solid #2a2a2a",
          borderBottom: "1px solid #2a2a2a",
          padding: "80px 24px",
          textAlign: "center",
        }}
      >
        <h2 style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "2.5rem", letterSpacing: "4px", color: "white", marginBottom: "16px" }}>
          WHO WOULD WIN?
        </h2>
        <p style={{ color: "#9ca3af", marginBottom: "32px", maxWidth: "400px", margin: "0 auto 32px" }}>
          Compare powerstats of any two Marvel characters head-to-head.
        </p>
        <Link to="/compare">
          <button className="btn-primary" style={{ fontSize: "1rem", padding: "14px 40px" }}>
            Compare Characters
          </button>
        </Link>
      </section>
    </main>
  );
}
