const express = require("express");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const cors = require("cors");
const { DB_NAME } = require("./App/utils/constant");
const routes = require("./App/Router");
const path = require("path")

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors({
  origin: ["http://localhost:5173","http://localhost:5174"],
  methods: ["GET", "POST", "PATCH", "PUT", "DELETE"],
  // allowedHeaders: ["Content-Type"],
  allowedHeaders:"*"
}));
app.use("/uploads", express.static(path.join(__dirname, "app/uploads")));


mongoose.connect(process.env.MONGODB_URL, {
    dbName: DB_NAME,
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

  app.use('/api', routes)

// Server Start
const PORT = process.env.SERVER_PORT;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
