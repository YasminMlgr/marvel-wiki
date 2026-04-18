// Footer bileşeni - sayfanın en altında görünen basit alt bilgi alanı
// API attribution (kaynak gösterme) burada yapılıyor

export default function Footer() {
  return (
    <footer
      style={{
        borderTop: "1px solid #2a2a2a",
        padding: "32px 24px",
        marginTop: "80px",
        textAlign: "center",
      }}
    >
      {/* Site adı */}
      <div
        style={{
          fontFamily: "'Bebas Neue', cursive",
          fontSize: "1.2rem",
          letterSpacing: "4px",
          color: "#4b5563",
          marginBottom: "8px",
        }}
      >
        MARVEL WIKI
      </div>

      {/* Veri kaynağı ve proje bilgisi */}
      <p style={{ color: "#4b5563", fontSize: "0.8rem", fontFamily: "'Share Tech Mono', monospace" }}>
        Data sourced from{" "}
        {/* target="_blank" ile linki yeni sekmede açıyoruz */}
        {/* rel="noreferrer" güvenlik için eklendi */}
        <a
          href="https://akabab.github.io/superhero-api"
          target="_blank"
          rel="noreferrer"
          style={{ color: "#E62429", textDecoration: "none" }}
        >
          Superhero API
        </a>{" "}
        · Built with React + Tailwind · SE 3355 Midterm Project
      </p>
    </footer>
  );
}
