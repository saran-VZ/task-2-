require("dotenv").config();
const { LeaveClass } = require("./leave.class");

const leaveService = new LeaveClass();

exports.leaveRequest = async (req, res) => {
  try {
    await leaveService.leaveRequest(req.body);
    res
      .status(200)
      .send("leave request raised succesfully...waiting for acceptance");
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.leaveAcceptance = async (req, res) => {
  try {
    const updatedLeave = await leaveService.leaveAcceptance(
      req.params.id,
      req.body.leave_status,
      req.body.approved_by
    );

    res.status(200).json({
      message: "Leave accepted successfully",
      data: updatedLeave
    });
  } catch (err) {
    if (err.message === "LEAVE_NOT_FOUND") {
      return res.status(404).send({message:err.message});
    }
    if (err.message === "NOT_AUTHORIZED") {
      return res
        .status(401)
        .send("You are not allowed to perform this operation");
    }
    if (err.message === "INSUFFICIENT_LEAVES") {
      return res.status(400).send("Not enough available leaves");
    }
    res.status(500).json({ message: err.message });
  }
};

exports.getAllLeaves = async (req, res) => {
  try {
    const leaves = await leaveService.getAllLeaves(req.query);
    res.json({
      count: leaves.length,
      data: leaves
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
