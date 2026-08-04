import { v2 as cloudinary } from "cloudinary";
import { app } from "./app";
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
const PORT = Number(process.env.PORT) || 8000;
server.listen(PORT, () => {
  console.log(`Server is running on port ${process.env.PORT}`);
  connectDB();
});
