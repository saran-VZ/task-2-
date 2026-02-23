const pool = require("./config/db");
const { redisClient } = require("./config/redis");


exports.validEmployee = (req, res, next) => {
  try {
    if (!req.session.role) {
      return res.status(401).send("Unauthorized...not allowed XX");
    }
    next();
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
};

exports.validEmployeeApprover = async (req, res, next) => {
  try {
    const id = req.params.id;
    const result = await pool.query(
     `SELECT r.hierarchy_level
      FROM employees e
      JOIN roles r ON e.role_id = r.id
      WHERE e.id = $1
      `,
      [id]
    );

    if (!result.rows.length) {
      return res.status(404).send("User does not exist....!!");
    }

    const emp_role = result.rows[0].hierarchy_level;
    const user_role = req.session.role;

    if (
      (emp_role >= 5 && user_role <= 4) ||
      (emp_role <= 4 && emp_role !== 1 && emp_role > user_role)
    ) {
      return next();
    }
    return res.status(401).send("You are not allowed to perform this operation...X");
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
};

exports.validLeaveApprover = async (req, res, next) => {
  try {
    const leaveId = req.params.id;

    const result = await pool.query(
     `SELECT r.hierarchy_level
      FROM leaves l
      JOIN employees e ON l.employee_id = e.id
      JOIN roles r ON e.role_id = r.id
      WHERE l.id = $1
      `,[leaveId]);

    if (!result.rows.length) {
      return res.status(404).send({ message: "Leave not found...X" });
    }

    const emp_role = result.rows[0].hierarchy_level;
    const user_role = req.session.role;

    if (
      (emp_role >= 6 && user_role <= 5) ||
      (emp_role <= 4 && emp_role !== 1 && emp_role > user_role)
    ) {
      return next();
    }
    return res.status(401).send("You are not allowed to perform this operation...X");
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
};

exports.sessionUpdate = async (req, res, next) => {
  try {
    const employeeId = req.session.employeeId;
    const result = await pool.query(
     `SELECT e.employee_status, r.hierarchy_level
      FROM employees e
      JOIN roles r ON e.role_id = r.id
      WHERE e.id = $1
      `, [employeeId]
    );

    if (!result.rows.length) {
      return res.status(404).send("Employee not found");
    }

    const { employee_status, hierarchy_level } = result.rows[0];

    if (employee_status === "accepted") {
      req.session.role = hierarchy_level;
    }
    next();
  } catch (err) {
    res.status(500).send("Session/employee not found");
  }
};

exports.cache = (keyGenerator, ttl = 300) => {
  return async (req, res, next) => {
    const key = keyGenerator(req);

    try {
      const cachedData = await redisClient.get(key);
      if (cachedData) {
        console.log("Cache HIT:", key);
        return res.json(JSON.parse(cachedData));
      }
      console.log("Cache MISS:", key);
      const originalJson = res.json.bind(res);
      res.json = async (body) => {
        await redisClient.setEx(key, ttl, JSON.stringify(body));
        originalJson(body);
      };
      next();
    } catch (err) {
      console.error(err);
      next();
    }
  };
};