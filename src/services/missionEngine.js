// Görev motoru - karakterin istatistiklerine göre görev uygunluğu hesaplama

// Karakter için bölge uygunluğu hesapla
// API'deki work.base ve biography verilerine göre
export function getRegionAffinity(hero) {
  const base = (hero.work?.base || "").toLowerCase();
  const name = (hero.name || "").toLowerCase();
  const affil = (hero.connections?.groupAffiliation || "").toLowerCase();

  const regions = [];

  if (base.includes("new york") || base.includes("manhattan") || base.includes("brooklyn") ||
      name.includes("spider") || affil.includes("avengers")) {
    regions.push("New York");
  }
  if (base.includes("wakanda") || name.includes("panther") || base.includes("africa")) {
    regions.push("Wakanda");
  }
  if (base.includes("asgard") || name.includes("thor") || name.includes("loki")) {
    regions.push("Asgard");
  }
  if (base.includes("gotham") || base.includes("metropolis")) {
    regions.push("Gotham / Metropolis");
  }
  if (base.includes("space") || base.includes("galaxy") || affil.includes("guardians") ||
      name.includes("nova") || name.includes("silver surfer")) {
    regions.push("Deep Space");
  }
  if (base.includes("shield") || affil.includes("s.h.i.e.l.d")) {
    regions.push("Global / S.H.I.E.L.D.");
  }
  if (base.includes("xavier") || base.includes("x-men") || affil.includes("x-men")) {
    regions.push("Xavier Institute");
  }
  if (regions.length === 0) regions.push("Unknown Region");
  return regions;
}

// Karakterin hangi tehdit tipine karşı etkili olduğunu hesapla
export function getThreatCounters(hero) {
  const stats = hero.powerstats || {};
  const counters = [];

  if ((stats.intelligence || 0) >= 75) counters.push("Alien Technology");
  if ((stats.strength || 0) >= 80) counters.push("Physical Threats");
  if ((stats.speed || 0) >= 75) counters.push("Fast Enemies");
  if ((stats.durability || 0) >= 80) counters.push("Heavy Assault");
  if ((stats.power || 0) >= 85) counters.push("Cosmic Threats");
  if ((stats.combat || 0) >= 80) counters.push("Skilled Fighters");
  if ((stats.intelligence || 0) >= 90) counters.push("Mastermind Villains");
  if (counters.length === 0) counters.push("General Threats");
  return counters;
}

// Görev motoru - misyon parametrelerine göre skor hesapla
// missionType: "stealth" | "combat" | "rescue" | "space" | "cyber"
// riskLevel: "low" | "medium" | "high" | "omega"
// enemyType: "robot" | "alien" | "mutant" | "mystic" | "army"

const MISSION_WEIGHTS = {
  stealth:  { intelligence: 0.4, speed: 0.3, combat: 0.2, power: 0.1 },
  combat:   { strength: 0.35, combat: 0.35, durability: 0.2, power: 0.1 },
  rescue:   { speed: 0.3, power: 0.3, durability: 0.25, combat: 0.15 },
  space:    { power: 0.4, durability: 0.3, intelligence: 0.2, speed: 0.1 },
  cyber:    { intelligence: 0.5, power: 0.3, speed: 0.1, combat: 0.1 },
};

const ENEMY_MODIFIERS = {
  robot:   { intelligence: 1.3, power: 1.2 },
  alien:   { power: 1.3, durability: 1.2 },
  mutant:  { combat: 1.3, intelligence: 1.1 },
  mystic:  { power: 1.4, intelligence: 1.2 },
  army:    { durability: 1.3, strength: 1.2 },
};

const RISK_THRESHOLDS = {
  low:    50,
  medium: 65,
  high:   78,
  omega:  90,
};

export function calcMissionScore(hero, missionType, enemyType) {
  const stats = hero.powerstats || {};
  const weights = MISSION_WEIGHTS[missionType] || MISSION_WEIGHTS.combat;
  const mods = ENEMY_MODIFIERS[enemyType] || {};

  let score = 0;
  for (const [stat, weight] of Object.entries(weights)) {
    const base = stats[stat] || 0;
    const mod = mods[stat] || 1;
    score += base * weight * mod;
  }
  return Math.round(Math.min(score, 100));
}

export function getMissionVerdict(score, riskLevel) {
  const threshold = RISK_THRESHOLDS[riskLevel] || 65;
  const successChance = Math.round(Math.min((score / threshold) * 75 + 10, 97));

  let verdict, color;
  if (score >= threshold + 10) { verdict = "Highly Recommended"; color = "#4ade80"; }
  else if (score >= threshold) { verdict = "Recommended"; color = "#a3e635"; }
  else if (score >= threshold - 15) { verdict = "Borderline"; color = "#F5A623"; }
  else { verdict = "Not Recommended"; color = "#f87171"; }

  return { verdict, color, successChance };
}

export function getTeamScore(heroes, missionType, enemyType) {
  if (!heroes.length) return 0;
  // Ekip skoru: ortalama + sinerji bonusu (çeşitlilik)
  const scores = heroes.map((h) => calcMissionScore(h, missionType, enemyType));
  const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
  // Farklı stat profillerinden oluşan ekip bonus alır
  const uniqueStrengths = new Set(
    heroes.flatMap((h) => {
      const s = h.powerstats || {};
      return Object.entries(s)
        .filter(([, v]) => v >= 70)
        .map(([k]) => k);
    })
  ).size;
  const synergyBonus = Math.min(uniqueStrengths * 2, 15);
  return Math.round(Math.min(avg + synergyBonus, 100));
}
