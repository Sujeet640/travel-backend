let express = require("express");
const { signup, verifyGmail, loginWithOtp, verifyOtp, resendOtp, forgotPasword, resetPassword, getProfile, updateProfile, allUsers } = require("../../controllers/User/user");
const { authMiddleware } = require("../../middlewear/authMiddlewear");
const { Enquiry } = require("../../controllers/admin/Enquiry");

let userRoute = express.Router();

userRoute.post('/signup', signup);
userRoute.get('/verify-gmail/:userId/:token',verifyGmail);
userRoute.post('/login',loginWithOtp)
userRoute.post('/verify-otp',verifyOtp)
userRoute.post('/resend-otp',resendOtp)
userRoute.post('/forget-password',forgotPasword)
userRoute.post('/reset-password/:id/:token',resetPassword)



userRoute.get("/user-profile", authMiddleware, getProfile);
userRoute.put("/update-profile", authMiddleware, updateProfile);

//api/user/signup

userRoute.get("/all-users",allUsers)


//Enquiry mail
userRoute.post('/enquiry',Enquiry)

module.exports = userRoute;