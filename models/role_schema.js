const mongoose = require("mongoose")
const role_schema= new mongoose.Schema({
    priority:{
        type:Number,
        required: true
    },
    name:{
        type:String,
        required: true,
    },
    employee_count:{
        type: Number,
        default:0
    }},
    {
    timestamps: { createdAt: "created_on", updatedAt: "modified_on" },  
    versionKey: false   
  })

module.exports=mongoose.model("role",role_schema)