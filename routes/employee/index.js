const express=require("express")
const router=express.Router()

router.use(express.json());
router.use(express.urlencoded({ extended: true }));

const {getAllEmployees,editById}= require('./employee.controller')
const {validEmployeeApprover}=require('../../middlewares')


router.get('/getEmployees',getAllEmployees)
router.put('/approveEmployee/:id',validEmployeeApprover,editById)

module.exports=router