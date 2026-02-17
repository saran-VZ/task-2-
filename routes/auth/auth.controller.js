const AuthService = require("./auth.class");

exports.signup = async (req, res) => {
  try {
    const authService = new AuthService();
    const result = await authService.signup(req.body);
    res.status(201).json(result);
  } catch (err) {
    if (err.message === "WEAK_PASSWORD") {
      return res.status(400).send(
        "Enter a strong password with uppercase, number & special character"
      );
    }
    res.status(500).send(err.message);
  }
};

exports.signin = async (req, res) => {
  try {
    const authService = new AuthService();
    const result = await authService.signin({
      ...req.body,
      session: req.session
    });

    req.session.save(err => {
      if (err) return res.status(500).json({ message: "Session save failed" });
      res.json(result);
    });
  } catch (err) {
    if (err.message === "INVALID_CREDENTIALS") {
      return res.status(401).json({ message: "Invalid credentials...try again" });
    }
    res.status(500).send(err.message);
  }
};

exports.logout = async (req, res) => {
  try {
    const authService = new AuthService();
    await authService.logout(req.session);
    res.clearCookie("connect.sid");
    res.status(200).send("Logged out successfully");
  } catch {
    res.status(500).send("Logout failed");
  }
};

exports.add_role = async (req, res) => {
  try {
    const authService = new AuthService();
    const result = await authService.addRole(req.body);
    res.status(200).json(result);
  } catch (err) {
    res.status(500).send(err.message);
  }
};
