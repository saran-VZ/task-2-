const role = require("../../models/role_schema");
const employee = require("../../models/employee_schema");
const mongoose = require("mongoose");

class EmployeeService {

  async getAllEmployees(query) {
    try {
      const { status, employee_id, role: roleName, sort } = query;

      const pipeline = [];
      const matchStage = {};

      if (status) matchStage.employee_status = status;
      if (employee_id) matchStage.employee_id = Number(employee_id);

      if (Object.keys(matchStage).length) {
        pipeline.push({ $match: matchStage });
      }

      pipeline.push({
        $lookup: {
          from: "roles",
          localField: "role_id",
          foreignField: "_id",
          as: "role"
        }
      });

      pipeline.push({ $unwind: "$role" });

      if (roleName) {
        pipeline.push({ $match: { "role.name": roleName } });
      }

      if (sort) {
        pipeline.push({
          $sort: { created_on: sort === "asc" ? 1 : -1 }
        });
      }

      pipeline.push({
        $project: {
          _id: 1,
          employee_id: 1,
          employee_name: 1,
          official_mail_id: 1,
          employee_status: 1,
          created_on: 1,
          role: {
            _id: "$role._id",
            name: "$role.name",
            priority: "$role.priority"
          }
        }
      });
      return await employee.aggregate(pipeline);
    } catch (err) {
      throw err;
    }
  }

  async editById({ id, body, enrolledBy }) {
    try {
      const {
        branch,
        official_mail_id,
        emp_id,
        role_id,
        employee_status
      } = body;

      const updatedEmployee = await employee.findByIdAndUpdate(
        id,
        {
          $set: {
            branch,
            official_mail_id,
            emp_id,
            role_id,
            employee_status,
            enrolled_by: enrolledBy,
            available_leaves: 10
          }
        },
        { new: true, runValidators: true }
      );

      if (!updatedEmployee) {
        throw new Error("Employee not found :(");
      }

      await role.findByIdAndUpdate(
        updatedEmployee.role_id,
        { $inc: { employee_count: 1 } }
      );

      return updatedEmployee;

    } catch (err) {
      throw err;
    }
  }
}

module.exports = EmployeeService;
