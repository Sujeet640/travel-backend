let express= require("express");
const { addCategory, getAllCategory, deleteCategory, updateAvailability, updateCategory } = require("../../controllers/admin/categoryController");

let category = express.Router();

category.post('/add-category', addCategory)
category.get('/view-category', getAllCategory)
category.delete('/delete-category/:id', deleteCategory)
category.put('/update-category-availablity/:id', updateAvailability)
category.put('/update-category/:id',updateCategory)

module.exports = category;