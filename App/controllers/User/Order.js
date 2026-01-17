const orderCollection = require("../../Models/User/Order");

exports.createOrder = async (req, res) => {
  try {
    const orderData = new orderCollection({
      userId: req.body.userId,
      packageId: req.body.packageId,
      numberOfPerson: req.body.numberOfPerson, // FIXED
      packageDetails: req.body.packageDetails,
      paymentMethod: req.body.paymentMethod, // must be 'payAttravel' or 'online'
      specialRequests: req.body.specialRequests,
      totalAmount: req.body.totalAmount,
      travelDate: req.body.travelDate,
      travelers: req.body.travelers,
    });

    const order = await orderData.save();

    res.status(201).json({
      success: true,
      message: "Order created successfully",
      order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error creating order",
      error: error.message,
    });
  }
};

// controllers/User/Order.js
// exports.bookingById = async (req, res) => {
//   try {
//     const userId = req.user.id; // middleware se

//     if (!userId) {
//       return res.status(400).json({ success: false, message: "UserId missing" });
//     }

//     const orders = await orderCollection.find({ userId }); // Mongoose query
//     res.status(200).json({ success: true, orders });
//   } catch (error) {
//     console.error("Error fetching orders:", error);
//     res.status(500).json({ success: false, message: "Internal server error" });
//   }
// };

//users
exports.bookingById = async (req, res) => {
  try {
    const userId = req.user.id; // middleware se userId

    if (!userId) {
      return res
        .status(400)
        .json({ success: false, message: "UserId missing" });
    }

    // 1️⃣ Orders fetch karo with package info
    const orders = await orderCollection.find({ userId }).populate({
      path: "packageId", // order schema me reference field
      select: "name tourImage price", // frontend me jo chahiye
    });

    const host = `${req.protocol}://${req.get("host")}`;

    // 2️⃣ Orders ke package images ka full URL bana do
    const ordersWithFullImage = orders.map((order) => {
      const orderObj = order.toObject(); // mongoose doc → plain object
      if (orderObj.packageId && orderObj.packageId.tourImage) {
        orderObj.packageId.tourImage = `${host}/uploads/${orderObj.packageId.tourImage}`;
      }
      return orderObj;
    });

    // 3️⃣ Response
    res.status(200).json({
      success: true,
      count: ordersWithFullImage.length,
      orders: ordersWithFullImage,
    });
  } catch (error) {
    console.error("Error fetching orders:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

//admin
exports.getAllOrders = async (req, res) => {
  try {
    let order = await orderCollection
      .find()
      .populate("userId", "name email phoneNumber")
      .populate("packageId", "tourName tourImage")
      .sort({ createdAt: -1 });

    res
      .status(200)
      .json({ success: true, message: "data successgully fetched", order });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching all orders",
      error: error.message,
    });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["pending", "confirmed", "completed", "cancelled"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status value",
      });
    }

    const order = await orderCollection
      .findByIdAndUpdate(id, { status }, { new: true })
      .populate("userId", "name email");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating order status",
      error: error.message,
    });
  }
};

exports.deleteOrder=async(req,res)=>{
try {

  let {id}= req.params;

  let order = await orderCollection.findByIdAndDelete({_id:id},{new:true});

  res.status(200).json({success:true, message:"Order Deleted Successfully", order})
  
} catch (error) {
  res.status(500).json({
      success: false,
      message: "Error for delete order",
      error: error.message,
    });
}
}