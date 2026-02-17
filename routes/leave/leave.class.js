const role = require("../../models/role_schema");
const employee = require("../../models/employee_schema");
const leave = require("../../models/leave_schema");
const mongoose = require("mongoose");

class LeaveClass {

  async leaveRequest(data, userRole) {
    try {
      const {
        type,
        reason,
        approver,
        employee_id,
        from_date,
        to_date
      } = data;

      const leaveDoc = new leave({
        type,
        reason,
        approver,
        employee_id,
        from_date,
        to_date
      });

      const approverData = await employee.aggregate([
        {
          $match: {
            _id: new mongoose.Types.ObjectId(approver)
          }
        }
      ]);

      if (!approverData.length) {
        throw new Error("INVALID_APPROVER");
      }

      const roleData = await role.aggregate([
        {
          $match: {
            _id: new mongoose.Types.ObjectId(approverData[0].role_id)
          }
        }
      ]);

      const approverRolePriority = roleData[0].priority;

      if (
        (userRole < approverRolePriority )||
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

      const empData = await employee.aggregate([
        {
          $match: {
            _id: new mongoose.Types.ObjectId(employee_id)
          }
        }
      ]);

      if (!empData.length) {
        throw new Error("EMPLOYEE_NOT_FOUND");
      }

      if (leaveDays > empData[0].available_leaves) {
        throw new Error("INSUFFICIENT_LEAVES");
      }

      await leaveDoc.save();
      return true;

    } catch (err) {
      throw err;
    }
  }

  async leaveAcceptance(leaveId, leave_status, approved_by) {
    try {
      const leaveData = await leave.findById(leaveId);
      if (!leaveData) {
        throw new Error("LEAVE_NOT_FOUND");
      }

      const empData = await employee.findById(leaveData.employee_id);
      if (!empData) {
        throw new Error("EMPLOYEE_NOT_FOUND");
      }

      const fromDate = new Date(leaveData.from_date);
      const toDate = new Date(leaveData.to_date);

      const oneDay = 24 * 60 * 60 * 1000;
      const leaveDays =
        Math.floor((toDate - fromDate) / oneDay) + 1;

      if (leaveDays > empData.available_leaves) {
        throw new Error("INSUFFICIENT_LEAVES");
      }

      const updatedLeave = await leave.findByIdAndUpdate(
        leaveId,
        {
          $set: {
            leave_status,
            approved_by
          }
        },
        { new: true, runValidators: true }
      );

      await employee.findByIdAndUpdate(
        empData._id,
        {
          $inc: {
            available_leaves: -leaveDays
          }
        }
      );

      return updatedLeave;

    } catch (err) {
      throw err;
    }
  }

  async getAllLeaves(query, userRole, employeeId) {
    try {
      if (userRole > 5) {
        throw new Error("RESTRICTED");
      }

      const { status, sort } = query;
      const pipeline = [];

      pipeline.push({
        $match: {
          approver: new mongoose.Types.ObjectId(employeeId)
        }
      });

      if (status) {
        pipeline.push({
          $match: { leave_status: status }
        });
      }

      pipeline.push(
        {
          $lookup: {
            from: "employees",
            localField: "employee_id",
            foreignField: "_id",
            as: "employee"
          }
        },
        { $unwind: "$employee" },
        {
          $project: {
            type: 1,
            reason: 1,
            from_date: 1,
            to_date: 1,
            leave_status: 1,
            created_on: 1,
            employee_id: "$employee._id",
            employee_name: "$employee.employee_name",
            official_mail_id: "$employee.official_mail_id"
          }
        }
      );

      if (sort) {
        pipeline.push({
          $sort: { created_on: sort === "asc" ? 1 : -1 }
        });
      }

      return await leave.aggregate(pipeline);

    } catch (err) {
      throw err;
    }
  }
}

module.exports = { LeaveClass };
