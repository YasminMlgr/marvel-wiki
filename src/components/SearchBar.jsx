// SearchBar bileşeni - yeniden kullanılabilir arama kutusu
// Heroes ve Villains sayfalarında kullanıyoruz

// value ve onChange prop'ları ile "controlled component" yaptık
// Yani input'un değeri her zaman üst bileşenin state'inden geliyor
export default function SearchBar({ value, onChange, placeholder = "Search characters..." }) {
  return (
    <div style={{ position: "relative" }}>
      {/* Arama ikonu - absolute konumlandırmayla input'un içine yerleştirdik */}
      <span
        style={{
          position: "absolute",
          left: "14px",
          top: "50%",
          transform: "translateY(-50%)", // tam ortalamak için
          color: "#4b5563",
          fontSize: "1rem",
          pointerEvents: "none", // ikona tıklama olayını engelle, input'a geçsin
        }}
      >
        ⌕
      </span>

      {/* Asıl input alanı */}
      <input
        type="text"
        className="input-field" // index.css'te tanımlı genel stil
        value={value}           // controlled: değer dışarıdan geliyor
        onChange={(e) => onChange(e.target.value)} // her tuş basımında üst bileşeni güncelle
        placeholder={placeholder}
        style={{ paddingLeft: "40px" }} // sol tarafta ikon için boşluk bırak
      />
    </div>
  );
}
