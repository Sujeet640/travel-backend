const { default: mongoose } = require("mongoose");

let EnquirySchema = new mongoose.Schema({

     Name: {
        type:String
     },
    Email: {
        type:String
     },
    Destination: {
        type:String
     },
    Number: {
        type:Number
     },

},{timestamps:true});

let enquiryCollection = mongoose.model("enquiry", EnquirySchema);

module.exports = enquiryCollection;