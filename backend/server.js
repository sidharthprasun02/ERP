// Accessing package to use env variables
if (process.env.NODE_ENV != "PRODUCTION") {
  require("dotenv").config();
}

// Using express and making its instance
const express = require("express");
const app = express();

// Requiring dependencies
const cors = require("cors");
const mongoose = require("mongoose");

// Setting the env variables
app.set("PORT", process.env.PORT);
app.set("URL", process.env.MONGO_URL);

// Accessing the already set env variables
const port = app.get("PORT");
const url = app.get("URL");

// Configuring CORS and using cors
const corsConfig = {
  origin: "*",
  method: ["GET", "POST", "PUT", "PATCH", "DELETE"],
};
app.use(cors(corsConfig));

// Using dependencies
app.use(express.json({ limit: "40kb" }));
app.use(express.urlencoded({ extended: true, limit: "40kb" }));

const timeTable = require("./models/student/timeTable.js");
app.post("/tt", async (req, res) => {
  const newTT = new timeTable(req.body);
  await newTT.save();
  res.send("Successfull.");
});

// Starting the server & Connecting to database
const start = async (port) => {
  app.listen(port, () => {
    console.log(`Server listening to Port ${port}`);
  });
  mongoose
    .connect(url)
    .then(() => {
      console.log("DB Connected");
    })
    .catch((e) => {
      console.log(`Some error occured while connecting to db : ${e.message}`);
    });
};
start(port, url);
