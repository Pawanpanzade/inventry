 import axios from 'axios';
 import React, { useEffect, useState } from 'react'
 
 
 const Products = () => {
    const [openModel, setOpenModel] = useState(false);
    const [editProduct, setEditProduct] = useState(null);
    const [categories, setCategories] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]); 
    const [searchQuery, setSearchQuery] = useState('');
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        price: "",
        stock: "",
        categoryId: "",
        supplierId: "",
    });

    const fetchProducts = async () => {
         try {
      const response = await axios.get("http://localhost:3000/api/products", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("pos-token")}`,
        },
        
      });

      if(response.data.success){
        setSuppliers(response.data.suppliers || []);
        setCategories(response.data.categories || []);
        setProducts(response.data.products || []);
        setFilteredProducts(response.data.products || []);
      } else {
        console.error("error fetching products:", response.data.message);
        alert("Error fetching products. Please try again");
      }
    } catch (error) {
      console.error(error);
     
    }
    }

    useEffect(() => {
        fetchProducts();

    }, []);

    const handleChange = (e) => {
        const {name, value} = e.target;
        setFormData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };

    const handleEdit = (product) => {
        setOpenModel(true);
        setEditProduct(product._id);
        setFormData({
            name: product.name,
            description: product.description,
            price: product.price,
            stock: product.stock,
            categoryId: product.categoryId._id,
            supplierId: product.supplierId._id,
        });
    };

    const handleDelete = async (id) => {
      const confirmDelete = window.confirm("Are you sure you want to delete this product?");
      if (confirmDelete) {
        try {
          const response = await axios.delete(`http://localhost:3000/api/products/${id}`, {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("pos-token")}`,
            },
          });
          if (response.data.success) {
            alert("Product deleted successfully");
            fetchProducts();
          } else {
            alert("Failed to delete product. Please try again.");
          }
    } catch (error) {
          alert("Error deleting product. Please try again.");
        }
      }
    } 

    const closeModel = () => {
        setOpenModel(false);
        setEditProduct(null);
        setFormData({
            name: "",
            description: "",
            price: "",
            stock: "",
            categoryId: "",
        })
    };

     const handleSubmit = async (e) => {
    e.preventDefault();

    if(editProduct) {
        try{
            const response = await axios.put(
                `http://localhost:3000/api/products/${editProduct}`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("pos-token")}`,
                    },
                }
            );

            if (response.data.success) {
                alert("Product updated Successfully !");
                fetchProducts();
                setOpenModel(false);
                setEditProduct(null);
                setFormData({
                    name: "",
                    description: "",
                    price: "",
                    stock: "",
                    categoryId: "",
                });
            } else {
                alert("Error updating Product. Please try again.");
            }
        } catch (error) {
            alert("Error updating Product. Please try again");
        }
        return;
    } else {
    try {
        console.log("Sending formData:", formData);
     
        const response = await axios.post(
          "http://localhost:3000/api/products/add",
          formData,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("pos-token")}`,
            },
          }
        );
        

      if (response.data.success) {
        fetchProducts();
        alert("Product added successfully");
        setOpenModel(false);
        setFormData({ 
                name: "",
                description: "",
                price: "",
                stock: "",
                categoryId: "",
                supplierId: "",
        });
        
        // fetchSuppliers();
      } else {
        alert("Failed to add product");
      }
    } catch (error) {
      alert("Error: " + (error.response?.data?.message || "An error occurred while adding the product"));
    }
}
  };

  const handleSearch = (e) => {
    const q = e.target.value || '';
    setSearchQuery(q);
  };

  useEffect(() => {
    const q = (searchQuery || '').trim();
    if (!q) {
      setFilteredProducts(products);
      return;
    }
    const lower = q.toLowerCase();
    setFilteredProducts(
      products.filter((product) => {
        const categoryName = product?.categoryId?.categoryName || '';
        const supplierName = product?.supplierId?.name || '';
        return (
          (product.name || '').toString().toLowerCase().includes(lower) ||
          (product.description || '').toString().toLowerCase().includes(lower) ||
          (product.price || '').toString().toLowerCase().includes(lower) ||
          (product.stock || '').toString().toLowerCase().includes(lower) ||
          categoryName.toLowerCase().includes(lower) ||
          supplierName.toLowerCase().includes(lower)
        );
      })
    );
  }, [products, searchQuery]);
 

    
   return (
     <div className="w-full h-full flex flex-col gap-6 bg-[#e8f5ff] p-6 rounded-lg shadow-inner">
        <h1 className="text-3xl font-bold text-[#0b5394]">Product Management</h1>

      <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow">
        <input
          type="text"
          placeholder="Search product..."
          className="border border-sky-300 p-2 bg-white rounded-md px-4 w-60 focus:ring focus:ring-sky-300"
          onChange={handleSearch}
        />
        <button
          className="px-5 py-2 bg-sky-500 text-white rounded-md hover:bg-sky-600 transition font-semibold"
          onClick={() => setOpenModel(true)}
        >
          Add Product
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full border-collapse">
                  <thead className="bg-sky-200">
                    <tr>
                      <th className="p-3 border">S NO</th>
                      <th className="p-3 border">Product Name</th>
                      <th className="p-3 border">Category Name</th>
                      <th className="p-3 border">Supplier Name</th>
                      <th className="p-3 border">Price</th>
                         <th className="p-3 border">Stock</th>
                      <th className="p-3 border">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts && filteredProducts.length > 0 ? (
                      filteredProducts.map((product, index) => (
                        <tr key={product._id} className="hover:bg-sky-50">
                        <td className="p-3 border">{index + 1}</td>
                        <td className="p-3 border">{product.name}</td>
                        <td className="p-3 border">{product.categoryId.categoryName}</td>
                        <td className="p-3 border">{product.supplierId.name}</td>
                        <td className="p-3 border">{product.price}</td>
                        <td className="p-3 border">
                            <span className='px-2 py-1 rounded-full font-semibold'>
                                {product.stock == 0 ? (
                                    <span className='bg-red-100 text-red-500 px-2 py-1 rounded-full'>{product.stock}</span>
                                ) : product.stock < 5 ? (
                                    <span className='bg-yellow-100 text-yellow-600 px-2 py-1 rounded-full'>{product.stock}</span>
                                ) : (<span className='bg-green-100 text-green-500 px-2 py-1 rounded-full'>{product.stock}</span>)}
                            </span>
                        </td>
                        <td className="p-3 border space-x-2 text-center">
                          <button
                            className="px-3 py-1 bg-sky-500 text-white rounded hover:bg-sky-600"
                            onClick={() => handleEdit(product)}
                          >
                            Edit
                          </button>
                          <button
                            className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                            onClick={async () => handleDelete(product._id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="7" className="p-3 border text-center text-gray-500">
                          No products found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
                
              </div>

      {openModel && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center">
          <div className="bg-white p-6 rounded-lg shadow-xl w-96 relative border border-sky-200">
            <h1 className="text-2xl font-bold text-[#0b5394] mb-4 text-center">
              Add Product
            </h1>

            <button
              className="absolute top-2 right-3 font-bold text-gray-400 hover:text-black"
              onClick={closeModel}
            >
              ✕
            </button>

            <form className="flex flex-col gap-4 mt-4" onSubmit={handleSubmit} >
              <input
                type="text"
                name="name"
                placeholder="Product Name"
                value={formData.name}
                onChange={handleChange}
                className="border border-sky-300 p-2 rounded focus:ring focus:ring-sky-200"
              />
              <input
                type="text"
                name="description"
                 placeholder="Description"
                value={formData.description}
                onChange={handleChange}
                className="border border-sky-300 p-2 rounded focus:ring focus:ring-sky-200"
              />
              <input
                type="number"
                name="price"
                placeholder="Enter Price"
                value={formData.price}
                onChange={handleChange}
                className="border border-sky-300 p-2 rounded focus:ring focus:ring-sky-200"
              />
              <input
                type="number"
                name="stock"
                placeholder="Enter Stock"
                value={formData.stock}
                onChange={handleChange}
                className="border border-sky-300 p-2 rounded focus:ring focus:ring-sky-200"
              />

              <div className='w-full border'>
                <select name="categoryId" className='w-full p-2' value={formData.categoryId} onChange={handleChange}>
                    <option value="">Select Category</option>
                     {
                        categories && categories.map((category) => (
                            <option key={category._id} value={category._id}
                            >
                                {category.categoryName}
                            </option>
                        ))
                    }
                </select>
              </div>

               <div className='w-full border'>
                <select name="supplierId" className='w-full p-2' value={formData.supplierId} onChange={handleChange}>
                    <option value="">Select Supplier</option>
                    {suppliers && suppliers.map((supplier) => (
                        <option key={supplier._id} value={supplier._id}>
                            {supplier.name}
                        </option>
                    ))}

                </select>
              </div>

              <div className='flex space-x-2'>
                <button
                type='submit'
                className='w-full mt-2 rounded-md bg-green-500 text-white p-3 cursor-pointer'>
                    {editProduct ? "Save Changes" : "Add Product"}
                </button>

                <button
                type="button"
                className="mt-2 bg-sky-500 text-white w-full py-2 rounded font-semibold hover:bg-sky-600"
                onClick={closeModel}
              >
                Cancel
              </button>

              </div>
            </form>
          </div>
        </div>
      )} 

     </div>
   )
 }
 
 export default Products