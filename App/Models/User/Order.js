const { default: mongoose } = require("mongoose");

let orderSchema = new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        required:true,
        ref:"signup"
    },
    packageId:{
         type:mongoose.Schema.Types.ObjectId,
        required:true,
        ref:"Tours"
    },
    numberOfPerson:{
         type: Number,
        required: true
    },
    packageDetails:{
        title:String,
         duration: String,
        price: Number,
        location: String
    },
     paymentMethod: {
        type: String,
        enum: ['payAttravel', 'online'],
        required: true
    },
    specialRequests: {
        type: String,
        default: ''
    },
    totalAmount: {
        type: Number,
        required: true
    },
    travelDate: {
        type: Date,
        required: true
    },
    travelers: [{
        name: {
            type: String,
            required: true
        },
        phone: {
            type: String,
            required: true
        }
    }],
     status: {
        type: String,
        enum: ['pending', 'confirmed', 'completed', 'cancelled'],
        default: 'pending'
    }

},{timestamps:true})


let orderCollection = mongoose.model("order", orderSchema);

module.exports = orderCollection;