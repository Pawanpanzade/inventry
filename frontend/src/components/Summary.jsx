import { useEffect, useState } from "react";
import axios from "axios";

const Summary = () => {
  const [dashboardData, setDashboardData] = useState({
    totalProducts: 0,
    totalStock: 0,
    ordersToday: 0,
    revenue: 0,
    outOfStock: [],
    highestSaleproduct: null,
    lowStock: [],
  });
  const [loading, setLoading] = useState(false);

  const getCategoryName = (product) =>
    product?.categoryName || product?.categoryId?.name || product?.category?.name || "Uncategorized";

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await axios.get("http://localhost:3000/api/dashboard", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("pos-token")}`,
        },
      });
      setDashboardData(response.data);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-t-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-5">
      <h2 className="text-3xl font-bold">Dashboard</h2>

      <div className="my-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col items-center justify-center rounded-lg bg-blue-500 p-4 text-white shadow-md">
          <p className="text-lg font-semibold">Total Products</p>
          <p className="text-2xl font-bold">{dashboardData.totalProducts}</p>
        </div>
        <div className="flex flex-col items-center justify-center rounded-lg bg-blue-500 p-4 text-white shadow-md">
          <p className="text-lg font-semibold">Total Stock</p>
          <p className="text-2xl font-bold">{dashboardData.totalStock}</p>
        </div>
        <div className="flex flex-col items-center justify-center rounded-lg bg-blue-500 p-4 text-white shadow-md">
          <p className="text-lg font-semibold">Orders Today</p>
          <p className="text-2xl font-bold">{dashboardData.ordersToday}</p>
        </div>
        <div className="flex flex-col items-center justify-center rounded-lg bg-blue-500 p-4 text-white shadow-md">
          <p className="text-lg font-semibold">Revenue</p>
          <p className="text-2xl font-bold">{dashboardData.revenue}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-lg bg-white p-4 shadow-md">
          <h3 className="mb-3 text-xl font-semibold text-gray-800">
            Out of Stock Products
          </h3>

          {dashboardData.outOfStock.length > 0 ? (
            <ul className="space-y-2">
              {dashboardData.outOfStock.map((product, index) => (
                <li key={index} className="text-gray-600">
                  {product.name} <span className="text-gray-400">({getCategoryName(product)})</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500">No products out of stock.</p>
          )}
        </div>

        <div className="rounded-lg bg-white p-4 shadow-md">
          <h3 className="mb-3 text-xl font-semibold text-gray-800">
            Highest Sale Product
          </h3>
          {dashboardData.highestSaleproduct ? (
            <div className="text-gray-600">
              <div>
                <span className="font-semibold">Name:</span> {dashboardData.highestSaleproduct.name}
              </div>
              <div>
                <span className="font-semibold">Category:</span> {getCategoryName(dashboardData.highestSaleproduct)}
              </div>
              <div>
                <span className="font-semibold">Total Units Sold:</span> {dashboardData.highestSaleproduct.totalUnitsSold}
              </div>
            </div>
          ) : (
            <p className="text-gray-500">No sales data available.</p>
          )}
        </div>

        <div className="rounded-lg bg-white p-4 shadow-md">
          <h3 className="mb-3 text-xl font-semibold text-gray-800">
            Low Stock Products
          </h3>
          {dashboardData.lowStock.length > 0 ? (
            <ul className="space-y-2">
              {dashboardData.lowStock.map((product, index) => (
                <li key={index} className="text-gray-600">
                  {product.name} - {product.stock} left{' '}
                  <span className="text-gray-400">({getCategoryName(product)})</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500">No products with low stock.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Summary;
