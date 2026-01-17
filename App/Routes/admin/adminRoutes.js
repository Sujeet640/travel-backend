let express = require("express");
const { loginAdmin, verifyAdmin, allDataToDashboard } = require("../../controllers/admin/adminController");


let adminRoute = express.Router();

adminRoute.post('/login',loginAdmin)
adminRoute.get('/verify',verifyAdmin)


adminRoute.get('/dashboard-data',allDataToDashboard)

module.exports = adminRoute;