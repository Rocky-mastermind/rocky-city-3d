// ROCKY CITY 3D API — by ALVEE EVAN
// GET /api/rocky
export default function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.status(200).json({
    ok: true,
    name: "ROCKY CITY 3D",
    owner: "ALVEE EVAN",
    brand: "ROCKY",
    version: "1.0.0",
    free: true,
    hosting: "GitHub + Vercel",
    endpoints: {
      info: "/api/rocky",
      missions: "/api/missions",
      leaderboard: "/api/leaderboard"
    },
    message: "Welcome to ROCKY CITY 3D by ALVEE EVAN!"
  });
}
