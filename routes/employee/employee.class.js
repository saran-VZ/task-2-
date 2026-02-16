const role = require("../../models/role_schema");
const employee = require("../../models/employee_schema");

class EmployeeClass {
  async getAllEmployees(query) {
    const { status, employee_id, role: roleName, sort } = query;

    const filter = {};
    let employees;

    if (status) {
      filter.employee_status = status;
    }

    if (employee_id) {
      filter.employee_id = Number(employee_id);
    }

    if (roleName) {
      const role1 = await role.findOne({ name: roleName });
      if (!role1) {
        throw new Error("INVALID_ROLE");
      }
      filter.role_id = role1._id;
    }

    if (!sort) {
      employees = await employee
        .find(filter)
        .populate("role_id", "name priority");
    } else {
      employees = await employee
        .find(filter)
        .populate("role_id", "name priority")
        .sort({ created_on: sort === "asc" ? 1 : -1 });
    }

    return employees;
  }

  async editById(id, body) {
    const {
      branch,
      official_mail_id,
      emp_id,
      enrolled_by,
      role_id,
      employee_status
    } = body;

    const available_leaves = 10;

    const result = await employee.findByIdAndUpdate(
      id,
      {
        $set: {
          branch,
          official_mail_id,
          emp_id,
          enrolled_by,
          role_id,
          employee_status,
          available_leaves
        }
      },
      {
        new: true,
        runValidators: true
      }
    );
    if (!result) {
      throw new Error("EMPLOYEE_NOT_FOUND");
    }
    const emp1 = await employee.findById(id)
    await role.findByIdAndUpdate(
             emp1.role_id,
             {
               $inc: {
                 employee_count: 1
               }
             }
           );
    
    return result;
  }
}

module.exports = {EmployeeClass};
