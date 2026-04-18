// Loading ve ErrorMessage bileşenleri - API çağrıları sırasında kullanıcıya geri bildirim veriyoruz
// İki farklı bileşeni aynı dosyada tutmak mantıklı çünkü ikisi de benzer amaçla kullanılıyor

// Loading spinner bileşeni
// text prop'u ile farklı mesajlar gösterebiliyoruz (örn: "Loading characters...")
export function Loading({ text = "Loading..." }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "80px 0",
        gap: "20px",
      }}
    >
      {/* Dönen yükleme animasyonu - CSS border trick ile yapıldı */}
      {/* Üst border kırmızı, diğerleri koyu → döndüğünde spinner efekti çıkıyor */}
      <div
        style={{
          width: "60px",
          height: "60px",
          border: "3px solid #2a2a2a",
          borderTop: "3px solid #E62429", // sadece üst kısım kırmızı
          borderRadius: "50%",
          animation: "spin 0.8s linear infinite", // aşağıda keyframe tanımladık
        }}
      />

      {/* Yükleniyor mesajı */}
      <p
        style={{
          fontFamily: "'Share Tech Mono', monospace",
          color: "#6b7280",
          letterSpacing: "3px",
          textTransform: "uppercase",
          fontSize: "0.8rem",
        }}
      >
        {text}
      </p>

      {/* CSS animasyonu inline tanımladık - döndürme keyframe'i */}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// Hata mesajı bileşeni - fetch başarısız olduğunda gösteriliyor
// message prop'u ile hangi hatanın oluştuğunu gösterebiliyoruz
export function ErrorMessage({ message = "Something went wrong." }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "80px 0",
        gap: "12px",
      }}
    >
      {/* Büyük ERROR yazısı - dikkat çekmek için büyük font */}
      <div
        style={{
          fontSize: "3rem",
          color: "#E62429",
          fontFamily: "'Bebas Neue', cursive",
          letterSpacing: "4px",
        }}
      >
        ERROR
      </div>
      {/* Hata detayı - API'den veya catch bloğundan gelen mesaj */}
      <p style={{ color: "#6b7280", fontFamily: "'Share Tech Mono', monospace" }}>{message}</p>
    </div>
  );
}
