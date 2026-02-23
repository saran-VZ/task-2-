const bcrypt = require("bcrypt");
const pool = require("../../config/db");

class AuthService {

  validatePassword(password) {
    const regex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;
    return regex.test(password);
  }

  async signup({ name, username, email, password, contact, role_id }) {
    const client = await pool.connect();

    try {
      if (!this.validatePassword(password)) {
        throw new Error("WEAK_PASSWORD");
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      await client.query("BEGIN");

      const employeeResult = await client.query(
        `INSERT INTO employees (employee_name, role_id)
         VALUES ($1, $2)
         RETURNING id`,
        [username, role_id]
      );

      const employee_id = employeeResult.rows[0].id;

      await client.query(
        `INSERT INTO users (name, user_name, email, contact, password, employee_id)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [name, username, email, contact, hashedPassword, employee_id]
      );

      await client.query("COMMIT");

      return { message: "Signup successful. Waiting for your enrolment.." };

    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  async signin({ username, password, session }) {
    try {
      const userResult = await pool.query(
        "SELECT * FROM users WHERE user_name = $1",
        [username]
      );

      if (!userResult.rows.length) {
        throw new Error("INVALID_CREDENTIALS");
      }

      const user = userResult.rows[0];

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        throw new Error("INVALID_CREDENTIALS");
      }

      const empResult = await pool.query(
        "SELECT * FROM employees WHERE id = $1",
        [user.employee_id]
      );

      const employee = empResult.rows[0];

      delete session.employeeId;
      delete session.role;

      if (employee && employee.employee_status === "accepted") {
        const roleResult = await pool.query(
          "SELECT * FROM roles WHERE id = $1",
          [employee.role_id]
        );

        const role = roleResult.rows[0];

        session.role = role?.hierarchy_level;
        session.employeeId = employee.id;
      }

      session.userId = user.id;
      session.email = user.email;

      return { message: "Successfully logged in :~)" };

    } catch (err) {
      throw err;
    }
  }

  async logout(session) {
    return new Promise((resolve, reject) => {
      session.destroy(err => {
        if (err) {
          reject(new Error("LOGOUT_FAILED"));
        } else {
          resolve(true);
        }
      });
    });
  }

  async addRole({ hierarchy_level, role_name }) {
    try {
      return await pool.query(
        "INSERT INTO roles (hierarchy_level, role_name) VALUES ($1, $2) RETURNING *",
        [hierarchy_level, role_name]
      );
    } catch (err) {
      throw err;
    }
  }
}

module.exports = AuthService;