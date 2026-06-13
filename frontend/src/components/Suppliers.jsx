import axios from "axios";
import React, { useEffect, useState } from "react";

const Suppliers = () => {
  const [addEditModel, setAddEditModel] = useState(null);
  const [editingSupplierId, setEditingSupplierId] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    number: "",
    address: "",
    invoiceNumber: "",
    invoiceDate: "",
    invoiceTime: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const [loading, setLoading] = useState(false);
  const [suppliers, setSuppliers] = useState([]);
  const [filteredSuppliers, setFilteredSuppliers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchSuppliers = async () => {
    setLoading(true);
    try {
      const response = await axios.get("http://localhost:3000/api/supplier", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("pos-token")}`,
        },
      });

      if (response.data.success) {
        setSuppliers(response.data.suppliers || []);
        setFilteredSuppliers(response.data.suppliers);
      }
    } catch (error) {
      console.error(error);
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  // keep filtered list in sync when suppliers load or when searchQuery changes
  useEffect(() => {
    const q = (searchQuery || '').trim();
    if (!q) {
      setFilteredSuppliers(suppliers);
      return;
    }
    const lower = q.toLowerCase();
    setFilteredSuppliers(
      suppliers.filter((supplier) =>
        (supplier.name || '').toLowerCase().includes(lower) ||
        (supplier.email || '').toLowerCase().includes(lower) ||
        (supplier.number || '').toLowerCase().includes(lower) ||
        (supplier.address || '').toLowerCase().includes(lower)
      )
    );
  }, [suppliers, searchQuery]);

  const generateCurrentDateTime = () => {
    const now = new Date();
    const date = now.toISOString().split('T')[0];
    const time = now.toTimeString().slice(0, 5); // HH:MM format
    return { date, time };
  };

  const handleEdit = (supplier) => {
    setFormData({
      name: supplier.name,
      email: supplier.email,
      number: supplier.number,
      address: supplier.address,
      invoiceNumber: supplier.invoiceNumber || "",
      invoiceDate: supplier.invoiceDate ? supplier.invoiceDate.split('T')[0] : "",
      invoiceTime: supplier.invoiceTime || "",
    });

    setEditingSupplierId(supplier._id);
    setAddEditModel(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!formData.name.trim() || !formData.email.trim() || !formData.number.trim() || !formData.address.trim()) {
        alert("All fields are required");
        return;
      }
      let response;
      if (editingSupplierId) {
        response = await axios.put(
          `http://localhost:3000/api/supplier/${editingSupplierId}`,
          formData,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("pos-token")}`,
            },
          }
        );
      } else {
        response = await axios.post(
          "http://localhost:3000/api/supplier/add",
          formData,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("pos-token")}`,
            },
          }
        );
      }

      if (response.data.success) {
        alert(editingSupplierId ? "Supplier updated successfully" : "Supplier added successfully");
        setFormData({ name: "", email: "", number: "", address: "", invoiceNumber: "", invoiceDate: "", invoiceTime: "" });
        setAddEditModel(null);
        setEditingSupplierId(null);
        fetchSuppliers();
      } else {
        alert(response.data.message || "Failed to save supplier");
      }
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "An error occurred while adding the supplier");
    }
  };

  const handleSearch = (e) => {
    const q = (e.target.value || '');
    setSearchQuery(q);
    const trimmed = q.trim();
    if (!trimmed) {
      setFilteredSuppliers(suppliers);
      return;
    }
    const lower = trimmed.toLowerCase();
    setFilteredSuppliers(
      suppliers.filter((supplier) =>
        (supplier.name || '').toLowerCase().includes(lower) ||
        (supplier.email || '').toLowerCase().includes(lower) ||
        (supplier.number || '').toLowerCase().includes(lower) ||
        (supplier.address || '').toLowerCase().includes(lower)
      )
    );
  };

  return (
    <div className="w-full h-full flex flex-col gap-6 bg-[#e8f5ff] p-6 rounded-lg shadow-inner">

      <h1 className="text-3xl font-bold text-[#0b5394]">Supplier Management</h1>

      <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow">
        <input
          type="text"
          placeholder="Search supplier..."
          className="border border-sky-300 p-2 bg-white rounded-md px-4 w-60 focus:ring focus:ring-sky-300"
          value={searchQuery}
          onChange={handleSearch}
        />
        <button
          className="px-5 py-2 bg-sky-500 text-white rounded-md hover:bg-sky-600 transition font-semibold"
          onClick={() => {
            const { date, time } = generateCurrentDateTime();
            setFormData({ name: "", email: "", number: "", address: "", invoiceNumber: "", invoiceDate: date, invoiceTime: time });
            setEditingSupplierId(null);
            setAddEditModel(true);
          }}
        >
          Add Supplier
        </button>
      </div>

      {loading ? (
        <div>Loading....</div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full border-collapse">
            <thead className="bg-sky-200">
              <tr>
                <th className="p-3 border">S NO</th>
                <th className="p-3 border">Supplier Name</th>
                <th className="p-3 border">Email</th>
                <th className="p-3 border">Phone</th>
                <th className="p-3 border">Address</th>
                <th className="p-3 border">Invoice Number</th>
                <th className="p-3 border">Invoice Date</th>
                <th className="p-3 border">Invoice Time</th>
                <th className="p-3 border">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredSuppliers.map((supplier, index) => (
                <tr key={supplier._id} className="hover:bg-sky-50">
                  <td className="p-3 border">{index + 1}</td>
                  <td className="p-3 border">{supplier.name}</td>
                  <td className="p-3 border">{supplier.email}</td>
                  <td className="p-3 border">{supplier.number}</td>
                  <td className="p-3 border">{supplier.address}</td>
                  <td className="p-3 border">{supplier.invoiceNumber || '-'}</td>
                  <td className="p-3 border">{supplier.invoiceDate ? new Date(supplier.invoiceDate).toLocaleDateString() : '-'}</td>
                  <td className="p-3 border">{supplier.invoiceTime || '-'}</td>
                  <td className="p-3 border space-x-2 text-center">
                    <button
                      className="px-3 py-1 bg-sky-500 text-white rounded hover:bg-sky-600"
                      onClick={() => handleEdit(supplier)}
                    >
                      Edit
                    </button>
                    <button
                      className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                      onClick={async () => {
                        if (window.confirm("Are you sure you want to delete this supplier?")) {
                          try {
                            const res = await axios.delete(
                              `http://localhost:3000/api/supplier/${supplier._id}`,
                              { headers: { Authorization: `Bearer ${localStorage.getItem("pos-token")}` } }
                            );
                            if (res.data.success) {
                              alert("Supplier deleted successfully");
                              fetchSuppliers();
                            } else {
                              alert(res.data.message || "Failed to delete supplier");
                            }
                          } catch (err) {
                            console.error(err);
                            alert(err.response?.data?.message || "Error deleting supplier");
                          }
                        }
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredSuppliers.length === 0 && (
            <div className="p-4 text-center text-gray-600">No records found</div>
          )}
        </div>
      )}

      {addEditModel && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center">
          <div className="bg-white p-6 rounded-lg shadow-xl w-96 relative border border-sky-200">
            <h1 className="text-2xl font-bold text-[#0b5394] mb-4 text-center">
              {editingSupplierId ? "Edit Supplier" : "Add Supplier"}
            </h1>

            <button
              className="absolute top-2 right-3 font-bold text-gray-400 hover:text-black"
              onClick={() => {
                setAddEditModel(null);
                setEditingSupplierId(null);
              }}
            >
              ✕
            </button>

            <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
              <input
                type="text"
                name="name"
                value={formData.name}
                placeholder="Supplier Name"
                onChange={handleChange}
                className="border border-sky-300 p-2 rounded focus:ring focus:ring-sky-200"
              />
              <input
                type="email"
                name="email"
                value={formData.email}
                placeholder="Email"
                onChange={handleChange}
                className="border border-sky-300 p-2 rounded focus:ring focus:ring-sky-200"
              />
              <input
                type="tel"
                name="number"
                value={formData.number}
                placeholder="Phone Number"
                onChange={handleChange}
                className="border border-sky-300 p-2 rounded focus:ring focus:ring-sky-200"
              />
              <input
                type="text"
                name="address"
                value={formData.address}
                placeholder="Address"
                onChange={handleChange}
                className="border border-sky-300 p-2 rounded focus:ring focus:ring-sky-200"
              />
              <input
                type="text"
                name="invoiceNumber"
                value={formData.invoiceNumber}
                placeholder="Invoice Number"
                onChange={handleChange}
                className="border border-sky-300 p-2 rounded focus:ring focus:ring-sky-200"
              />
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Invoice Date (Auto-generated)</label>
                <input
                  type="date"
                  name="invoiceDate"
                  value={formData.invoiceDate}
                  readOnly
                  className="border border-sky-300 p-2 rounded bg-gray-100 text-gray-600 cursor-not-allowed w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Invoice Time (Auto-generated)</label>
                <input
                  type="time"
                  name="invoiceTime"
                  value={formData.invoiceTime}
                  readOnly
                  className="border border-sky-300 p-2 rounded bg-gray-100 text-gray-600 cursor-not-allowed w-full"
                />
              </div>

              <button
                type="submit"
                className="mt-2 bg-sky-500 text-white w-full py-2 rounded font-semibold hover:bg-sky-600"
              >
                {editingSupplierId ? "Update Supplier" : "Add Supplier"}
              </button>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Suppliers;
