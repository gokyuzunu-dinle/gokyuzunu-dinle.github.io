// Gökyüzünü Dinle – gezegen verileri
// T: Güneş etrafındaki yörünge süresi (Dünya yılı)
// a: Güneş'e ortalama uzaklık, yarı büyük eksen (astronomik birim, AU; yaklaşık değer)
// Yörünge süreleri: NASA Gezegen Bilgi Tablosu (Dünya'ya oranla değerler)
// https://nssdc.gsfc.nasa.gov/planetary/factsheet/planet_table_ratio.html
// kayit: sounds/notalar klasöründeki piyano kaydının adı
// Kepler'in 3. yasasına göre her gezegen için T² ÷ a³ ≈ 1 olmalıdır.
window.GEZEGEN_VERISI = [
  { ad: "Merkür",  T: 0.241, a: 0.387,  renk: "#b9b2a6", kayit: "merkur" },
  { ad: "Venüs",   T: 0.615, a: 0.723,  renk: "#e8c67a", kayit: "venus" },
  { ad: "Dünya",   T: 1.0,   a: 1.0,    renk: "#5aa9e6", kayit: "dunya" },
  { ad: "Mars",    T: 1.88,  a: 1.524,  renk: "#e06a4a", kayit: "mars" },
  { ad: "Jüpiter", T: 11.9,  a: 5.203,  renk: "#d8a878", kayit: "jupiter" },
  { ad: "Satürn",  T: 29.4,  a: 9.537,  renk: "#e3d18a", kayit: "saturn" },
  { ad: "Uranüs",  T: 83.7,  a: 19.19,  renk: "#8fd3d8", kayit: "uranus" },
  { ad: "Neptün",  T: 163.7, a: 30.07,  renk: "#6f8cff", kayit: "neptun" }
];
