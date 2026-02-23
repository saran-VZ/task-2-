const employee=require("./models/employee_schema")
const role=require('./models/role_schema')
const leave=require('./models/leave_schema')
const mongoose= require("mongoose")

const { redisClient } = require("./config/redis");

exports.validEmployee=(req,res,next)=>{
  try{
    if (!req.session.role){
        return res.status(401).send("Unauthorized...not allowed XX")
    }
    next()
  }catch(err){
    res.status(500).send({message:err.message})
}}

exports.validEmployeeApprover=async(req,res,next)=>{
    try{
        const id =req.params.id
        const emp1 = await employee.findById(id)
        if (!emp1){
            return res.send("user does not exists....!!")}
        const role1= await role.findById(emp1.role_id)
        const emp_role= role1.priority
        const user_role= req.session.role
        
        if ((emp_role>=5 && user_role<=4)||(emp_role<=4 && emp_role!=1 && emp_role>user_role)){
            return next()
        }
        else{
            return res.status(401).send("you not allowed to perform this operation...X")
        }
    }catch(err){
            res.status(500).send({messae: err.message})
    }}

exports.validLeaveApprover=async(req,res,next)=>{
    try{
        const leaveData= await leave.findById(req.params.id)
        if (!leaveData) {
             return res.status(404).send({message: "leave not found...X"});
        }
        const empData = await employee.aggregate([{ $match: { _id: new mongoose.Types.ObjectId(leaveData.employee_id )}}]);
        const role1 = await role.aggregate([{ $match: { _id: new mongoose.Types.ObjectId(empData[0].role_id )} }]);

        const emp_role = role1[0].priority;
        const user_role = req.session.role;
    
        if (
          (emp_role >= 6 && user_role <= 5) ||
          (emp_role <= 4 && emp_role !== 1 && emp_role > user_role)
        ) {
            return next()
        }
    else{
        return res.status(401).send("you not allowed to perform this operation...X")
        }
    }catch(err){
        res.status(500).send({message:err.message})
    }}

exports.sessionUpdate= async(req,res,next)=>{
    try{
    const userData = await employee.aggregate([{
        $match:{
            _id: new mongoose.Types.ObjectId(req.session.employeeId)
        }
    }])
    if (!userData.length) {
      return res.status(404).send("employee not found");
    }
    if (userData[0].employee_status === "accepted"){
    const userRoleData = await role.aggregate([{
        $match:{
            _id : new mongoose.Types.ObjectId(userData[0].role_id)
        }
    }])
    req.session.role = userRoleData[0].priority
    next()
    }
    }catch(err){
      res.status(500).send("session/employee not found")
    }}


exports.cache = (keyGenerator, ttl = 300) => {
  return async (req, res, next) => {
    const key = keyGenerator(req);

    try {
      const cachedData = await redisClient.get(key);

      if (cachedData) {
        console.log("Cache HIT:", key);
        return res.json(JSON.parse(cachedData));
      }

      console.log("Cache MISS:", key);

      const originalJson = res.json.bind(res);

      res.json = async (body) => {
        await redisClient.setEx(key, ttl, JSON.stringify(body));
        originalJson(body);
      };

      next();
    } catch (err) {
      console.error(err);
      next();
    }
  };
};
