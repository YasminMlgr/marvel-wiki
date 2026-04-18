// API servis dosyası - tüm veri çekme ve filtreleme işlemleri burada
// Kullandığımız API: https://akabab.github.io/superhero-api/api/ (ücretsiz, auth yok)

const BASE_URL = "https://akabab.github.io/superhero-api/api";

// Tüm karakterleri tek seferde çek (731 karakter)
export async function getAllHeroes() {
  const response = await fetch(`${BASE_URL}/all.json`);
  if (!response.ok) throw new Error("Failed to fetch heroes");
  return response.json();
}

// Tek bir karakteri ID ile çek
export async function getHeroById(id) {
  const response = await fetch(`${BASE_URL}/id/${id}.json`);
  if (!response.ok) throw new Error(`Failed to fetch hero #${id}`);
  return response.json();
}

// Sadece Marvel Comics yayınevine ait karakterleri filtrele
export function filterMarvelHeroes(heroes) {
  return heroes.filter((h) => h.biography?.publisher === "Marvel Comics");
}

// İsme göre arama (büyük/küçük harf duyarsız)
export function searchHeroes(heroes, query) {
  const q = query.toLowerCase().trim();
  if (!q) return heroes;
  return heroes.filter((h) => h.name.toLowerCase().includes(q));
}

// Alignment'a göre filtrele: "good" | "bad" | "neutral" | "all"
export function filterByAlignment(heroes, alignment) {
  if (!alignment || alignment === "all") return heroes;
  return heroes.filter((h) => h.biography?.alignment === alignment);
}

// Seçilen istatistiğe göre büyükten küçüğe sırala
export function sortByPowerstat(heroes, stat) {
  if (!stat) return heroes;
  return [...heroes].sort((a, b) => (b.powerstats?.[stat] || 0) - (a.powerstats?.[stat] || 0));
}

// Favori ID'lerini listenin başına al, geri kalanlar arkadan gelsin
export function sortWithFavoritesFirst(heroes, favoriteIds) {
  if (!favoriteIds.length) return heroes;
  const favSet = new Set(favoriteIds);
  const favs = heroes.filter((h) => favSet.has(h.id));
  const rest = heroes.filter((h) => !favSet.has(h.id));
  return [...favs, ...rest];
}
