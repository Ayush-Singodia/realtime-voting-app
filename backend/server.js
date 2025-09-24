const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "http://localhost:3000", methods: ["GET", "POST"] },
});

app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());

let votes = {}; // { username: option }
let tally = { A: 0, B: 0, C: 0 };

// Vote endpoint
app.post("/vote", (req, res) => {
  const { username, option } = req.body;
  if (!username || !option) {
    return res.status(400).json({ msg: "Missing username or option" });
  }

  if (votes[username]) {
    return res.status(400).json({ msg: "User already voted" });
  }

  // Save vote
  votes[username] = option;
  if (!tally[option]) tally[option] = 0;
  tally[option]++;

  // Broadcast new tally to all connected clients
  io.emit("results", tally);

  res.json({ msg: "Vote recorded", tally });
});

// Get results endpoint
app.get("/results", (req, res) => {
  res.json(tally);
});

// When a new client connects send current tally
io.on("connection", (socket) => {
  socket.emit("results", tally);
});

const PORT = 5001;
server.listen(PORT, () =>
  console.log(`✅ Backend running on http://localhost:${PORT}`)
);
