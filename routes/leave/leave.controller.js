const { LeaveClass } = require("./leave.class");
const leaveService = new LeaveClass();

exports.leaveRequest = async (req, res) => {
  try {
    await leaveService.leaveRequest(
      {
        ...req.body,
        employee_id: req.session.employeeId
      },
      req.session.role
    );

    res.status(200).send(
      "Leave request raised successfully. Waiting for approval."
    );

  } catch (err) {
    switch (err.message) {
      case "EMPLOYEE_NOT_FOUND":
      case "INVALID_APPROVER":
        return res.status(404).json({ message: err.message });

      case "INVALID_DATE":
        return res.status(400).json({ message: err.message });

      case "INSUFFICIENT_LEAVES":
        return res.status(400).json({ message: err.message });

      default:
        return res.status(500).json({ message: err.message });
    }
  }
};

exports.leaveAcceptance = async (req, res) => {
  try {
    const updatedLeave = await leaveService.leaveAcceptance(
      req.params.id,
      req.body.leave_status,
      req.session.employeeId
    );

    res.status(200).json({
      message: "Leave accepted successfully",
      data: updatedLeave
    });

  } catch (err) {
    switch (err.message) {
      case "LEAVE_NOT_FOUND":
      case "EMPLOYEE_NOT_FOUND":
        return res.status(404).json({ message: err.message });

      case "INSUFFICIENT_LEAVES":
        return res.status(400).json({ message: err.message });

      default:
        return res.status(500).json({ message: err.message });
    }
  }
};

exports.getAllLeaves = async (req, res) => {
  try {
    const leaves = await leaveService.getAllLeaves(
      req.query,
      req.session.role,
      req.session.employeeId
    );

    res.status(200).json({
      count: leaves.length,
      data: leaves
    });

  } catch (err) {
    if (err.message === "RESTRICTED") {
      return res.status(401).send("Restricted access");
    }
    res.status(500).json({ message: err.message });
  }
};
