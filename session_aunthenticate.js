const session = require("express-session");
const { RedisStore } = require("connect-redis");
const {redisClient} = require("./config/redis");

exports.sessionInitialization = session({
  name: "sid",
  secret: process.env.random_secrete_key,
  resave: false,
  saveUninitialized: false,

  store: new RedisStore({
    client: redisClient,
  }),

  cookie: {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    maxAge: 1000 * 60 * 20,
  },
});

exports.isAuthenticated = (req, res, next) => {
  try {
    if (!req.session.userId) {
      return res
        .status(401)
        .json({ message: "session not exists or expired" });
    }
    next();
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
};