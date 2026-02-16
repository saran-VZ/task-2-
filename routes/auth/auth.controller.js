const {AuthService} = require("./auth.class");

const authService = new AuthService();

exports.signup = async (req, res) => {
  try {
    const { name, username, email, password, contact, role_id } = req.body;

    if (!authService.validatePassword(password)) {
      return res
        .status(400)
        .send("Enter a strong password with uppercase, number & special character");
    }

    const emp = await authService.createEmployee(role_id, username);

    await authService.createUser(
      { name, username, email, contact, password },
      emp._id
    );

    return res.status(201).json({
      message: "Signup successful. Waiting for your enrolement.."});
  } catch (err) {
    res.status(500).send(err.message);
  }
};

exports.signin = async (req, res) => {
  try {
    const { username, password } = req.body;

    const users = await authService.findUserByUsername(username);
    if (!users.length) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await authService.verifyPassword(
      password,
      users[0].password
    );
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const emp = await authService.getEmployeeById(users[0].employee_id);
    
    delete req.session.employeeId
    delete req.session.role
    if (emp.length && emp[0].employee_status === "accepted") {
      const role = await authService.getRoleById(emp[0].role_id);
      req.session.role = role[0]?.priority;
      req.session.employeeId= emp[0]?._id;
    }
    req.session.userId = users[0]._id;
    req.session.email = users[0].email;

    req.session.save(err => {
      if (err) {
        return res.status(500).json({ message: "Session save failed" });
      }
      res.json({ message: "Successfully logged in :~)" });
    });
  } catch (err) {
    res.status(500).send(err.message);
  }
};
exports.logout = async (req, res) => {
  try {
    await authService.logout(req.session);

    res.clearCookie("connect.sid"); 
    res.status(200).send("Logged out successfully");

  } catch (err) {
    if (err.message === "LOGOUT_FAILED") {
      return res.status(500).send("Logout failed");
    }
    res.status(500).send("Something went wrong");
  }
};

exports.add_role = async (req, res) => {
  try {
    const { priority, name } = req.body;
    const result = await authService.createRole(priority, name);
    res.status(200).send(result);
  } catch (err) {
    res.status(500).send(err.message);
  }
};
