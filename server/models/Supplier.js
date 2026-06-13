import mongoose from "mongoose";

const supplierSchema = new mongoose.Schema( {
    name: { type: String, required: true},
    email: { type: String, required: true},
    number: { type: String, required: true},
    address: { type: String, required: true},
    invoiceNumber: { type: String, unique: true, sparse: true },
    invoiceDate: { type: Date },
    invoiceTime: { type: String },
    createdAt: { type: Date, default: Date.now},

});

const SupplierModel = mongoose.models.Supplier || mongoose.model("Supplier", supplierSchema);
export default SupplierModel;