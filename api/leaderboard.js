// ROCKY CITY 3D leaderboard API — by ALVEE EVAN
// GET /api/leaderboard
// Note: eta demo data. Real online leaderboard chaile pore free database
// (jemon Vercel Postgres / Supabase free tier) add kora jabe.
export default function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.status(200).json({
    ok: true,
    game: "ROCKY CITY 3D",
    owner: "ALVEE EVAN",
    leaderboard: [
      { rank: 1, player: "ROCKY", score: 12500 },
      { rank: 2, player: "ALVEE EVAN", score: 11800 },
      { rank: 3, player: "EVAN", score: 9900 },
      { rank: 4, player: "ALVEE", score: 8600 },
      { rank: 5, player: "ROCKY 3D", score: 7200 }
    ]
  });
}
