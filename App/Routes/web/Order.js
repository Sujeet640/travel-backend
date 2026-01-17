const express = require("express");
const { createOrder, bookingById, getAllOrders, updateOrderStatus, deleteOrder } = require("../../controllers/User/Order");
const { authMiddleware } = require("../../middlewear/authMiddlewear");

let orderRoute = express.Router();

orderRoute.post('/create',createOrder)
orderRoute.get('/view-order', authMiddleware,bookingById)


//admin
orderRoute.get('/get-order', getAllOrders);
orderRoute.put('/update-order/:id', updateOrderStatus);
orderRoute.delete('/delete-order/:id',deleteOrder)


module.exports = orderRoute;