const express = require("express");
const controller = require("../controller/userController");

module.exports = (store, secret) => {
  const routes = express.Router();
  const c = controller(store, secret);
  const attempts = new Map();
  setInterval(() => attempts.clear(), 60000).unref();
  function limit(req, res, next) {
    const count = (attempts.get(req.ip) || 0) + 1;
    attempts.set(req.ip, count);
    if (count > 20) return res.status(429).json({message:"Please wait a minute and try again."});
    next();
  }
  routes.post("/signup", limit, c.signup);
  routes.post("/login", limit, c.login);
  routes.use(c.authenticate);
  routes.get("/me", c.me);
  routes.get("/notices", async (_, res) => res.json(await store.notices()));
  routes.post("/notices", c.allow("faculty", "admin"), c.publish);
  routes.get("/users", c.allow("admin"), c.users);
  routes.patch("/users/:username", c.allow("admin"), c.changeRole);
  return routes;
};
