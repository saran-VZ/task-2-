const express = require("express");
const app = express();

const { connectRedis } = require("./config/redis");

const { sessionInitialization } = require("./session_aunthenticate");

const appRouter = require("./routes/index");
const cookieParser = require("cookie-parser");

require("./config/db");

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


const mongoose = require("mongoose");

(async () => {
  await connectRedis();
})();

app.use(sessionInitialization);

app.use("/api", appRouter);

app.listen(process.env.PORT, () => {
  console.log(`Server running at port ${process.env.PORT}`);
});
