import { Link, useLocation } from "react-router-dom";
import { useState } from "react";

export default function Navbar() {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { to: "/",            label: "Home" },
    { to: "/heroes",      label: "Heroes" },
    { to: "/villains",    label: "Villains" },
    { to: "/leaderboard", label: "Leaderboard" },
    { to: "/favorites",   label: "Favorites" },
    { to: "/mission",     label: "Mission" },
    { to: "/compare",     label: "Compare" },
  ];

  return (
    <nav style={{ background: "rgba(10,10,10,0.95)", borderBottom: "1px solid #2a2a2a", backdropFilter: "blur(10px)", position: "sticky", top: 0, zIndex: 100 }}>
      <div style={{ maxWidth: "1400px", margin: "0 auto", padding: "0 24px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: "64px" }}>
          {/* Logo */}
          <Link to="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "10px", flexShrink: 0 }}>
            <div style={{ background: "#E62429", padding: "4px 10px", fontFamily: "'Bebas Neue', cursive", fontSize: "1.4rem", letterSpacing: "2px", color: "white", lineHeight: 1 }}>MARVEL</div>
            <span style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1.1rem", letterSpacing: "4px", color: "#9ca3af" }}>WIKI</span>
          </Link>

          {/* Desktop links */}
          <div style={{ display: "flex", gap: "20px", alignItems: "center" }} className="hidden-mobile">
            {links.map((l) => (
              <Link key={l.to} to={l.to} className={`nav-link ${pathname === l.to ? "active" : ""}`}>{l.label}</Link>
            ))}
          </div>

          {/* Mobile hamburger */}
          <button onClick={() => setMenuOpen(!menuOpen)}
            style={{ display: "none", background: "none", border: "none", color: "white", fontSize: "1.5rem", cursor: "pointer" }}
            className="mobile-menu-btn" aria-label="Menu">
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>

        {menuOpen && (
          <div style={{ padding: "16px 0", display: "flex", flexDirection: "column", gap: "16px", borderTop: "1px solid #2a2a2a" }}>
            {links.map((l) => (
              <Link key={l.to} to={l.to} className={`nav-link ${pathname === l.to ? "active" : ""}`} onClick={() => setMenuOpen(false)}>{l.label}</Link>
            ))}
          </div>
        )}
      </div>
      <style>{`
        @media (max-width: 900px) {
          .hidden-mobile { display: none !important; }
          .mobile-menu-btn { display: block !important; }
        }
      `}</style>
    </nav>
  );
}
