const mongoose = require("mongoose")
const user_schema= new mongoose.Schema({
    name : {
        type: String,
        required: true,
        maxlength:50
    },
    username:{
        type: String,
        required: true,
        unique: true,
        maxlength: 50
    },
    contact:{
        type:String,
        unique:true,
        match: [
            /^[6-9]\d{9}$/,
            "Invalid mobile number"
        ]
    },
    employee_id:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "employee",          
        required: true,
    },
    email:{
        type:String,
        required:true,
        lowercase:true,
        match:[
            /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
            "Invalid email format"
        ]
    },
    password:{
        type: String,
        required:true
    }},
{
    timestamps: { createdAt: "created_on", updatedAt: "modified_on" },  
    versionKey: false   
  })

module.exports=mongoose.model("user",user_schema)