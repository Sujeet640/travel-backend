const mongoose = require("mongoose");

// ------------------ Itinerary Sub Schema ------------------
const ItinerarySchema = new mongoose.Schema({
  day: { type: Number, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
});

// ------------------ Tour Schema ------------------
const TourSchema = new mongoose.Schema(
  {
    tourName: { type: String, required: true },

    // Only destination (category auto mil jayegi from populate)
    destination: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Destination",
      required: true,
    },

    duration: { type: Number, required: true }, // 5 days, 7 days

    price: { type: Number, required: true },

    description: { type: String },

    isAvailable: { type: Boolean, default: true },

    inclusinon:[{type:String}],
    exclusion:[{type:String}],

    tourImage: { type: String, required: true }, // main image

    gallery: [{ type: String }], // extra images

    itinerary: [ItinerarySchema],
  },
  { timestamps: true }
);

const tourModel = mongoose.model("Tours", TourSchema);

module.exports = tourModel;
