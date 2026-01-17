const tourModel = require("../../Models/Admin/TourModel");
const mongoose = require("mongoose");
// Add Tour
exports.addTour = async (req, res) => {
  try {
    let {
      tourName,
      destination,
      duration,
      price,
      description,
      inclusinon,
      exclusion,
      isAvailable,
      itinerary,
    } = req.body;

    // ------------------ VALIDATIONS ------------------
    if (!tourName || !destination || !duration || !price) {
      return res.status(400).json({
        message: "tourName, destination, duration & price are required",
      });
    }

    // Check valid destination id
    if (!mongoose.Types.ObjectId.isValid(destination)) {
      return res.status(400).json({ message: "Invalid destination ID" });
    }

    // Convert Boolean safely
    isAvailable = String(isAvailable) === "true";

    // Parse itinerary safely
    let parsedItinerary = [];
    try {
      parsedItinerary = itinerary ? JSON.parse(itinerary) : [];
    } catch (err) {
      return res.status(400).json({ message: "Invalid itinerary JSON format" });
    }

    // ------------------ Creating New Tour ------------------
    const newTour = new tourModel({
      tourName,
      destination,
      duration,
      price,
      description,
      inclusinon :inclusinon?JSON.parse(inclusinon):[],
      exclusion : exclusion? JSON.parse(exclusion) :[] ,
      isAvailable,
      tourImage: req.files?.tourImage ? req.files.tourImage[0].filename : null,
      gallery: req.files?.gallery
        ? req.files.gallery.map((file) => file.filename)
        : [],
      itinerary: parsedItinerary,
    });

    await newTour.save();

    return res.status(201).json({
      message: "Tour added successfully",
      tour: newTour,
    });
  } catch (err) {
    console.error("Add Tour Error:", err);
    return res.status(500).json({ message: "Server error adding tour" });
  }
};

exports.viewTour = async (req, res) => {
  try {
    // Populate both destination and category
    let tours = await tourModel.find().populate({
      path: "destination",
      select: "name state image category description",
      populate: { path: "category", select: "categoryname" }, // Nested populate
    });
    if (!tours || tours.length === 0) {
      return res.status(200).json({
        message: "No Tours found",
        tours: [],
      });
    }

    const host = `${req.protocol}://${req.get("host")}`;

    // Add full image URLs
    tours = tours.map((tour) => {
      return {
        ...tour._doc,
        tourImage: tour.tourImage ? `${host}/uploads/${tour.tourImage}` : null,
        gallery: tour.gallery
          ? tour.gallery.map((img) => `${host}/uploads/${img}`)
          : [],
        destination: tour.destination
          ? {
              ...tour.destination._doc,
              image: tour.destination.image
                ? `${host}/uploads/${tour.destination.image}`
                : null,
            }
          : null,
      };
    });

    res.status(200).json({
      message: "Tours fetched successfully",
      tours,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

exports.updateAvailabilityTours = async (req, res) => {
  try {
    let update = req.params.id;
    let isAvailable =
      req.body.isAvailable === "true" || req.body.isAvailable === true
        ? true
        : false;

    let tours = await tourModel.findByIdAndUpdate(
      update,
      { isAvailable: isAvailable },
      { new: true }
    );

    if (!tours) {
      return res.status(404).send({ message: "Tour not updated" });
    }
    res.send({
      message: "Tour availability updated successfully",
      tours,
    });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

exports.deleteTour = async (req, res) => {
  try {
    let del = req.params.id;

    let deleted = await tourModel.findByIdAndDelete(del);

    if (!deleted) {
      return res.status(404).send({ message: "Tour not found" });
    }

    return res.send({
      message: "Tour deleted successfully",
      deleted,
    });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};


exports.updateTours = async (req, res) => {
  try {
    const { id } = req.params;

    // 🔥 IMPORTANT FIX
    if (req.body.itinerary) {
      req.body.itinerary = JSON.parse(req.body.itinerary);
    }

    let {
      tourName,
      destination,
      duration,
      price,
      description,
      inclusion,
      exclusion,
      itinerary,
      isAvailable,
    } = req.body;

    let oldData;
    if (isAvailable === undefined) {
      oldData = await tourModel.findById(id);
      isAvailable = oldData.isAvailable;
    } else {
      isAvailable = isAvailable === "true" || isAvailable === true;
    }

    const updateData = {
      tourName,
      destination,
      duration,
      price,
      description,
      inclusion,
      exclusion,
      itinerary,
      isAvailable,
    };

    if (req.files?.tourImage) {
      updateData.tourImage = req.files.tourImage[0].filename;
    }

    if (req.files?.gallery) {
      updateData.gallery = req.files.gallery.map(file => file.filename);
    }

    const updatedTour = await tourModel.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedTour) {
      return res.status(404).json({ message: "Tour not found" });
    }

    res.status(200).json({
      success: true,
      message: "Tour updated successfully",
      data: updatedTour,
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

