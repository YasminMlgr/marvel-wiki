// Favoriler sayfası - kullanıcının kaydettiği karakterler ve kurduğu ekipler
import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { getAllHeroes, filterMarvelHeroes } from "../services/api";
import { getFavorites, removeFavorite, getTeams, deleteTeam, removeFromTeam, renameTeam, createTeam, addToTeam } from "../services/favorites";
import HeroCard from "../components/HeroCard";
import { Loading, ErrorMessage } from "../components/LoadingError";

export default function Favorites() {
  const [allHeroes, setAllHeroes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState("favorites"); // "favorites" | "teams"
  const [favorites, setFavorites] = useState(getFavorites());
  const [teams, setTeams] = useState(getTeams());
  const [editingTeam, setEditingTeam] = useState(null);
  const [editName, setEditName] = useState("");
  const [newTeamName, setNewTeamName] = useState("");
  const [addingMember, setAddingMember] = useState(null); // teamId

  useEffect(() => {
    getAllHeroes()
      .then((all) => { setAllHeroes(filterMarvelHeroes(all)); setLoading(false); })
      .catch((e) => { setError(e.message); setLoading(false); });
  }, []);

  const refresh = useCallback(() => {
    setFavorites(getFavorites());
    setTeams(getTeams());
  }, []);

  const favHeroes = allHeroes.filter((h) => favorites.includes(h.id));

  const tabStyle = (active) => ({
    fontFamily: "'Bebas Neue', cursive",
    fontSize: "1.2rem",
    letterSpacing: "4px",
    padding: "10px 28px",
    background: active ? "#E62429" : "transparent",
    border: `1px solid ${active ? "#E62429" : "#2a2a2a"}`,
    color: "white",
    cursor: "pointer",
    borderRadius: "4px",
    transition: "all 0.2s",
  });

  if (loading) return <main style={{ padding: "80px 24px" }}><Loading text="Loading saved data..." /></main>;
  if (error) return <main style={{ padding: "80px 24px" }}><ErrorMessage message={error} /></main>;

  return (
    <main style={{ maxWidth: "1280px", margin: "0 auto", padding: "48px 24px" }}>
      {/* Başlık */}
      <div style={{ marginBottom: "40px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
          <div style={{ width: "4px", height: "40px", background: "#E62429", borderRadius: "2px" }} />
          <h1 style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "3rem", letterSpacing: "4px", color: "white" }}>YOUR COLLECTION</h1>
        </div>
        <p style={{ color: "#6b7280", paddingLeft: "16px", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.85rem" }}>
          {favHeroes.length} saved characters · {teams.length} teams
        </p>
      </div>

      {/* Tab geçişi */}
      <div style={{ display: "flex", gap: "12px", marginBottom: "36px" }}>
        <button style={tabStyle(tab === "favorites")} onClick={() => setTab("favorites")}>
          ♥ FAVORITES ({favHeroes.length})
        </button>
        <button style={tabStyle(tab === "teams")} onClick={() => setTab("teams")}>
          ⚡ TEAMS ({teams.length})
        </button>
      </div>

      {/* FAVORİLER */}
      {tab === "favorites" && (
        <>
          {favHeroes.length === 0 ? (
            <EmptyState icon="♡" title="No Favorites Yet" sub="Open any character page and hit the heart button to save them here." link="/heroes" linkLabel="Browse Heroes" />
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "20px" }}>
              {favHeroes.map((hero) => (
                <HeroCard key={hero.id} hero={hero} onFavToggle={refresh} />
              ))}
            </div>
          )}
        </>
      )}

      {/* EKİPLER */}
      {tab === "teams" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          {/* Yeni ekip oluştur */}
          <div style={{ background: "#111", border: "1px dashed #3a3a3a", borderRadius: "8px", padding: "20px", display: "flex", gap: "12px", alignItems: "center" }}>
            <input
              type="text"
              value={newTeamName}
              onChange={(e) => setNewTeamName(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && newTeamName.trim()) { createTeam(newTeamName.trim()); setNewTeamName(""); refresh(); }}}
              placeholder="New team name..."
              style={{ flex: 1, background: "#1a1a1a", border: "1px solid #2a2a2a", color: "white", padding: "10px 14px", borderRadius: "6px", fontFamily: "'Barlow', sans-serif", outline: "none" }}
            />
            <button className="btn-primary"
              onClick={() => { if (newTeamName.trim()) { createTeam(newTeamName.trim()); setNewTeamName(""); refresh(); }}}>
              + Create Team
            </button>
          </div>

          {teams.length === 0 ? (
            <EmptyState icon="⚡" title="No Teams Yet" sub="Create a team and add your favorite characters to it." />
          ) : (
            teams.map((team) => {
              const members = allHeroes.filter((h) => team.memberIds.includes(h.id));
              const isEditing = editingTeam === team.id;
              const isAddingToThis = addingMember === team.id;
              const nonMembers = favHeroes.filter((h) => !team.memberIds.includes(h.id));

              return (
                <div key={team.id} style={{ background: "#111", border: "1px solid #2a2a2a", borderRadius: "10px", overflow: "hidden" }}>
                  {/* Ekip başlığı */}
                  <div style={{ padding: "18px 24px", background: "#1a1a1a", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #2a2a2a" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      {isEditing ? (
                        <input
                          autoFocus
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") { renameTeam(team.id, editName); setEditingTeam(null); refresh(); }
                            if (e.key === "Escape") setEditingTeam(null);
                          }}
                          style={{ background: "#0a0a0a", border: "1px solid #E62429", color: "white", padding: "6px 12px", borderRadius: "4px", fontFamily: "'Bebas Neue', cursive", fontSize: "1.3rem", letterSpacing: "3px", outline: "none" }}
                        />
                      ) : (
                        <h3 style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1.5rem", letterSpacing: "4px", color: "white" }}>{team.name}</h3>
                      )}
                      <span style={{ color: "#6b7280", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.75rem" }}>{members.length} members</span>
                    </div>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button onClick={() => { setEditingTeam(team.id); setEditName(team.name); }} style={ghostBtn}>✏</button>
                      <button onClick={() => setAddingMember(isAddingToThis ? null : team.id)} style={{ ...ghostBtn, color: isAddingToThis ? "#E62429" : "#9ca3af", borderColor: isAddingToThis ? "#E62429" : "#3a3a3a" }}>+ Member</button>
                      <button onClick={() => { deleteTeam(team.id); refresh(); }} style={{ ...ghostBtn, color: "#f87171", borderColor: "#3a1010" }}>✕ Delete</button>
                    </div>
                  </div>

                  {/* Üye ekle dropdown */}
                  {isAddingToThis && (
                    <div style={{ padding: "16px 24px", background: "#0d0d0d", borderBottom: "1px solid #2a2a2a" }}>
                      <p style={{ color: "#6b7280", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", letterSpacing: "2px", marginBottom: "12px" }}>ADD FROM FAVORITES</p>
                      {nonMembers.length === 0 ? (
                        <p style={{ color: "#4b5563", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.8rem" }}>All favorites are already in this team.</p>
                      ) : (
                        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                          {nonMembers.map((h) => (
                            <button key={h.id}
                              onClick={() => { addToTeam(team.id, h.id); refresh(); }}
                              style={{ background: "#1a1a1a", border: "1px solid #2a2a2a", color: "white", padding: "6px 12px", borderRadius: "20px", cursor: "pointer", fontFamily: "'Barlow', sans-serif", fontSize: "0.85rem", display: "flex", alignItems: "center", gap: "8px", transition: "border-color 0.2s" }}
                              onMouseEnter={(e) => e.currentTarget.style.borderColor = "#E62429"}
                              onMouseLeave={(e) => e.currentTarget.style.borderColor = "#2a2a2a"}>
                              <img src={h.images?.sm} alt="" style={{ width: "20px", height: "20px", borderRadius: "50%", objectFit: "cover", objectPosition: "top" }} />
                              {h.name}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Üyeler */}
                  <div style={{ padding: "20px 24px" }}>
                    {members.length === 0 ? (
                      <p style={{ color: "#4b5563", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.8rem" }}>No members yet. Add characters from your favorites.</p>
                    ) : (
                      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                        {members.map((h) => (
                          <div key={h.id} style={{ position: "relative", display: "inline-block" }}>
                            <Link to={`/hero/${h.id}`}>
                              <div style={{ width: "72px", textAlign: "center" }}>
                                <img src={h.images?.sm} alt={h.name} style={{ width: "64px", height: "72px", objectFit: "cover", objectPosition: "top", borderRadius: "8px", border: "2px solid #2a2a2a", display: "block", margin: "0 auto 4px" }} />
                                <p style={{ color: "#d1d5db", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.6rem", textAlign: "center", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{h.name}</p>
                              </div>
                            </Link>
                            <button
                              onClick={() => { removeFromTeam(team.id, h.id); refresh(); }}
                              style={{ position: "absolute", top: "-6px", right: "-6px", width: "18px", height: "18px", background: "#E62429", border: "none", borderRadius: "50%", color: "white", fontSize: "10px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", lineHeight: 1 }}>
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Ekip görev skoru */}
                  {members.length >= 2 && (
                    <div style={{ padding: "12px 24px", background: "#0d0d0d", borderTop: "1px solid #2a2a2a", display: "flex", gap: "16px", alignItems: "center" }}>
                      <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", color: "#4b5563", letterSpacing: "2px" }}>TEAM AVG POWER:</span>
                      <span style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "1.2rem", color: "#F5A623" }}>
                        {Math.round(members.reduce((a, h) => a + (Object.values(h.powerstats || {}).filter(Boolean).reduce((x, y) => x + y, 0) / (Object.values(h.powerstats || {}).filter(Boolean).length || 1)), 0) / members.length)}
                      </span>
                      <Link to="/mission" style={{ marginLeft: "auto", textDecoration: "none" }}>
                        <button style={{ background: "transparent", border: "1px solid #2a2a2a", color: "#9ca3af", padding: "6px 14px", borderRadius: "4px", cursor: "pointer", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", letterSpacing: "2px", textTransform: "uppercase" }}>
                          🎯 Plan Mission
                        </button>
                      </Link>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </main>
  );
}

function EmptyState({ icon, title, sub, link, linkLabel }) {
  return (
    <div style={{ textAlign: "center", padding: "80px 0", color: "#4b5563" }}>
      <div style={{ fontSize: "4rem", marginBottom: "16px" }}>{icon}</div>
      <div style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "2rem", letterSpacing: "4px", color: "#3a3a3a", marginBottom: "8px" }}>{title}</div>
      <p style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.8rem", marginBottom: "24px" }}>{sub}</p>
      {link && <Link to={link}><button className="btn-primary">{linkLabel}</button></Link>}
    </div>
  );
}

const ghostBtn = {
  background: "none", border: "1px solid #3a3a3a", color: "#9ca3af", padding: "6px 12px", borderRadius: "4px", cursor: "pointer", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.75rem", letterSpacing: "1px", transition: "all 0.2s",
};
