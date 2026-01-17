let express = require("express");
let multer = require("multer");
let path = require("path");
let fs = require("fs");
const { addDestination, viewDestination, updateDestination, deleteDestination, updateDestinationAvalability,  } = require("../../controllers/admin/destinationController");

let destinations = express.Router();

// Correct uploads path (inside project)
const uploadPath = path.join(__dirname, "../../uploads");

// Auto-create folder if missing
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
  console.log("📁 uploads folder created");
}

// Storage engine
let storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadPath); // ✅ correct path
  },
  filename: function (req, file, cb) {
    const uniqueName =
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9) +
      path.extname(file.originalname);

    cb(null, uniqueName); // save with new filename
  },
});

// Multer instance
const upload = multer({ storage });

// Route
destinations.post("/add-destination", upload.single("image"), addDestination);
destinations.get('/view-destination',viewDestination)
destinations.put('/update-destination/:id' , upload.single("image"),updateDestination)
destinations.delete('/delete-destination/:id' ,deleteDestination)
destinations.put('/update-destination-availability/:id', updateDestinationAvalability)

module.exports = destinations;
