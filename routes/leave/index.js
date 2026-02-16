const express=require("express")
const router=express.Router()

const {validLeaveApprover}= require('../../middlewares')
const {leaveRequest,leaveAcceptance,getAllLeaves}= require("./leave.controller")

router.post('/request',leaveRequest)
router.put('/accept/:id',validLeaveApprover,leaveAcceptance)
router.get('/getLeaves',getAllLeaves)

module.exports=router
