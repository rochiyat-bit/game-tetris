# 🎮 Tetris Game

Game Tetris klasik dengan 10 level dan fitur lengkap! Dibuat menggunakan HTML5 Canvas API, CSS3 animations, dan vanilla JavaScript.

## ✨ Fitur Utama

### 🎯 Gameplay
- **7 Tetromino Berbeda**: I, O, T, S, Z, J, dan L pieces dengan warna unik
- **10 Level Progresif**: Tingkat kesulitan meningkat setiap 10 baris yang dihapus
- **Sistem Skor**: Skor meningkat berdasarkan baris yang dihapus dan level
- **Next Piece Preview**: Lihat piece berikutnya untuk strategi lebih baik
- **Progress Bar**: Visualisasi progress menuju level berikutnya

### 🎨 Visual & Animasi
- **Canvas API**: Rendering smooth dengan Canvas 2D
- **CSS Animations**: Transisi dan animasi yang halus
- **Responsive Design**: Otomatis menyesuaikan ukuran layar
- **3D Block Effect**: Efek visual gradient pada setiap block

### 📱 Mobile Friendly
- **Touch Controls**: Tombol kontrol khusus untuk perangkat mobile
- **Responsive Layout**: Optimal di semua ukuran layar (desktop, tablet, mobile)
- **Touch Events**: Mendukung sentuhan dan gesture

### 💾 Data Persistence
- **localStorage**: Menyimpan high score secara otomatis
- **Auto-save**: High score tersimpan bahkan setelah browser ditutup

## 🎮 Cara Bermain

### Kontrol Keyboard (Desktop)
- **←/→**: Gerakkan piece ke kiri/kanan
- **↓**: Percepat jatuh
- **↑**: Rotasi piece
- **Space**: Hard drop (langsung jatuh ke bawah)
- **P**: Pause/Resume game

### Kontrol Touch (Mobile)
- **← →**: Tombol gerak kiri/kanan
- **↓**: Tombol turun
- **↻**: Tombol rotasi
- **DROP**: Hard drop
- **PAUSE**: Pause game

## 🎯 Sistem Scoring

- **Single Line**: 40 × Level
- **Double Lines**: 100 × Level
- **Triple Lines**: 300 × Level
- **Tetris (4 Lines)**: 1200 × Level
- **Hard Drop Bonus**: +2 points per baris

## 📊 Sistem Level

- **Level 1-10**: Total 10 level
- **Progres**: Naik level setiap 10 baris terhapus
- **Kecepatan**: Semakin tinggi level, semakin cepat piece jatuh
- **Drop Interval**:
  - Level 1: 1000ms
  - Level 2: 900ms
  - Level 3: 800ms
  - ...
  - Level 10: 100ms (super cepat!)

## 🛠️ Teknologi

- **HTML5**: Struktur game
- **CSS3**: Styling, animations, dan responsive design
- **JavaScript (ES6+)**: Game logic dan Canvas API
- **Canvas 2D API**: Rendering graphics
- **localStorage API**: Menyimpan high score

## 📱 Responsive Breakpoints

- **Desktop** (>768px): Layout penuh dengan panel kiri-kanan
- **Tablet** (481px-768px): Layout vertikal, canvas 250x500px
- **Mobile** (≤480px): Layout compact, canvas 200x400px, touch controls

## 🚀 Cara Menjalankan

1. Clone atau download repository ini
2. Buka file `index.html` di browser modern
3. Klik tombol "Mulai Game" untuk bermain
4. Nikmati permainan!

## 🎨 Customization

Anda dapat mengkustomisasi game dengan mengubah:

### Colors (tetris.js)
```javascript
const COLORS = [
    null,
    '#FF0D72', // I - Pink
    '#0DC2FF', // O - Cyan
    // ... dst
];
```

### Game Speed (tetris.js)
```javascript
const LINES_PER_LEVEL = 10; // Baris per level
const MAX_LEVEL = 10; // Level maksimum
```

### Canvas Size (style.css)
```css
#tetris {
    width: 300px;
    height: 600px;
}
```

## 📝 License

MIT License - Lihat file LICENSE untuk detail lengkap

## 👨‍💻 Developer

Dibuat dengan ❤️ menggunakan Canvas API dan JavaScript

---

**Selamat Bermain! 🎮**
