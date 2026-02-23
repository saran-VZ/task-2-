const pool = require("../../config/db");
const { getCache, setCache, deleteCache } = require("../../utils/cache");

class EmployeeService {

  async getAllEmployees(query, userId) {
    try {
      const cacheKey = `cache:session:${userId}:getAllEmployees`;

      const cachedData = await getCache(cacheKey);
      if (cachedData) {
        console.log("retrieved cached data...");
        return cachedData;
      }

      const { status, role: roleName, sort } = query;
      let sql = `SELECT 
          e.id,
          e."employee_ID",
          e.employee_name,
          e.official_mail_id,
          e.employee_status,
          e.available_leaves,
          e.created_on,
          r.id AS role_id,
          r.role_name AS role_name,
          r.hierarchy_level
        FROM employees e
        JOIN roles r ON e.role_id = r.id`;

      const conditions = [];
      const values = [];

      if (status) {
        values.push(status);
        conditions.push(`e.employee_status = $${values.length}`);
      }
      

      if (roleName) {
        values.push(roleName);
        conditions.push(`r.name = $${values.length}`);
      }

      if (conditions.length) {
        sql += " WHERE " + conditions.join(" AND ");
      }

      if (sort) {
        sql += ` ORDER BY e.created_on ${sort === "asc" ? "ASC" : "DESC"}`;
      }

      const result = await pool.query(sql, values);

      await setCache(cacheKey, result.rows, 300);
      return result.rows;
    } catch (err) {
      throw err;
    }
  }

  async editById({ id, body, enrolledBy }, userId) {
    const client = await pool.connect();

    try {
      const {
        branch,
        official_mail_id,
        emp_id,
        role_id,
        employee_status
      } = body;

      await client.query("BEGIN");

      const updateResult = await client.query(
        `UPDATE employees
        SET official_mail_id = $1,
            "employee_ID" = $2,
            role_id = $3,
            employee_status = $4,
            enrolled_by = $5,
            available_leaves = 10
        WHERE id = $6
        RETURNING *`,
        [
          official_mail_id,
          emp_id,
          role_id,
          employee_status,
          enrolledBy,
          id
        ]);

      if (!updateResult.rows.length) {
        throw new Error("Employee not found :(");
      }

      await client.query(
       `UPDATE roles
        SET employee_count = employee_count + 1
        WHERE id = $1`,
        [role_id]
      );
      await client.query("COMMIT");
      await deleteCache(`cache:session:${userId}:getAllEmployees`);
      return updateResult.rows[0];

    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }
}

module.exports = EmployeeService;