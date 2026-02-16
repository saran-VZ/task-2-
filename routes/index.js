const express = require("express");
const router = express.Router();

const authRouter = require('./auth')
const empRouter=require('./employee')
const leaveRouter = require('./leave')

const {isAuthenticated}=require("../session_aunthenticate")


router.use('/auth', authRouter);
//router.use(isAuthenticated)
router.use('/emp', empRouter);
router.use('/leave',leaveRouter);


module.exports = router