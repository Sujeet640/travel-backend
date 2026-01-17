const { default: mongoose } = require("mongoose");

let tokenModel = new mongoose.Schema({
    userId:{
        type:mongoose.Schema.ObjectId, ref:"signup",required:true
    },
    token: { type: String, required: true },
  createdAt: { type: Date, default: Date.now, expires: 3600 },
})

let tokenCollection = mongoose.model("token", tokenModel);

module.exports = tokenCollection;