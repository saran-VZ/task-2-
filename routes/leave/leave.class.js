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

      const leave1 = new leave({
        type,
        reason,
        approver,
        from_date,
        to_date,
        employee_id
      });
      const approver1= await employee.aggregate([{
        $match:{
          _id: new mongoose.Types.ObjectId(leave1.approver)
        }
      }])
      if(!approver1.length){
        throw new Error("INVALID_APPROVER")
      }
      const role1 = await role.aggregate([{
        $match:{
          _id: new mongoose.Types.ObjectId(approver1[0].role_id)
        }
      }])
      const approverRole= role1[0].priority
      if((userRole<approverRole)||(userRole>6 && approverRole>6)){
        throw new Error("INVALID_APPROVER")
      }
      const fromDate = new Date(leave1.from_date);
      const toDate = new Date(leave1.to_date);

      const oneDay = 24 * 60 * 60 * 1000;
      const leaveDays =
        Math.floor((toDate - fromDate) / oneDay) + 1;
      if (leaveDays <0){
        throw new Error("INVALID_DATE")
      }

      const emp1 = await employee.aggregate([
        {
          $match: {
            _id: new mongoose.Types.ObjectId(employee_id)
          }
        }
      ]);

      if (!emp1.length) {
        throw new Error("EMPLOYEE_NOT_FOUND");
      }

      if (leaveDays > emp1[0].available_leaves) {
        throw new Error("INSUFFICIENT_LEAVES");
      }

      await leave1.save();
      return true;

    } catch (err) {
      throw err; 
    }
  }

  async leaveAcceptance(id, leave_status, approved_by) {
    try {
      const leaveData = await leave.findById(id);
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
        id,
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
    }}

 async getAllLeaves(query, userRole, employeeID) {
  try {
    if (userRole > 5) {
      throw new Error("RESTRICTED");
    }
    const { status, sort } = query;
    const pipeline = [];

    pipeline.push({
      $match: {
        approver: new mongoose.Types.ObjectId(employeeID)
      }
    });
    if (status) {
      pipeline.push({
        $match: {
          leave_status: status
        }
      });
    }
    pipeline.push({
      $lookup: {
        from: "employees",               
        localField: "employee_id",
        foreignField: "_id",
        as: "employee"
      }
    });

    pipeline.push({
      $unwind: "$employee"
    });

    pipeline.push({
      $project: {
        _id: 1,
        type: 1,
        reason: 1,
        from_date: 1,
        to_date: 1,
        leave_status: 1,
        created_on: 1,
        employee_id: "$employee._id",
        employee_name: "$employee.employee_name",
        official_mail_id: "$employee.official_mail_id"
      }});
    if (sort) {
      pipeline.push({
        $sort: {
          created_on: sort === "asc" ? 1 : -1
        }
      });
    }
    const leaves = await leave.aggregate(pipeline);
    return leaves;
  } catch (err) {
    throw err;
  }
}}

module.exports = { LeaveClass };
