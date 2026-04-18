// Favoriler servisi - localStorage kullanarak tarayıcıda veri saklıyoruz
// Kullanıcı sayfayı yenilese bile favoriler korunuyor

const FAVORITES_KEY = "marvel_wiki_favorites";
const TEAMS_KEY = "marvel_wiki_teams";

// ---- FAVORİLER ----

export function getFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addFavorite(heroId) {
  const favs = getFavorites();
  if (!favs.includes(heroId)) {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify([...favs, heroId]));
  }
}

export function removeFavorite(heroId) {
  const favs = getFavorites().filter((id) => id !== heroId);
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favs));
}

export function isFavorite(heroId) {
  return getFavorites().includes(heroId);
}

export function toggleFavorite(heroId) {
  if (isFavorite(heroId)) {
    removeFavorite(heroId);
    return false;
  } else {
    addFavorite(heroId);
    return true;
  }
}

// ---- EKİPLER ----

export function getTeams() {
  try {
    const raw = localStorage.getItem(TEAMS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveTeams(teams) {
  localStorage.setItem(TEAMS_KEY, JSON.stringify(teams));
}

export function createTeam(name) {
  const teams = getTeams();
  const newTeam = {
    id: Date.now(),
    name,
    memberIds: [],
    createdAt: new Date().toISOString(),
  };
  saveTeams([...teams, newTeam]);
  return newTeam;
}

export function deleteTeam(teamId) {
  saveTeams(getTeams().filter((t) => t.id !== teamId));
}

export function addToTeam(teamId, heroId) {
  const teams = getTeams().map((t) => {
    if (t.id !== teamId) return t;
    if (t.memberIds.includes(heroId)) return t;
    return { ...t, memberIds: [...t.memberIds, heroId] };
  });
  saveTeams(teams);
}

export function removeFromTeam(teamId, heroId) {
  const teams = getTeams().map((t) => {
    if (t.id !== teamId) return t;
    return { ...t, memberIds: t.memberIds.filter((id) => id !== heroId) };
  });
  saveTeams(teams);
}

export function renameTeam(teamId, newName) {
  const teams = getTeams().map((t) =>
    t.id === teamId ? { ...t, name: newName } : t
  );
  saveTeams(teams);
}
