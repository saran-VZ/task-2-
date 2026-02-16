const express=require("express")
const router=express.Router()

router.use(express.json());
router.use(express.urlencoded({ extended: true }));


const {signin,signup,logout}=require('./auth.controller')
const{add_role}=require('./auth.controller')


router.post('/signin',signin)
router.post('/signup',signup)
router.post('/logout',logout)
router.post('/add_role',add_role)


module.exports=router