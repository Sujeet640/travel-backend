// controllers/adminController.js
const Admin = require("../../Models/Admin/admin");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const DestinationModels = require("../../Models/Admin/destinationModel");
const tourModel = require("../../Models/Admin/TourModel");
const orderCollection = require("../../Models/User/Order");
const signupModel = require("../../Models/User/user");

// ----------------------
// Admin Login Controller
// ----------------------
exports.loginAdmin = async (req, res) => {
  const { email, password } = req.body;

  try {
    // 1️⃣ Find admin by email
    let existingAdmin = await Admin.findOne({ email });

    // 2️⃣ If no admin exists, create default admin (for first-time setup)
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash(process.env.DEFAULT_PASSWORD, 10);
      existingAdmin = new Admin({
        email: process.env.DEFAULT_ADMIN,
        password: hashedPassword,
      });
      await existingAdmin.save();
      console.log("✅ Default admin created.");
    }

    // 3️⃣ Ensure password is hashed (legacy plain text support)
    if (!existingAdmin.password.startsWith("$2")) {
      existingAdmin.password = await bcrypt.hash(existingAdmin.password, 10);
      await existingAdmin.save();
    }

    // 4️⃣ Compare password securely
    const isPasswordValid = await bcrypt.compare(password, existingAdmin.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // 5️⃣ Generate JWT token
    const token = jwt.sign(
      { adminId: existingAdmin._id },
      process.env.JWT_SECRET,
      { expiresIn: "30d" }
    );

    // 6️⃣ Send response
    return res.status(200).json({
      message: "Login successful",
      token,
      admin: {
        id: existingAdmin._id,
        email: existingAdmin.email,
      },
    });

  } catch (error) {
    console.error("❌ Login Error:", error);
    return res.status(500).json({ message: "Login failed", error: error.message });
  }
};

// -------------------------
// Verify Admin Controller
// -------------------------
exports.verifyAdmin = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ message: "No token provided" });

    // 1️⃣ Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 2️⃣ Find admin by ID
    const adminData = await Admin.findById(decoded.adminId);
    if (!adminData) return res.status(404).json({ message: "Admin not found" });

    // 3️⃣ Send admin info
    return res.status(200).json({
      admin: { id: adminData._id, email: adminData.email },
    });

  } catch (error) {
    console.error("❌ Token verification failed:", error.message);
    return res.status(401).json({
      message: "Token verification failed",
      error: error.message,
    });
  }
};



//admin dashboard

// exports.allDataToDashboard = async (req, res) => {
//   try {
//     const destinationsCount = await DestinationModels.countDocuments();
//     const toursCount = await tourModel.countDocuments();
//     const ordersCount = await orderCollection.countDocuments();
//     const usersCount = await signupModel.countDocuments();

//     res.status(200).json({
//       success: true,
//       data: {
//         destinations: destinationsCount,
//         tours: toursCount,
//         orders: ordersCount,
//         users: usersCount,
//       },
//     });
//   } catch (error) {
//     console.error("❌ Dashboard Error:", error);
//     res.status(500).json({
//       success: false,
//       message: "Internal server error",
//       error: error.message,
//     });
//   }
// };

exports.allDataToDashboard = async (req, res) => {
  try {
    const [
      destinationsCount,
      toursCount,
      ordersCount,
      usersCount,
      recentBookings,
    ] = await Promise.all([
      DestinationModels.countDocuments(),
      tourModel.countDocuments(),
      orderCollection.countDocuments(),
      signupModel.countDocuments(),

      // Recent activity
      orderCollection
        .find(
          {},
          {
            userId: 1,
            "packageDetails.title": 1, // only title
            createdAt: 1,
          }
        )
        .populate("userId", "name email") // populate user name & email
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    res.status(200).json({
      success: true,
      data: {
        counts: {
          destinations: destinationsCount,
          tours: toursCount,
          orders: ordersCount,
          users: usersCount,
        },
        recentActivity: recentBookings,
      },
    });
  } catch (error) {
    console.error("❌ Dashboard Error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

