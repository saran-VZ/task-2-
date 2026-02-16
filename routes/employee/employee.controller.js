const {EmployeeClass} = require("./employee.class");
const employeeService = new EmployeeClass();

exports.getAllEmployees = async (req, res) => {
  try {
    const employees = await employeeService.getAllEmployees(req.query);
    res.json({
      count: employees.length,
      data: employees
    });
  } catch (err) {
    if (err.message === "INVALID_ROLE") {
      return res.status(400).json({ message: "Invalid role filter :(" });
    }
    res.status(500).json({ message: err.message });
  }
};

exports.editById = async (req, res) => {
  try {
    const result = await employeeService.editById(
      req.params.id,
      req.body, req.session.employeeId);
    res.status(200).json(result);
  } catch (err) {
    if (err.message === "EMPLOYEE_NOT_FOUND") {
      return res.status(404).json({ message: "Employee not found :(" });
    }
    res.status(500).json({ message: err.message });
  }
};
