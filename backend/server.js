// Accessing package to use env variables
if (process.env.NODE_ENV != "PRODUCTION") {
  require("dotenv").config();
}

// Using express and making its instance
const express = require("express");
const app = express();

// Requiring dependencies
const cors = require("cors");

// Setting the env variables
app.set("PORT", process.env.PORT);

// Accessing the already set env variables
const port = app.get("PORT");

// Configuring CORS and using cors
const corsConfig = {
  origin: "*",
  method: ["GET", "POST", "PUT", "PATCH", "DELETE"],
};
app.use(cors(corsConfig));

// Using dependencies
app.use(express.json({ limit: "40kb" }));
app.use(express.urlencoded({ extended: true, limit: "40kb" }));

// Starting the server
const start = (port) => {
  app.listen(port, () => {
    console.log(`Server listening to Port ${port}`);
  });
};
start(port);
