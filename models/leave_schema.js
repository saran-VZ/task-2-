const mongoose = require("mongoose")
const leave_schema=new mongoose.Schema({
    type:{
        type: String,
        enum: ["sick leave","earned leave"],
        required: true
    },
    reason:{
        type:String,
        required:true
    },
    leave_status: {
        type: String,
        enum: ["pending", "accepted", "rejected"],
        default: "pending",
        required: true
    },
    approver:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "employee",          
        required: true,
    },
    from_date: {
       type: Date,
       required: true
    },
    to_date: {
       type: Date,
       required: true
    },
    employee_id:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "employee",          
        required: true,
    },
    approved_by:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "employee"
    }},
     {
    timestamps: { createdAt: "created_on", updatedAt: "modified_on" },  
    versionKey: false   
  }
)

module.exports=mongoose.model("leave",leave_schema)