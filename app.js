const express = require("express");
const app = express();

const { connectRedis } = require("./config/redis");

const { sessionInitialization } = require("./session_aunthenticate");

const appRouter = require("./routes/index");
const cookieParser = require("cookie-parser");

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


const mongoose = require("mongoose");

(async () => {
  await connectRedis();
})();

async function connectToDB() {
  try {
    mongoose.connect(process.env.mongoDB_url);
    console.log("DB Connected");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
  }
}

connectToDB();


app.use(sessionInitialization);

app.use("/api", appRouter);

app.listen(process.env.PORT, () => {
  console.log(`Server running at port ${process.env.PORT}`);
});
