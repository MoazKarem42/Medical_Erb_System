require("dotenv").config();
const mongoose = require("mongoose");
const app = require("./src/app");


console.log("DEBUG: DB_URL is set?", Boolean(process.env.DB_URL), "| length:", (process.env.DB_URL || "").length);


const connectDB = async () => {
  try {
    if (mongoose.connection.readyState >= 1) return;
    await mongoose.connect(process.env.DB_URL);
    console.log(" MongoDB Connected Successfully");
  } catch (error) {
    console.error("❌ MongoDB Connection Failed:", error.message);
  }
};

connectDB();

const isProduction = process.env.NODE_ENV === "production";
const BASE_URL = isProduction
  ? process.env.PRODUCTION_BASE_URL
  : process.env.LOCAL_BASE_URL;

if (require.main === module) {
  const PORT = process.env.PORT || 4000;
  app.listen(PORT, () => {
    console.log(` Server running on port ${PORT}`);
  });
}

module.exports = app;