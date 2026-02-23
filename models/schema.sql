CREATE TABLE roles (
  id SERIAL PRIMARY KEY,
  role_name VARCHAR(50),
  hierarchy_level INT
);

CREATE TABLE employees (
  id SERIAL PRIMARY KEY,
  employee_name VARCHAR(100),
  official_mail_id VARCHAR(100) UNIQUE,
  role_id INT REFERENCES roles(id),
  employee_status VARCHAR(20) DEFAULT 'pending',
  available_leaves INT DEFAULT 0,
  created_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100),
  user_name VARCHAR(100),
  email VARCHAR(100),
  employee_id INT REFERENCES employees(id),
  created_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE leaves (
  id SERIAL PRIMARY KEY,
  type VARCHAR(50),
  reason TEXT,
  employee_id INT REFERENCES employees(id),
  approver_id INT REFERENCES employees(id),
  approved_by INT REFERENCES employees(id),
  from_date DATE,
  to_date DATE,
  status VARCHAR(20) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);