const express= require('express')
const mongoose = require("mongoose")
const app = express()
const dabba= require("./index")
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

async function DBconnect(){
   try{
        mongoose.connect('mongodb://manager:man123@localhost:27017/management_system')
        console.log("DB connectedd....")
   } catch(err){
    console.log(err.message)
   }
}
DBconnect();

app.use('/',dabba)

  app.listen(3000,()=>{
    console.log("listening at port 3000")
  })


