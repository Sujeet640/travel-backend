const { default: mongoose } = require("mongoose");

let signupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    phoneNumber: {
      type:Number
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      default: "user", // default role
    },
    isVerified: {
      type: Boolean,
      default: false, // new users are not verified by default
    },
  },
  { timestamps: true }
);

let signupModel = mongoose.model("signup", signupSchema);

module.exports = signupModel;
