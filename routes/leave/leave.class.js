const pool = require("../../config/db");

class LeaveClass {

  async leaveRequest(data, userRole) {
    const client = await pool.connect();

    try {
      const {
        type,
        reason,
        approver,
        employee_id,
        from_date,
        to_date
      } = data;

      await client.query("BEGIN");

      const approverResult = await client.query(
        "SELECT * FROM employees WHERE id = $1",
        [approver]
      );

      if (!approverResult.rows.length) {
        throw new Error("INVALID_APPROVER");
      }

      const approverData = approverResult.rows[0];

      const roleResult = await client.query(
        "SELECT * FROM roles WHERE id = $1",
        [approverData.role_id]
      );

      const approverRolePriority = roleResult.rows[0].hierarchy_level;

      if (
        (userRole < approverRolePriority) ||
        (userRole > 6 && approverRolePriority > 6)
      ) {
        throw new Error("INVALID_APPROVER");
      }

      const fromDate = new Date(from_date);
      const toDate = new Date(to_date);

      const oneDay = 24 * 60 * 60 * 1000;
      const leaveDays =
        Math.floor((toDate - fromDate) / oneDay) + 1;

      if (leaveDays <= 0) {
        throw new Error("INVALID_DATE");
      }

      const empResult = await client.query(
        "SELECT * FROM employees WHERE id = $1",
        [employee_id]
      );

      if (!empResult.rows.length) {
        throw new Error("EMPLOYEE_NOT_FOUND");
      }

      const empData = empResult.rows[0];

      if (leaveDays > empData.available_leaves) {
        throw new Error("INSUFFICIENT_LEAVES");
      }

      await client.query(
        `
        INSERT INTO leaves
        (type, reason, approver_id, employee_id, from_date, to_date, status)
        VALUES ($1, $2, $3, $4, $5, $6, 'pending')
        `,
        [type, reason, approver, employee_id, from_date, to_date]
      );

      await client.query("COMMIT");

      return true;

    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  async leaveAcceptance(leaveId, leave_status, approved_by) {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const leaveResult = await client.query(
        "SELECT * FROM leaves WHERE id = $1",
        [leaveId]
      );

      if (!leaveResult.rows.length) {
        throw new Error("LEAVE_NOT_FOUND");
      }

      const leaveData = leaveResult.rows[0];

      const empResult = await client.query(
        "SELECT * FROM employees WHERE id = $1",
        [leaveData.employee_id]
      );

      if (!empResult.rows.length) {
        throw new Error("EMPLOYEE_NOT_FOUND");
      }

      const empData = empResult.rows[0];

      const fromDate = new Date(leaveData.from_date);
      const toDate = new Date(leaveData.to_date);

      const oneDay = 24 * 60 * 60 * 1000;
      const leaveDays =
        Math.floor((toDate - fromDate) / oneDay) + 1;

      if (leaveDays > empData.available_leaves) {
        throw new Error("INSUFFICIENT_LEAVES");
      }

      const updatedLeave = await client.query(
        `
        UPDATE leaves
        SET status = $1,
            approved_by = $2
        WHERE id = $3
        RETURNING *
        `,
        [leave_status, approved_by, leaveId]
      );

      await client.query(
        `
        UPDATE employees
        SET available_leaves = available_leaves - $1
        WHERE id = $2
        `,
        [leaveDays, empData.id]
      );

      await client.query("COMMIT");

      return updatedLeave.rows[0];

    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  async getAllLeaves(query, userRole, employeeId) {
    try {
      if (userRole > 5) {
        throw new Error("RESTRICTED");
      }

      const { status, sort } = query;

      let sql = ` SELECT 
          l.id,
          l.type,
          l.reason,
          l.from_date,
          l.to_date,
          l.status,
          l.created_at,
          e.id AS employee_id,
          e.employee_name,
          e.official_mail_id
        FROM leaves l
        JOIN employees e ON l.employee_id = e.id
        WHERE l.approver_id = $1
      `;

      const values = [employeeId];

      if (status) {
        values.push(status);
        sql += ` AND l.leave_status = $${values.length}`;
      }

      if (sort) {
        sql += ` ORDER BY l.created_on ${sort === "asc" ? "ASC" : "DESC"}`;
      }

      const result = await pool.query(sql, values);

      return result.rows;

    } catch (err) {
      throw err;
    }
  }
}

module.exports = { LeaveClass };