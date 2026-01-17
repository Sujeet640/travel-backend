const mongoose = require("mongoose");

const destinationSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    state: {
        type: String,
        required: true,
    },
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "category", // reference to Category model
        required: true,
    },
    description: {
        type: String,
    },
    image: {
        type: String,
    },
    // currentPrice: {
    //     type: Number,
    //     required: true,
    // },
    // offeredPrice: {
    //     type: Number,
    // },
     isAvailable:{
        type:Boolean
    }
}, { timestamps: true }); // timestamps automatically adds createdAt and updatedAt

const DestinationModels = mongoose.model("Destination", destinationSchema);



module.exports = DestinationModels;
