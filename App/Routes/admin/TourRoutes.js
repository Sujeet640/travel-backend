let express = require("express");
const { addTour, viewTour, updateAvailabilityTours, deleteTour, updateTours } = require("../../controllers/admin/TourController");
const multer = require("multer");
const path = require("path");
const fs = require("fs")

let tours = express.Router();

// Correct uploads path (inside project)
const uploadPath = path.join(__dirname, "../../uploads");

// Auto-create folder if missing
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
  console.log("📁 uploads folder created");
}
// ------------------ Multer Storage --------------------
let storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadPath); 
  },
  filename: function (req, file, cb) {
    const uniqueName =
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9) +
      path.extname(file.originalname);

    cb(null, uniqueName);
  },
});

// ------------------ Multer Instance --------------------
const upload = multer({ storage });

// ------------------ Add Tour Route ---------------------
tours.post(
  "/add-tour",
  upload.fields([
    { name: "tourImage", maxCount: 1 },
    { name: "gallery", maxCount: 10 }
  ]),
  addTour
);

tours.get('/view-tour', viewTour)
tours.put('/update-availbility/:id', updateAvailabilityTours)
tours.delete('/delete-tour/:id', deleteTour)
tours.put('/update-tour/:id', upload.fields([
    { name: "tourImage", maxCount: 1 },
    { name: "gallery", maxCount: 10 }
  ]), updateTours)

module.exports = tours;
