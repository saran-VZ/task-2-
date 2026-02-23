const EmployeeService = require("./employee.class");

exports.getAllEmployees = async (req, res) => {
  try {
    const employeeService = new EmployeeService();
    const employees = await employeeService.getAllEmployees(req.query, req.session.userId);

    res.json({
      count: employees.length,
      data: employees
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  } 
};

exports.editById = async (req, res) => {
  try {
    const employeeService = new EmployeeService();

    const result = await employeeService.editById({
      id: req.params.id,
      body: req.body,
      enrolledBy: req.session.employeeId
    },req.session.userId);

    res.status(200).json(result);

  } catch (err) {
   {
      return res.status(404).json({ message: err.message});
    }
  }
};
