let express = require('express');
const adminRoute = require('./Routes/admin/adminRoutes');
const category = require('./Routes/admin/categoryRoute');
const destinations = require('./Routes/admin/destinationRoute');
const tours = require('./Routes/admin/TourRoutes');
const userRoute = require('./Routes/web/user');
const orderRoute = require('./Routes/web/Order');

let routes = express.Router();

routes.use('/admin',adminRoute)

routes.use(category)
routes.use('/destinations',destinations)
routes.use('/tours',tours)


//website user 
routes.use('/user',userRoute)


routes.use('/order', orderRoute)

module.exports =routes;