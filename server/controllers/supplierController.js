import Supplier from '../models/Supplier.js';

const addSupplier= async (req, res) => { 
    try {
        const { name, email, number, address } = req.body;

        // Validation
        if (!name || !name.trim()) {
            return res.status(400).json({ success: false, message: "Supplier name is required" });
        }
        if (!email || !email.trim()) {
            return res.status(400).json({ success: false, message: "Email is required" });
        }
        if (!number || !number.trim()) {
            return res.status(400).json({ success: false, message: "Phone number is required" });
        }
        if (!address || !address.trim()) {
            return res.status(400).json({ success: false, message: "Address is required" });
        }

        const existingSupplier = await Supplier.findOne({ email });
        if (existingSupplier) {
            return res.status(400).json({ success: false, message: "Supplier with this email already exists" });
        }

        const newSupplier = new Supplier({ 
            name: name.trim(), 
            email: email.trim(), 
            number: number.trim(), 
            address: address.trim()
        });

        await newSupplier.save();
        return res.status(201).json({ success: true, message: "Supplier added successfully", supplier: newSupplier });
    } catch (error) {
        console.error("Error adding supplier:", error);
        if (error.code === 11000) {
            return res.status(400).json({ success: false, message: "Supplier with this email already exists" });
        }
        return res.status(500).json({ success: false, message: "Server Error" });
    }
}

const getSuppliers = async (req, res) => {
    try {
        const suppliers = await Supplier.find();
        return res.status(200).json({ success: true, suppliers });
    } catch (error) {
        console.error("Error fetching suppliers:", error);
        return res.status(500).json({ success: false, message: "Server Error in getting the suppliers" });
    }
}


const updateSupplier = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, number, address } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({ success: false, message: "Supplier name is required" });
        }
        if (!email || !email.trim()) {
            return res.status(400).json({ success: false, message: "Email is required" });
        }
        if (!number || !number.trim()) {
            return res.status(400).json({ success: false, message: "Phone number is required" });
        }
        if (!address || !address.trim()) {
            return res.status(400).json({ success: false, message: "Address is required" });
        }

        const supplier = await Supplier.findById(id);
        if (!supplier) {
            return res.status(404).json({ success: false, message: "Supplier not found" });
        }

        // If email changed, ensure uniqueness
        if (email.trim() !== supplier.email) {
            const existingSupplier = await Supplier.findOne({ email: email.trim() });
            if (existingSupplier && existingSupplier._id.toString() !== id) {
                return res.status(400).json({ success: false, message: "Supplier with this email already exists" });
            }
        }

        supplier.name = name.trim();
        supplier.email = email.trim();
        supplier.number = number.trim();
        supplier.address = address.trim();

        await supplier.save();
        return res.status(200).json({ success: true, message: "Supplier updated successfully", supplier });
    } catch (error) {
        console.error("Error updating supplier:", error);
        return res.status(500).json({ success: false, message: "Server Error" });
    }
}

const deleteSupplier = async (req, res) => {
    try {
        const { id } = req.params;
        const supplier = await Supplier.findById(id);
        if (!supplier) {
            return res.status(404).json({ success: false, message: "Supplier not found" });
        }
        await Supplier.findByIdAndDelete(id);
        return res.status(200).json({ success: true, message: "Supplier deleted successfully" });
    } catch (error) {
        console.error("Error deleting supplier:", error);
        return res.status(500).json({ success: false, message: "Server Error" });
    }
}

export { addSupplier, getSuppliers, updateSupplier, deleteSupplier};