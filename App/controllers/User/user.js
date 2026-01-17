const tokenCollection = require("../../Models/User/token");
const signupModel = require("../../Models/User/user");
const bcrypt = require("bcrypt");
const nodemailer = require("nodemailer");
const crypto = require("crypto");
const otpModel = require("../../Models/User/otp");
const jwt = require("jsonwebtoken");

exports.signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingUser = await signupModel.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new signupModel({
      name,
      email,
      password: hashedPassword,
      role: "user",
      isVerified: false,
    });

    const saveUser = await newUser.save();
    const token = crypto.randomBytes(32).toString("hex");
    let tokenDoc = new tokenCollection({ userId: saveUser._id, token });
    await tokenDoc.save();

    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST, // ya koi aur email service
      port: process.env.EMAIL_PORT, // or 465 for secure (TLS/SSL) connections
      secure: false,
      auth: {
        user: process.env.AUTH_EMAIL,
        pass: process.env.EMAIL_AUTH_PASSWORD,
      },
    });

    const verifyLink = `${process.env.CLIENT_URL}/verify-gmail/${saveUser._id}/${token}`;
    const mailOptions = {
      from: `"Conformation mail"  <${process.env.AUTH_EMAIL}>`,
      to: saveUser.email,
      subject: "Verify your email",
      html: `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Verify Your Email – TravelGo</title>
<style>
  body {
    font-family: 'Segoe UI', Arial, sans-serif;
    background-color: #ffeef5;
    margin: 0;
    padding: 0;
  }

  .container {
    max-width: 600px;
    margin: 40px auto;
    background: #ffffff;
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 4px 20px rgba(255, 105, 135, 0.15);
  }

  .header {
    background: linear-gradient(135deg, #ff5ea8, #ff87c8);
    color: white;
    padding: 35px 20px;
    text-align: center;
  }

  .header h1 {
    margin: 0;
    font-size: 30px;
    letter-spacing: 1px;
  }

  .header p {
    margin: 6px 0 0;
    font-size: 15px;
    opacity: 0.95;
  }

  .content {
    padding: 35px;
    color: #444;
    line-height: 1.8;
    text-align: center;
  }

  .content h2 {
    font-size: 22px;
    margin-bottom: 15px;
    color: #ff4a92;
  }

  .verify-btn {
    display: inline-block;
    padding: 14px 32px;
    margin: 30px 0;
    background-color: #ff4a92;
    color: #fff !important;
    text-decoration: none;
    border-radius: 8px;
    font-weight: 600;
    font-size: 16px;
    transition: 0.3s ease;
  }

  .verify-btn:hover {
    background-color: #e73c82;
  }

  .footer {
    padding: 22px;
    font-size: 12px;
    color: #777;
    background-color: #ffeef5;
    text-align: center;
  }

  .footer p {
    margin: 6px 0;
  }

  .brand {
    color: #ff4a92;
    font-weight: bold;
  }
</style>
</head>

<body>

<div class="container">
  <div class="header">
    <h1>DreamDestiny</h1>
    <p>Your Journey Begins Here 💗</p>
  </div>

  <div class="content">
    <h2>Hello ${saveUser.name},</h2>
    <p>
      Thank you for joining <span class="brand">DreamDestiny</span>!  
      To complete your signup and unlock amazing travel offers, tours,
      and packages, please verify your email address.
    </p>

    <a href="${verifyLink}" class="verify-btn">Verify Email</a>

    <p style="font-size:13px; color:#888;">
      This verification link will expire in <strong>1 hour</strong>.
    </p>
  </div>

  <div class="footer">
    <p>If you didn’t request this email, simply ignore it.</p>
    <p>© 2025 TravelGo • All Rights Reserved.</p>
  </div>
</div>

</body>
</html>
`,
    };

    await transporter.sendMail(mailOptions);
    res.status(201).json({
      message: "User signed up successfully",
      data: saveUser,
    });
  } catch (error) {
    res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

exports.verifyGmail = async (req, res) => {
  try {
    const { userId, token } = req.params;

    const user = await signupModel.findById(userId);
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    if (user.isVerified) {
      return res.status(200).json({ message: "Email already verified" });
    }

    const tokenDoc = await tokenCollection.findOne({ userId, token });
    if (!tokenDoc) {
      return res.status(400).json({ message: "Invalid or expired token" });
    }

    user.isVerified = true;
    await user.save();

    await tokenDoc.deleteOne();

    return res.status(200).json({ message: "Email verified successfully" });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

const generateOtp = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

const sendOtpMail = async (email, otp) => {
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: {
      user: process.env.AUTH_EMAIL,
      pass: process.env.EMAIL_AUTH_PASSWORD,
    },
  });

  await transporter.sendMail({
    from: process.env.AUTH_EMAIL,
    to: email, // ✅ use passed parameter
    subject: "Your OTP Code ✔ | DreamDestiny Travel Website",
    html: `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Your OTP Code</title>
  <style>
    body { margin: 0; padding: 0; background-color: #ffe8f1; font-family: Arial, sans-serif; }
    .email-container { max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 14px rgba(255, 99, 132, 0.2); }
    .header { background: linear-gradient(135deg, #ff3d84, #ff73a8); padding: 30px; text-align: center; color: white; }
    .header h1 { margin: 0; font-size: 26px; font-weight: bold; }
    .content { padding: 30px; color: #444; text-align: center; }
    .otp-box { display: inline-block; background-color: #ffe3ef; border: 2px dashed #ff3d84; padding: 14px 30px; font-size: 32px; font-weight: bold; color: #ff0066; border-radius: 10px; letter-spacing: 6px; margin: 20px 0; }
    .footer { background: #fff3fa; padding: 18px; text-align: center; font-size: 14px; color: #888; }
    @media (max-width: 600px) { .content { padding: 20px; } .otp-box { font-size: 26px; padding: 12px 25px; } }
  </style>
</head>
<body>
  <div class="email-container">
    <div class="header">
      <h1>DreamDestiny Travel Website</h1>
      <p style="margin-top: 5px; font-size: 14px;">Secure OTP Verification</p>
    </div>
    <div class="content">
      <p>Hello Traveller, 👋</p>
      <p>Your One Time Password (OTP) for verification is:</p>
      <div class="otp-box">${otp}</div>
      <p>This OTP is valid for <strong>1 minute</strong>. Please do not share it.</p>
      <p>If you did not request this, ignore this email.</p>
    </div>
    <div class="footer">
      © ${new Date().getFullYear()} DreamDestiny Travels. All rights reserved.
    </div>
  </div>
</body>
</html>
`,
  });
};

exports.loginWithOtp = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await signupModel.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const otp = generateOtp();
    user.otp = otp;
    user.expiresAt = Date.now() + 1 * 60 * 1000;

    await otpModel.findOneAndUpdate(
      { userId: user._id }, // match by userId
      { userId: user._id, otp, expiresAt: user.expiresAt }, // update or create
      { upsert: true, new: true } // create if not exists
    );

    await sendOtpMail(email, otp);

    return res.status(200).json({
      message: "OTP has been sent on  your email",
      userId: user._id,
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

exports.verifyOtp = async (req, res) => {
  const { userId, otp } = req.body;

  if (!userId || !otp) {
    return res
      .status(400)
      .json({ success: false, message: "userId and OTP are required" });
  }

  try {
    const otpRecord = await otpModel.findOne({
      userId,
      otp: otp.toString(),
    });

    if (!otpRecord) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid OTP" });
    }

    if (Date.now() > otpRecord.expiresAt) {
      await otpModel.deleteOne({ _id: otpRecord._id });
      return res
        .status(400)
        .json({ success: false, message: "OTP expired" });
    }

    // 🔥 Fetch real user from DB
    const user = await signupModel.findById(userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // Cleanup OTP
    await otpModel.deleteOne({ _id: otpRecord._id });

    // ✅ SIGN TOKEN USING DB USER ID
    const token = jwt.sign(
      {
        id: user._id.toString(), // 🔥 THIS fixes your issue
      },
      process.env.JWT_SECRET,
      { expiresIn: "10d" }
    );

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully",
      token,
      user,
    });
  } catch (error) {
    console.error("verifyOtp error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


exports.resendOtp = async (req, res) => {
  const { userId } = req.body;

  try {
    // ✅ Correct findOne usage
    const user = await signupModel.findOne({ _id: userId });
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    // Generate new OTP
    const otp = generateOtp();
    const expiresAt = Date.now() + 1 * 60 * 1000; // 1 minute from now

    // Update or create OTP record
    await otpModel.findOneAndUpdate(
      { userId: user._id }, // filter by userId
      { userId: user._id, otp, expiresAt }, // update data
      { upsert: true, new: true } // create if doesn't exist
    );

    // Send OTP via email
    await sendOtpMail(user.email, otp);

    return res.status(200).json({
      message: "OTP resent successfully to your email",
      userId: user._id,
    });
  } catch (error) {
    console.error("Resend OTP error:", error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

exports.forgotPasword = async (req, res) => {
  const { email } = req.body;

  try {
    const user = await signupModel.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const secret = user._id + process.env.JWT_SECRET;
    const token = jwt.sign({ userId: user._id }, secret, { expiresIn: "15m" });

    const link = `${process.env.CLIENT_URL}/reset-password/${user.id}/${token}`;

    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: false,
      auth: {
        user: process.env.AUTH_EMAIL,
        pass: process.env.EMAIL_AUTH_PASSWORD,
      },
    });

    const mailOptions = {
      from: `"Password Reset" <${process.env.AUTH_EMAIL}>`,
      to: user.email,
      subject: "Reset Password",
      html: `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Reset Your Password</title>
  <style>
    body { margin: 0; padding: 0; background-color: #ffe8f1; font-family: Arial, sans-serif; }
    .email-container { max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 14px rgba(255, 99, 132, 0.2); }
    .header { background: linear-gradient(135deg, #ff3d84, #ff73a8); padding: 30px; text-align: center; color: white; }
    .header h1 { margin: 0; font-size: 26px; font-weight: bold; }
    .content { padding: 30px; color: #444; text-align: center; }
    .reset-btn {
      display: inline-block;
      background: #ff3d84;
      color: white !important;
      padding: 14px 28px;
      text-decoration: none;
      font-size: 18px;
      font-weight: bold;
      border-radius: 10px;
      margin: 20px 0;
      box-shadow: 0 3px 10px rgba(255, 61, 132, 0.3);
    }
    .link-text {
      word-break: break-all;
      color: #ff3d84;
      font-size: 14px;
    }
    .footer { background: #fff3fa; padding: 18px; text-align: center; font-size: 14px; color: #888; }
  </style>
</head>

<body>
  <div class="email-container">
    <div class="header">
      <h1>DreamDestiny Travel Website</h1>
      <p style="margin-top: 5px; font-size: 14px;">Password Reset Request</p>
    </div>

    <div class="content">
      <p>Hello Traveller, 👋</p>
      <p>We received a request to reset your DreamDestiny account password.</p>

      <a href="${link}" class="reset-btn">Reset Password</a>

      <p>If the button doesn't work, use the link below:</p>
      <p class="link-text">${link}</p>

      <p>This link will expire in <strong>15 minutes</strong>.  
      If you didn’t request a password reset, feel free to ignore this email.</p>
    </div>

    <div class="footer">
      © ${new Date().getFullYear()} DreamDestiny Travels. All rights reserved.
    </div>
  </div>
</body>
</html>
`,
    };

    // 🔥 Finally send email
    await transporter.sendMail(mailOptions);

    return res.status(200).json({
      message: "Password reset link sent to your email",
    });

  } catch (error) {
    console.error("Forgot password error:", error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};


exports.resetPassword = async (req, res) => {
  const { id, token } = req.params;
  const { password } = req.body;

  if (!password) return res.status(400).json({ message: "Password is required" });

  try {
    const user = await signupModel.findById(id);
    if (!user) return res.status(400).json({ message: "Invalid user" });

    const secret = user._id + process.env.JWT_SECRET;

    try {
      jwt.verify(token, secret);
    } catch (err) {
      return res.status(400).json({ message: "Invalid or expired token" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    user.password = hashedPassword;
    await user.save();

    return res.status(200).json({ message: "Password reset successful" });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error", error: error.message });
  }
};



exports.getProfile = async(req,res)=>{

  try {
    const userId = req.user.id;
    let user = await signupModel.findById(userId).select("name phoneNumber");

    if (!user) {
      res.status(404).json({success:false, message:"user not found"});
    }

    res.status(200).json({success:true, message:user})
    
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error", error: error.message });
  }

}

exports.updateProfile= async(req,res)=>{
  try {
    const userId = req.user.id;

    const {name, phoneNumber} = req.body;
    const updatedUser = await signupModel.findByIdAndUpdate(
      userId,
      {name, phoneNumber},
      {new:true, runValidators:true},

    ).select("name phoneNumber")

    res.status(200).json({success:true, user:updatedUser,  message:"Profile Updated Successfully"})
    
  } catch (error) {
     console.error(error);
    return res.status(500).json({ message: "Internal server error", error: error.message });
  }
}


//admin

exports.allUsers = async (req, res) => {
  try {
    const users = await signupModel.find({}, {
      name: 1,
      email: 1,
      phoneNumber: 1,
      createdAt: 1,
    });

    const totalUsers = await signupModel.countDocuments();

    res.status(200).json({
      success: true,
      message: "All users fetched successfully",
      totalUsers,
      users,
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};
