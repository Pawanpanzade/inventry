import React, { useState, useEffect } from "react";
import axios from "axios";

const CustomerProducts = () => {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [openModel, setOpenModel] = useState(false);
  const [orderData, setOrderData] = useState({
    productId: "",
    quantity: 1,
    total: 0,
    stock: 0,
    price: 0,
  })

  const fetchProducts = async () => {
    try {
      const response = await axios.get("http://localhost:3000/api/products", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("pos-token")}`,
        },
      });

      if (response.data.success) {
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
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSearch = (e) => {
    setFilteredProducts(
      products.filter((product) =>
        product.name.toLowerCase().includes(e.target.value.toLowerCase())
      )
    );
  };

  const handleChangeCategory = (e) => {
    const value = e.target.value;
    if (!value) {
      setFilteredProducts(products);
      return;
    }

    setFilteredProducts(
      products.filter((product) => {
        const catId = product.categoryId
          ? product.categoryId._id || product.categoryId
          : product.category
          ? product.category._id || product.category
          : null;
        return String(catId) === String(value);
      })
    );
  };

  const handleOrderChange = (product) => {
    // Prevent opening order modal if product is out of stock
    if (product.stock === 0) {
      alert("Product is out of stock");
      return;
    }

    setOrderData({
      productId: product._id,
      quantity: 1,
      total: product.price,
      stock: product.stock,
      price: product.price,
    });
    setOpenModel(true);
  }

  const closeModel = () => {
    setOpenModel(false);
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Prevent submitting orders for out-of-stock products
    if (orderData.stock === 0) {
      alert("Cannot place order: product is out of stock");
      return;
    }
    try {
      const response = await axios.post("http://localhost:3000/api/orders/add", orderData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("pos-token")}`,
        },
      });

      if (response.data.success) {
        setOpenModel(false);
        alert("Order placed successfully");
        setOrderData({
          productId: "",
          quantity: 1,
          total: 0,
          stock: 0,
          price: 0,
        })
      } else {
        console.error("error placing order:", response.data.message);
        alert("Error placing order. Please try again");
      }

    } catch (error) {
      console.error(error);
      alert("Error placing order. Please try again");
    }
  }

  const IncreaseQuantity = (e) => {
    if(e.target.value > orderData.stock){
        alert("Not enough stock available");
    } else {
      setOrderData((prev ) => ({
        ...prev,
        quantity: parseInt(e.target.value),
        total: parseInt(e.target.value) * parseInt(orderData.price),
      }))
    }
  }



  return (
    <div>
      <div className="py-4 px-6">
        <h2 className="font-bold text-xl">Products</h2>
      </div>

      <div className="py-4 px-6 flex justify-between items-center border-b border-sky-200">
        <div>
            <select name="category" id="" className="bg-white border p-1 rounded" onChange={handleChangeCategory}>
                <option value="">Select Category</option>
                {categories.map((category, index) => (
                    <option key={category._id} value={category._id}>{category.categoryName}</option>
                ))}
            </select>
        </div>
        <div>
          <input
            type="text"
            placeholder="Search product..."
            className="border border-sky-300 p-2 bg-white rounded-md px-4 w-60 focus:ring focus:ring-sky-300"
            onChange={handleSearch}
          />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full border-collapse">
          <thead className="bg-sky-200">
            <tr>
              <th className="p-3 border">S NO</th>
              <th className="p-3 border">Product Name</th>
              <th className="p-3 border">Category Name</th>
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
                  <td className="p-3 border">
                    {product.categoryId.categoryName}
                  </td>
                  <td className="p-3 border">{product.price}</td>
                  <td className="p-3 border">
                    <span className="px-2 py-1 rounded-full font-semibold">
                      {product.stock == 0 ? (
                        <span className="bg-red-100 text-red-500 px-2 py-1 rounded-full">
                          {product.stock}
                        </span>
                      ) : product.stock < 5 ? (
                        <span className="bg-yellow-100 text-yellow-600 px-2 py-1 rounded-full">
                          {product.stock}
                        </span>
                      ) : (
                        <span className="bg-green-100 text-green-500 px-2 py-1 rounded-full">
                          {product.stock}
                        </span>
                      )}
                    </span>
                  </td>
                  <td className="p-3 border space-x-2 text-center">
                    {product.stock === 0 ? (
                      <button
                        disabled
                        className="px-3 py-1 bg-gray-300 text-gray-600 rounded cursor-not-allowed"
                      >
                        Out of stock
                      </button>
                    ) : (
                      <button
                        onClick={() => handleOrderChange(product)}
                        className="px-3 py-1 bg-sky-500 text-white rounded hover:bg-sky-600"
                      >
                        Order
                      </button>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="7"
                  className="p-3 border text-center text-gray-500"
                >
                  No products found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

       {openModel && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
          <div className="bg-white p-8 rounded-lg shadow-2xl w-full max-w-md relative border border-sky-200">
            <button
              className="absolute top-4 right-4 text-2xl font-bold text-gray-400 hover:text-gray-600"
              onClick={closeModel}
            >
              ✕
            </button>

            <h1 className="text-3xl font-bold text-sky-600 mb-6 text-center">
              Place Order
            </h1>

            <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Product ID</label>
                <input
                  type="text"
                  value={orderData.productId}
                  disabled
                  className="w-full border border-gray-300 p-3 rounded bg-gray-100 text-gray-600"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Unit Price</label>
                <input
                  type="number"
                  value={orderData.price}
                  disabled
                  className="w-full border border-gray-300 p-3 rounded bg-gray-100 text-gray-600"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Quantity (Available: {orderData.stock})</label>
                <input
                  type="number"
                  name="quantity"
                  value={orderData.quantity}
                  min={1}
                  max={orderData.stock}
                  onChange={IncreaseQuantity}
                  className="w-full border border-sky-300 p-3 rounded focus:ring-2 focus:ring-sky-400 outline-none"
                />
              </div>

              <div className="bg-sky-50 p-4 rounded-lg border border-sky-200">
                <p className="text-sm text-gray-600">Total Price</p>
                <p className="text-3xl font-bold text-sky-600">
                  ₹ {(orderData.quantity * orderData.price).toFixed(2)}
                </p>
              </div>

              <div className='flex gap-3'>
                <button
                  type='submit'
                  className='w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-4 rounded-lg transition duration-200'
                >
                  Place Order
                </button>

                <button
                  type="button"
                  className="w-full bg-gray-400 hover:bg-gray-500 text-white font-bold py-3 px-4 rounded-lg transition duration-200"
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
  );
}

export default CustomerProducts;
