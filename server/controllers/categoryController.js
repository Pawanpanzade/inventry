import Category from '../models/Category.js';

const addCategory= async (req, res) => { 
    try {
        const { categoryName, categoryDescription } = req.body;

        // Validation
        if (!categoryName || !categoryName.trim()) {
            return res.status(400).json({ success: false, message: "Category name is required" });
        }
        if (!categoryDescription || !categoryDescription.trim()) {
            return res.status(400).json({ success: false, message: "Category description is required" });
        }

        const existingCategory = await Category.findOne({ categoryName: { $regex: `^${categoryName.trim()}$`, $options: 'i' } });
        if (existingCategory) {
            return res.status(400).json({ success: false, message: "Category already exists" });
        }

        const newCategory = new Category({ 
            categoryName: categoryName.trim(), 
            categoryDescription: categoryDescription.trim() 
        });

        await newCategory.save();
        return res.status(201).json({ success: true, message: "Category added successfully", category: newCategory });
    } catch (error) {
        console.error("Error adding category:", error);
        if (error.code === 11000) {
            return res.status(400).json({ success: false, message: "Category name already exists" });
        }
        return res.status(500).json({ success: false, message: "Server Error" });
    }
}

const getCategories = async (req, res) => {
    try {
        const categories = await Category.find();
        return res.status(200).json({ success: true, categories });
    } catch (error) {
        console.error("Error fetching categories:", error);
        return res.status(500).json({ success: false, message: "Server Error in getting the categories" });
    }
}

const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { categoryName, categoryDescription } = req.body; 
        // Validation
        const existingCategory = await Category.findById(id);
        if (!existingCategory) {
            return res.status(400).json({ success: false, message: "Category not found" });
        }
        const updatedCategory = await Category.findByIdAndUpdate(
            id,
            { categoryName, categoryDescription },
            { new: true }
        );
        return res.status(200).json({ success: true, message: "Category updated successfully", category: updatedCategory });
    } catch (error) {
        console.error("Error updating category:", error); 
        return res.status(500).json({ success: false, message: "Server Error" });
    }
}

const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const existingCategory = await Category.findById(id);
        if (!existingCategory) {
            return res.status(400).json({ success: false, message: "Category not found" });
        }
        await Category.findByIdAndDelete(id);
        return res.status(200).json({ success: true, message: "Category deleted successfully" });
    }
    catch (error) {
        console.error("Error deleting category:", error);
        return res.status(500).json({ success: false, message: "Server Error" });
    }
}


export { addCategory, getCategories, updateCategory , deleteCategory};