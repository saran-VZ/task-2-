const mongoose = require("mongoose")
const emp_schema= new mongoose.Schema({
    role_id:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "role", 
        required:true
    },
    emp_id:{
        type:Number,
        default: null
    },
    employee_name:{
        type: String,
        required: true
    },
    official_mail_id:{
        type:String,
        lowercase:true,
        match:[
            /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
            "Invalid email format"],
        default:null
    },
    branch:{
        type:String,
        default: null
    },
    employee_status: {
        type: String,
        enum: ["pending", "accepted", "terminated"],
        default: "pending",
        required: true
  },
    available_leaves: {
        type: Number,
        default: 0,
        min: 0
  },
  enrolled_by:{
    type:String,
    default: null
  }},
{
    timestamps: { createdAt: "created_on", updatedAt: "modified_on" },  
    versionKey: false   
  })

  emp_schema.index(
  { email: 1 ,employee_id:1},
  {
    unique: true,
    partialFilterExpression: {
      email: { $ne: null }
    }
  }
);


module.exports=mongoose.model("employee",emp_schema)