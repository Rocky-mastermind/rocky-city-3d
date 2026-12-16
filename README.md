# 🏙️ ROCKY CITY 3D — by ALVEE EVAN

Anime neon city 3D driving game + free API. Shudhu **GitHub + Vercel** diye full free te cholbe. Kono paid server, database ba API key lagbe na.

## Game e ja ja ache

- 🌇 Sunset anime neon city — boro boro building, neon sign (ROCKY, ALVEE EVAN, EVAN…), sakura gach, jhore pora sakura papri
- 🧑‍🎤 Anime hero **ROCKY** start point e dariye haat nare
- 🏎️ Neon sports car — underglow, spoiler, headlight, `ROCKY` number plate
- 🪙 Coin collect, 🎯 mission checkpoint, 🏆 score, ⭐ wanted level
- 🚔 Police chase — beshi slow hole **BUSTED**, car nosto hole **WRECKED**
- 🚗 Traffic car, crash, car health, nitro
- 🗺️ Minimap, 🎥 3 ta camera, 🔊 sound, ⏸️ pause
- 📱 Mobile touch button + computer e keyboard

## Controls

| Key | Kaj |
|---|---|
| W A S D / Arrow | Drive |
| SHIFT | Nitro |
| SPACE | Brake |
| C | Camera change |
| P | Pause |

## Free API

Deploy korar por tomar Vercel link er pore egula kaj korbe:

- `https://tomar-project.vercel.app/api/rocky` — game info
- `https://tomar-project.vercel.app/api/missions` — mission list
- `https://tomar-project.vercel.app/api/leaderboard` — leaderboard (demo data)

## Deploy korar step (GitHub + Vercel, full free)

### 1. GitHub e upload
1. [github.com](https://github.com) e login kore **New repository** banao. Name dao: `rocky-city-3d`
2. Repository khule **uploading an existing file** link e click koro
3. Zip ta extract kore **vitore thaka sob file/folder** drag kore upload koro
   - ⚠️ Kheyal rakho: `index.html` jeno repositoryr ekdom upore (root e) thake, kono folder er vitore na
   - `api` folder ar `assets` folder shoho upload korte hobe
4. **Commit changes** dao

### 2. Vercel e deploy
1. [vercel.com](https://vercel.com) e GitHub account diye login koro
2. **Add New → Project** → `rocky-city-3d` repository **Import** koro
3. Kichu change na kore shudhu **Deploy** button e click koro
   - Framework Preset: **Other** (auto thakbe)
   - Kono Environment Variable lagbe na
4. 1 minute pore tomar link pabe, jemon: `rocky-city-3d.vercel.app`

### 3. Test
- Link khule **PLAY — ROCKY** chap dao
- Link er pore `/api/rocky` likhe API test koro

## File gula

```
rocky-city-3d/
├── index.html          ← game page
├── style.css           ← design
├── script.js           ← 3D game code (Three.js)
├── vercel.json         ← Vercel setting
├── package.json
├── api/
│   ├── rocky.js        ← /api/rocky
│   ├── missions.js     ← /api/missions
│   └── leaderboard.js  ← /api/leaderboard
└── assets/
    ├── hero.webp       ← anime hero poster (ROCKY)
    └── favicon.svg     ← R logo
```

## Note

- Three.js library free CDN theke load hoy, tai game khelte internet lagbe.
- Code change kore GitHub e upload dile Vercel auto notun version deploy kore dibe.
- Name/branding change korte chaile `index.html` ar `script.js` e `ROCKY` / `ALVEE EVAN` likha jayga gula edit koro.

© ROCKY CITY 3D · Created by **ALVEE EVAN**
