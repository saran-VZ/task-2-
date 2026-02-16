const express=require("express")
const router=express.Router()

const {validEmployee,validLeaveApprover}= require('../../middlewares')
const {isAuthenticated}= require('../../session_aunthenticate')

router.use(express.json());
router.use(express.urlencoded({ extended: true }));

const {leaveRequest,leaveAcceptance,getAllLeaves}= require("./leave.controller")

router.use(isAuthenticated)
router.use(validEmployee)
router.post('/request',leaveRequest)
router.put('/accept/:id',validLeaveApprover,leaveAcceptance)
router.get('/getLeaves',getAllLeaves)

module.exports=router
