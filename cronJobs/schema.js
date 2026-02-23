const mongoose = require("mongoose")
const dummy_schema= new mongoose.Schema({
    days:{
        type:Number,
        required: true
    },
    name:{
        type:String,
        required: true
    },
    leaves:{
        type: Number,
        required: true
    }},
    {
    timestamps: { createdAt: "created_on", updatedAt: "modified_on" },  
    versionKey: false   
  })

module.exports=mongoose.model("dummy",dummy_schema)