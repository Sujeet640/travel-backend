const Destination = require("../../Models/Admin/destinationModel");

exports.addDestination = async (req, res) => {
  try {
    // currentPrice, offeredPrice
    const { name, state, category, description,  } =
      req.body;

    const image = req.file ? req.file.filename : null;

    // Check duplicate without price comparison
    const exists = await Destination.findOne({
      name: { $regex: new RegExp("^" + name + "$", "i") },
      state,
      category,
      description,
    });

    if (exists) {
      return res.status(400).json({
        message: "Destination already exists (ignoring prices)!",
      });
    }

    const newDestination = new Destination({
      name,
      state,
      category,
      description,
      image,
      // currentPrice: Number(currentPrice),
      // offeredPrice: Number(offeredPrice),
      isAvailable:
        req.body.isAvailable === "true" || req.body.isAvailable === true
          ? true
          : false,
    });

    await newDestination.save();

    res.status(201).json({
      message: "Destination added successfully!",
      destination: newDestination,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.viewDestination = async (req, res) => {
  try {
    let destinations = await Destination.find().populate(
      "category",
      "categoryname"
    );

    if (!destinations || destinations.length === 0) {
      return res.status(200).json({
        message: "No destination found",
        destination: [],
      });
    }

    // Add full image URL with your upload folder
    const host = `${req.protocol}://${req.get("host")}`;

    destinations = destinations.map((item) => ({
      ...item._doc,
      image: item.image ? `${host}/uploads/${item.image}` : null,
    }));

    res.status(200).json({
      message: "Destinations fetched successfully",
      destination: destinations,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

exports.updateDestination = async (req, res) => {
  try {
    const { id } = req.params;
// currentPrice, offeredPrice
    const { name, state, category, description,  } =
      req.body;

    // Convert boolean only if present
    let isAvailable;
    if (req.body.isAvailable !== undefined) {
      isAvailable =
        req.body.isAvailable === "true" || req.body.isAvailable === true;
    } else {
      // If not present in request, keep old value
      const oldData = await Destination.findById(id);
      isAvailable = oldData.isAvailable;
    }

    const updateData = {
      name,
      state,
      category,
      description,
      // currentPrice,
      // offeredPrice,
      isAvailable,
    };

    if (req.file) {
      updateData.image = req.file.filename;
    }

    let destination = await Destination.findByIdAndUpdate(id, updateData, {
      new: true,
    });

    if (!destination) {
      return res.status(404).json({ message: "Destination not found" });
    }

    const host = `${req.protocol}://${req.get("host")}`;
    destination = destination.toObject();
    if (destination.image) {
      destination.image = `${host}/uploads/${destination.image}`;
    }

    res.status(200).json({
      message: "Destination updated successfully",
      destination,
    });
  } catch (error) {
    console.error("Update error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.updateDestinationAvalability = async (req, res) => {
  try {
    const updateAvailability = req.params.id;
    let isAvailable =
      req.body.isAvailable === "true" || req.body.isAvailable === true
        ? true
        : false;

      let destination = await Destination.findByIdAndUpdate(
        updateAvailability,
        { isAvailable:isAvailable },
        { new: true }
      )

      if (!destination) {
         return res.status(404).send({ message: "Destination not updated" });
      }
      res.send({
        message: "Destination availability updated successfully",
        destination,
      });
  } catch (error) {
    console.error("Availability update error:", error);
    res.status(500).json({ message: "Internal server error" });
  }

};

exports.deleteDestination = async (req, res) => {
  try {
    let { id } = req.params;
    const deleted = await Destination.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).send({ message: "Destination not found" });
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
