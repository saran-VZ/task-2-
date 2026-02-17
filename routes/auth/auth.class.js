const user = require("../../models/user_schema");
const role = require("../../models/role_schema");
const employee = require("../../models/employee_schema");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

class AuthService {
  validatePassword(password) {
    const regex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;
    return regex.test(password);
  }

  async signup({ name, username, email, password, contact, role_id }) {
    try{
    if (!this.validatePassword(password)) {
      throw new Error("WEAK_PASSWORD");
    }
    const hashedPassword = await bcrypt.hash(password, 10);

    const emp = await employee.create({
      role_id,
      employee_name: username
    });
    await user.create({
      name,
      username,
      email,
      contact,
      password: hashedPassword,
      employee_id: emp._id
    });

    return {
      message: "Signup successful. Waiting for your enrolment.."
    }
  }catch(err){
      throw err;
    }
  }

  async signin({ username, password, session }) {
    try {
      const users = await user.aggregate([{ $match: { username } }]);

    if (!users.length) {
      throw new Error("INVALID_CREDENTIALS");
    }

    const isMatch = await bcrypt.compare(password, users[0].password);
    if (!isMatch) {
      throw new Error("INVALID_CREDENTIALS");
    }

    const emp = await employee.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(users[0].employee_id) } }
    ]);

    delete session.employeeId;
    delete session.role;

    if (emp.length && emp[0].employee_status === "accepted") {
      const roleData = await role.aggregate([
        { $match: { _id: new mongoose.Types.ObjectId(emp[0].role_id) } }
      ]);
      session.role = roleData[0]?.priority;
      session.employeeId = emp[0]?._id;
    }

    session.userId = users[0]._id;
    session.email = users[0].email;

    return { message: "Successfully logged in :~)" };
  } catch (err) {
      throw err;
    }
  }

  async logout(session) {
    try{
      return new Promise((resolve, reject) => {
        session.destroy(err => {
          if (err) {
            reject(new Error("LOGOUT_FAILED"));
          resolve(true);}
        });
      })
  }catch(err){
      throw new Error(err.message)
    } }

  async addRole({ priority, name }) {
    try{
      return await role.create({ priority, name });
    }catch(err){
     throw err;
  }}   
}

module.exports = AuthService;
