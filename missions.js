// ROCKY CITY 3D missions API — by ALVEE EVAN
// GET /api/missions
export default function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.status(200).json({
    ok: true,
    game: "ROCKY CITY 3D",
    owner: "ALVEE EVAN",
    missions: [
      { id: 1, title: "Checkpoint e jao, ROCKY!", reward: 500 },
      { id: 2, title: "Neon checkpoint dhoro!", reward: 500 },
      { id: 3, title: "ALVEE EVAN er mission sesh koro!", reward: 500 },
      { id: 4, title: "Druto checkpoint e pouchao!", reward: 500 },
      { id: 5, title: "Cityr onno prante jao!", reward: 500 },
      { id: 6, title: "ROCKY style e checkpoint nao!", reward: 500 }
    ]
  });
}
