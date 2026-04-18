// HeroCard - karakter kartı, favori butonu ile birlikte
import { Link } from "react-router-dom";
import FavoriteButton from "./FavoriteButton";
import { isFavorite } from "../services/favorites";
import { useState } from "react";

function statColor(val) {
  if (val >= 80) return "#4ade80";
  if (val >= 50) return "#F5A623";
  return "#E62429";
}

export default function HeroCard({ hero, onFavToggle }) {
  const [favored, setFavored] = useState(isFavorite(hero.id));

  const alignment = hero.biography?.alignment;
  const power = hero.powerstats?.power || 0;
  const intelligence = hero.powerstats?.intelligence || 0;

  return (
    <div style={{ position: "relative" }}>
      {/* Favori butonu - kartın sağ üstünde, linkin dışında */}
      <div style={{ position: "absolute", top: "8px", left: "8px", zIndex: 10 }}>
        <FavoriteButton
          heroId={hero.id}
          size="sm"
          onToggle={(id, isFav) => {
            setFavored(isFav);
            if (onFavToggle) onFavToggle(id, isFav);
          }}
        />
      </div>

      <Link to={`/hero/${hero.id}`} style={{ textDecoration: "none", display: "block" }}>
        <div
          className="card-hover"
          style={{
            background: favored ? "#160505" : "#111111",
            border: `1px solid ${favored ? "#5a1a1a" : "#2a2a2a"}`,
            borderRadius: "8px",
            overflow: "hidden",
            cursor: "pointer",
            position: "relative",
            transition: "background 0.3s, border-color 0.3s",
          }}
        >
          <div style={{ position: "relative", paddingTop: "120%", background: "#1a1a1a" }}>
            <img
              src={hero.images?.sm || hero.images?.md}
              alt={hero.name}
              loading="lazy"
              style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }}
              onError={(e) => { e.target.style.display = "none"; }}
            />
            <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "50%", background: "linear-gradient(transparent, #111111)" }} />
            <div style={{ position: "absolute", top: "10px", right: "10px" }}>
              <span className={`tag ${alignment === "good" ? "tag-good" : alignment === "bad" ? "tag-bad" : "tag-neutral"}`}>
                {alignment || "?"}
              </span>
            </div>
          </div>

          <div style={{ padding: "14px" }}>
            <h3 style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1.2rem", letterSpacing: "1px", color: "white", marginBottom: "4px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {hero.name}
            </h3>
            <p style={{ color: "#6b7280", fontSize: "0.75rem", fontFamily: "'Share Tech Mono', monospace", marginBottom: "10px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {hero.biography?.fullName || "Unknown Identity"}
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: "0.7rem", color: "#6b7280", fontFamily: "'Share Tech Mono', monospace" }}>POWER</span>
                <span style={{ fontSize: "0.7rem", color: statColor(power), fontFamily: "'Share Tech Mono', monospace" }}>{power}</span>
              </div>
              <div className="stat-bar"><div className="stat-bar-fill" style={{ width: `${power}%` }} /></div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: "3px" }}>
                <span style={{ fontSize: "0.7rem", color: "#6b7280", fontFamily: "'Share Tech Mono', monospace" }}>INTEL</span>
                <span style={{ fontSize: "0.7rem", color: statColor(intelligence), fontFamily: "'Share Tech Mono', monospace" }}>{intelligence}</span>
              </div>
              <div className="stat-bar"><div className="stat-bar-fill" style={{ width: `${intelligence}%`, background: "linear-gradient(90deg, #1D6FA4, #60a5fa)" }} /></div>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
