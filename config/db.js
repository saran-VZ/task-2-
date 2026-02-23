const { Pool } = require("pg");

const pool = new Pool({
  user: "postgres",
  host: "my_postgres",
  database: "leave_management",
  password: "Admin@123",
  port: 5432,
});

pool.connect()
  .then(() => console.log("PostgreSQL Connected"))
  .catch(err => console.error("Postgres connection error", err));

module.exports = pool;