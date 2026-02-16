const role = require("../../models/role_schema");
const employee = require("../../models/employee_schema");
const leave = require("../../models/leave_schema");

class LeaveClass {
  async leaveRequest(data) {
    const {
      type,
      reason,
      approver,
      from_date,
      to_date,
      employee_id,
      role_id
    } = data;

    const leave1 = new leave({
      type,
      reason,
      approver,
      from_date,
      to_date,
      employee_id,
      role_id
    });

    await leave1.save();
    return true;
  }

  async leaveAcceptance(id, leave_status, approved_by) {
    const leaveDoc = await leave.findById(id);
    if (!leaveDoc) {
      throw new Error("LEAVE_NOT_FOUND");
    }

    const empData = await employee.findById(leaveDoc.employee_id);
      const fromDate = new Date(leaveDoc.from_date);
      const toDate = new Date(leaveDoc.to_date);

      const oneDay = 24 * 60 * 60 * 1000;
      const leaveDays =
        Math.floor((toDate - fromDate) / oneDay) + 1;

      if (leaveDays > empData.available_leaves) {
        throw new Error("sorry...not enough leaves :(");
      }
      const updatedLeave = await leave.findByIdAndUpdate(
        id,
        {
          $set: {
            leave_status,
            approved_by: approved_by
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
  }

  async getAllLeaves(query) {
    const { status,  sort } = query;
    const filter = {};
    let leaves;

    if (status) {
      filter.leave_status = status;
    }

    if (!sort) {
      leaves = await leave
        .find(filter)
        .populate("employee_id", "employee_name official_mail_id");
    } else {
      leaves = await leave
        .find(filter)
        .populate("employee_id", "employee_name official_mail_id")
        .sort({ created_on: sort === "asc" ? 1 : -1 });
    }

    return leaves;
  }
}

module.exports = { LeaveClass };
