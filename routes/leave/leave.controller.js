require("dotenv").config();
const { LeaveClass } = require("./leave.class");

const leaveService = new LeaveClass();

exports.leaveRequest = async (req, res) => {
  try {
    await leaveService.leaveRequest({
      ...req.body,
      employee_id: req.session.employeeId
    }, req.session.role);

    res
      .status(200)
      .send("leave request raised succesfully...waiting for acceptance");

  } catch (err) {
    if (err.message === "EMPLOYEE_NOT_FOUND") {
      return res.status(404).json({ message: err.message });
    }
    if (err.message === "INVALID_DATE"){
      return res.status(500).send("invalid from and to date...X")
    }
    if (err.message === "INSUFFICIENT_LEAVES") {
      return res.status(400).json({ message: err.message });
    }
    if(err.message=== "INVALID_APPROVER"){
      return res.status(404).json({message:err.message})
    }
    res.status(500).json({ message: err.message });
  }
};

exports.leaveAcceptance = async (req, res) => {
  try {
    const updatedLeave = await leaveService.leaveAcceptance(
      req.params.id,
      req.body.leave_status,
      req.session.employee_id
    );

    res.status(200).json({
      message: "Leave accepted successfully",
      data: updatedLeave
    });

  } catch (err) {
    if (err.message === "LEAVE_NOT_FOUND") {
      return res.status(404).json({ message: err.message });
    }
    if (err.message === "INSUFFICIENT_LEAVES") {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: err.message });
  }
};

exports.getAllLeaves = async (req, res) => {
  try {
    const leaves = await leaveService.getAllLeaves(req.query,req.session.role,req.session.employeeId);
    res.json({
      count: leaves.length,
      data: leaves
    });
  } catch (err) {
    if (err.message === "RESTRICTED"){
      res.status(401).send("restricted..access denied :(")
    }
    res.status(500).json({ message: err.message });
  }
};
