// Favori butonu - herhangi bir sayfada karakteri favorilere eklemek/çıkarmak için
import { useState, useEffect } from "react";
import { isFavorite, toggleFavorite } from "../services/favorites";

export default function FavoriteButton({ heroId, size = "md", onToggle }) {
  const [fav, setFav] = useState(false);
  const [burst, setBurst] = useState(false);

  useEffect(() => {
    setFav(isFavorite(heroId));
  }, [heroId]);

  function handleClick(e) {
    e.preventDefault(); // Link içinde kullanılıyorsa sayfaya gitmesin
    e.stopPropagation();
    const nowFav = toggleFavorite(heroId);
    setFav(nowFav);
    if (nowFav) {
      setBurst(true);
      setTimeout(() => setBurst(false), 600);
    }
    if (onToggle) onToggle(heroId, nowFav);
  }

  const sizes = {
    sm: { fontSize: "1rem", padding: "4px 8px" },
    md: { fontSize: "1.2rem", padding: "6px 12px" },
    lg: { fontSize: "1.6rem", padding: "10px 18px" },
  };

  return (
    <button
      onClick={handleClick}
      title={fav ? "Remove from favorites" : "Add to favorites"}
      style={{
        background: fav ? "rgba(230,36,41,0.15)" : "rgba(255,255,255,0.05)",
        border: `1px solid ${fav ? "#E62429" : "#3a3a3a"}`,
        borderRadius: "6px",
        cursor: "pointer",
        transition: "all 0.2s",
        transform: burst ? "scale(1.35)" : "scale(1)",
        ...sizes[size],
        color: fav ? "#E62429" : "#6b7280",
        display: "flex",
        alignItems: "center",
        gap: "6px",
        fontFamily: "'Share Tech Mono', monospace",
        fontSize: sizes[size].fontSize,
      }}
    >
      <span style={{ fontSize: sizes[size].fontSize }}>
        {fav ? "♥" : "♡"}
      </span>
      {size === "lg" && (
        <span style={{ fontSize: "0.75rem", letterSpacing: "2px", textTransform: "uppercase" }}>
          {fav ? "Saved" : "Save"}
        </span>
      )}
    </button>
  );
}
