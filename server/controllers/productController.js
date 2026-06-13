import Supplier from '../models/Supplier.js'
import Category from '../models/Category.js';
import Product from '../models/Product.js'

const addProduct= async (req, res) => { 
    try {
        const { name, description, price, stock, categoryId, supplierId } = req.body;

        // Validation
        if (!name || !name.toString().trim()) {
            return res.status(400).json({ success: false, message: "Product name is required" });
        }
        if (!description || !description.toString().trim()) {
            return res.status(400).json({ success: false, message: "Description is required" });
        }
        if (!price || isNaN(price)) {
            return res.status(400).json({ success: false, message: "Valid price is required" });
        }
        if (!stock || isNaN(stock)) {
            return res.status(400).json({ success: false, message: "Valid stock is required" });
        }
        if (!categoryId) {
            return res.status(400).json({ success: false, message: "Category is required" });
        }
        if (!supplierId) {
            return res.status(400).json({ success: false, message: "Supplier is required" });
        }

        const newProduct = new Product({ 
            name: name.toString().trim(), 
            description: description.toString().trim(), 
            price: Number(price), 
            stock: Number(stock),
            categoryId,
            supplierId
        });

        await newProduct.save();
        return res.status(201).json({ success: true, message: "Product added successfully", product: newProduct });
    } catch (error) {
        console.error("Error adding product:", error);
        return res.status(500).json({ success: false, message: "Server Error: " + error.message });
    }
}

const getProducts = async (req, res) => {
    try {
        const products = await Product.find({isDeleted: false}).populate('categoryId').populate('supplierId');
        const suppliers = await Supplier.find();
        const categories = await Category.find();
        return res.status(200).json({ success: true,products, suppliers, categories });
    } catch (error) {
        console.error("Error fetching suppliers:", error);
        return res.status(500).json({ success: false, message: "Server Error in getting the suppliers" });
    }
}

const updateProduct = async (req, res) => {
    try{
        const {id} = req.params;
        const {name, description, price, stock, categoryId, supplierId} = req.body;

        const updateProduct = await Product.findByIdAndUpdate(id, {
            name,
            description,
            price,
            stock,
            categoryId,
            supplierId
        }, {new: true});

        if (!updateProduct) {
            return res.status(404).json({success:false, message: 'Product not found'});
    }

    return res.status(200).json({success : true,message: 'Product updated suddessfully', product: updateProduct});
} catch (error) {
    console.error('error updating product: ', error);
    return res.status(500).json({success: false, message: 'server error'});
}
}

const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const product = await Product.findById(id);
        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }
       if (existingProduct.isDeleted) {
            return res.status(400).json({ success: false, message: "Product already deleted" });
        }
        await Product.findByIdAndUpdate(id, { isDeleted: true }, { new: true });
        
        return res.status(200).json({ success: true, message: "Product deleted successfully" });
    } catch (error) {
        console.error("Error deleting product:", error);
        return res.status(500).json({ success: false, message: "Server Error" });
    }
}

export {getProducts, addProduct, updateProduct, deleteProduct};