const categoryModel = require("../../Models/Admin/categoryModel");

exports.addCategory = async (req, res) => {
  try {
    let { categoryname } = req.body;
    if (!categoryname) {
      return res.status(400).json({ message: "Category required" });
    }

    let existingCategory = await categoryModel.findOne({ categoryname });
    if (existingCategory) {
      return res.status(409).json({ message: "Category already exists" });
    }

    let db = new categoryModel({
      categoryname,
      isAvailable:
        req.body.isAvailable === "true" || req.body.isAvailable === true
          ? true
          : false,
    });
    await db.save();

    res.status(201).json({ message: "Category created successfully", db });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

//admin-panel for
exports.getAllCategory = async (req, res) => {
  try {
    let categories = await categoryModel.find();

    if (!categories || categories.length === 0) {
      return res
        .status(200)
        .json({ message: "No categories found", categories: [] });
    }

    res
      .status(200)
      .json({ message: "Categories fetched successfully", categories });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

//update availability
exports.updateAvailability = async (req, res) => {
  try {
    const categoryId = req.params.id;
    let isAvailable =
      req.body.isAvailable === "true" || req.body.isAvailable === true
        ? true
        : false;

    let updatedProduct = await categoryModel.findByIdAndUpdate(
      categoryId,
      { isAvailable: isAvailable },
      { new: true }
    );

    if (!updatedProduct) {
      return res.status(404).send({ message: "Product not updated" });
    }
    res.send({
      message: "Product availability updated successfully",
      updatedProduct,
    });
  } catch (error) {
    return res
      .status(400)
      .send({ message: error.message || "Validation failed" });
  }
};

// controller/categoryController.js
exports.deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    // console.log("DELETE ROUTE HIT → id:", id);

    const deleted = await categoryModel.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).send({ message: "Category not found" });
    }

    return res.send({
      message: "Category deleted successfully",
      deleted,
    });
  } catch (err) {
    console.error("Delete error:", err.message);
    res.status(500).send({ message: "Server error", error: err.message });
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const id = req.params.id;
    let { categoryname, isAvailable } = req.body;

    // Convert isAvailable to boolean
    isAvailable = isAvailable === "true" || isAvailable === true;

    // Check if a different category already has the same name
    let existingCategory = await categoryModel.findOne({
      categoryname,
      _id: { $ne: id } // Exclude current category
    });

    if (existingCategory) {
      return res.status(409).json({ message: "Category already exists" });
    }

    // Update the category
    let updatedCategory = await categoryModel.findByIdAndUpdate(
      id,
      { categoryname, isAvailable },
      { new: true }
    );

    if (!updatedCategory) {
      return res.status(404).send({ message: "Category not found" });
    }

    res.send({
      message: "Category updated successfully",
      data: updatedCategory,
    });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

