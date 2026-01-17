const mongoose = require("mongoose");
const DestinationModels = require("./destinationModel");

let categorySchema = new mongoose.Schema({
    categoryname: {
        type: String
    },
    isAvailable: {
        type: Boolean
    }
}, { timestamps: true });


// Correct middleware
categorySchema.pre("findOneAndDelete", async function (next) {
    const categoryId = this.getQuery()._id;

    // Delete all destinations linked to this category
    await DestinationModels.deleteMany({ category: categoryId });

    console.log(`Cascade delete: All destinations deleted for category ID: ${categoryId}`);

    next();
});

let categoryModel = mongoose.model("category", categorySchema);

module.exports = categoryModel;
