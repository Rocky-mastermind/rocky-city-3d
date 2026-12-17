// api/missions.js
export default function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.status(200).json({
    ok: true,
    game: "ROCKY CITY 3D",
    owner: "ALVEE EVAN",
    missions: [
      { id: 1, title: "Reach the checkpoint, ROCKY!", reward: 500 },
      { id: 2, title: "Collect 20 coins!", reward: 500 },
      { id: 3, title: "Pick up the passenger!", reward: 500 },
      { id: 4, title: "Get out of the car and fight!", reward: 250 },
      { id: 5, title: "Drive to the other side of the city!", reward: 500 },
      { id: 6, title: "Escape the police helicopter!", reward: 500 }
    ]
  });
}
