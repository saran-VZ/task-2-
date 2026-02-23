const dummy = require('./schema')
const cron = require('node-cron')
const express= require("express")

const router = express.Router()

router.post('/post',async(req,res)=>{
    try{
        const {name,days,leaves}= req.body
        const data= new dummy({name,leaves,days})
        const newData= await data.save()
        res.status(202).send(newData)
    }catch(err){
           res.status(500).send(err.message)
    }
})

cron.schedule("30 6 * * *", async () => {
try{
    const daysUpdate = await dummy.updateMany({},{
        $inc:{days:1}})
    console.log("updated the days...")
}catch(err){
    console.log(err.message)
}
});

cron.schedule("0 6 1 * *", async () => {
try{
    const daysUpdate = await dummy.updateMany({},{
        $inc:{leaves:1}})
    console.log("leaves updated for this month...!!")
}catch(err){
    console.log(err.message)
}
});


module.exports= router;