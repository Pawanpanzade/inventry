import React, { useEffect, useState } from "react";
import axios from "axios";


const Categories = () => {
  const [categoryName, setCategoryName] = useState("");
  const [categoryDescription, setCategoryDescription] = useState("");
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editCategory, setEditCategory] = useState(null);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const response = await axios.get("http://localhost:3000/api/category", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("pos-token")}`,
        },
      });

      if (response.data.success) {
        setCategories(response.data.categories || []);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!categoryName.trim() || !categoryDescription.trim()) {
      alert("All fields are required");
      return;
    }

    try {
      const url = editCategory
        ? `http://localhost:3000/api/category/${editCategory}`
        : "http://localhost:3000/api/category/add";

      const method = editCategory ? axios.put : axios.post;

      const response = await method(
        url,
        { categoryName, categoryDescription },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("pos-token")}`,
          },
        }
      );

      if (response.data.success) {
       setCategoryName("");
        setCategoryDescription("");
       alert("Category Added Successfully")
        fetchCategories();
      }
    } catch (error) {
      alert("Error adding category");
    }
  };

  const handleEdit = (category) => {
    setEditCategory(category._id);
    setCategoryName(category.categoryName);
    setCategoryDescription(category.categoryDescription);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this category?")) return;

    try {
      const response = await axios.delete(
        `http://localhost:3000/api/category/${id}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("pos-token")}`,
          },
        }
      );

      if (response.data.success) {
        alert("Category deleted");
        fetchCategories();
      }
    } catch (error) {
      alert("Delete failed");
    }
  };

  const handleCancel = () => {
    setEditCategory(null);
    setCategoryName("");
    setCategoryDescription("");
  };

  if (loading) return <div className="p-6 text-sky-600">Loading...</div>;

  return (
    <div className="p-6 bg-sky-50 min-h-screen">
      <h1 className="text-2xl font-bold text-sky-700 mb-6">
        Category Management
      </h1>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Form */}
        <div className="lg:w-1/3">
          <div className="bg-white rounded-xl shadow-md p-6 border border-sky-100">
            <h2 className="text-lg font-semibold text-sky-700 mb-4 text-center">
              {editCategory ? "Edit Category" : "Add Category"}
            </h2>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="Category Name"
                className="w-full rounded-lg border border-sky-200 px-4 py-2 focus:outline-none focus:ring-4 focus:ring-sky-300/40"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
              />

              <textarea 
              type="text"
                placeholder="Category Description"
                className="w-full rounded-lg border border-sky-200 px-4 py-2 focus:outline-none focus:ring-4 focus:ring-sky-300/40"
                value={categoryDescription}
                onChange={(e) => setCategoryDescription(e.target.value)}>
                
                
          
              </textarea>

             

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="w-full rounded-lg bg-sky-600 text-white py-2 font-semibold hover:bg-sky-700 transition"
                >
                  {editCategory ? "Save Changes" : "Add Category"}
                </button>

                <button
                  type="button"
                  onClick={handleCancel}
                  className="w-full rounded-lg bg-slate-200 text-slate-700 py-2 font-semibold hover:bg-slate-300 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Table */}
        <div className="lg:w-2/3">
          <div className="bg-white rounded-xl shadow-md p-6 border border-sky-100">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-sky-100 text-sky-700">
                  <th className="p-3 text-left">Category Name</th>
                  <th className="p-3 text-left">Description</th>
                  <th className="p-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr
                    key={category._id}
                    className="border-b hover:bg-sky-50"
                  >
                    <td className="p-3">{category.categoryName}</td>
                    <td className="p-3">{category.categoryDescription}</td>
                    <td className="p-3 flex gap-2 justify-center">
                      <button
                        onClick={() => handleEdit(category)}
                        className="px-3 py-1 rounded-md bg-sky-500 text-white hover:bg-sky-600"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(category._id)}
                        className="px-3 py-1 rounded-md bg-red-500 text-white hover:bg-red-600"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Categories;
