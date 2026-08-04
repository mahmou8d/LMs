import { v2 as cloudinary } from "cloudinary";
import { app, initApp } from "./app";
import connectDB from "./utils/db";
import { iniSocketServer } from "./socketServer";
const http = require("http");
require("dotenv").config();
const server = http.createServer(app);
// cloudinary config
cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_API_KEY,
  api_secret: process.env.CLOUD_SECRET_KEY,
});
iniSocketServer(server);
// create server
const PORT = Number(process.env.PORT) || 8080;
server.listen(PORT, "0.0.0.0", async () => {
  console.log(`Server is running on port ${PORT}`);
  connectDB();
  await initApp();
  console.log("🚀 Server initialized and routes loaded successfully!");
});
