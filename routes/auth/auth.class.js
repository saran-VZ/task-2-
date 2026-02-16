const user = require("../../models/user_schema");
const role = require("../../models/role_schema");
const employee = require("../../models/employee_schema");
const mongoose=require("mongoose")
const bcrypt = require("bcrypt");

class AuthService {
  validatePassword(password) {
    const regex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;
    return regex.test(password);
  }

  async createEmployee(role_id, username) {
    const emp = new employee({
      role_id,
      employee_name: username
    });
    return await emp.save();
  }

  async createUser(userData, employeeId) {
    const hashedPassword = await bcrypt.hash(userData.password, 10);

    const newUser = new user({
      name: userData.name,
      username: userData.username,
      email: userData.email,
      contact: userData.contact,
      password: hashedPassword,
      employee_id: employeeId
    });

    return await newUser.save();
  }

  async findUserByUsername(username) {
    return await user.aggregate([
      { $match: { username } }
    ]);
  }

  async verifyPassword(password, hashedPassword) {
    return await bcrypt.compare(password, hashedPassword);
  }

  async getEmployeeById(employeeId) {
    return await employee.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(employeeId)} }
    ]);
  }

  async getRoleById(roleId) {
    return await role.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(roleId) } }
    ]);
  }

  async createRole(priority, name) {
    const role1 = new role({ priority, name });
    return await role1.save();
  }

    logout(session) {
    return new Promise((resolve, reject) => {
      session.destroy(err => {
        if (err) {
          return reject(new Error("LOGOUT_FAILED"));
        }
        resolve(true);
      });
    });
  }
}

module.exports = {AuthService};
