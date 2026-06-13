import React, { useEffect } from "react";
import axios from "axios";

const Orders = () => {
    const [orders, setOrders] = React.useState([]);


     const  fetchOrders = async () => {
             try {
          const response = await axios.get("http://localhost:3000/api/orders", {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("pos-token")}`,
            },
            
          });
    
          if(response.data.success){
            setOrders(response.data.orders);
          } else {
            console.error("error fetching Orders:");
            alert("Error fetching Orders. Please try again");
          }
        } catch (error) {
          console.error(error);
         
        }
        }

        useEffect(() => {
            fetchOrders();
        }, []);
    
    return(
        <div className="w-full h-full flex flex-col gap-6 bg-[#e8f5ff] p-6 rounded-lg shadow-inner">
        <h1 className="text-3xl font-bold text-[#0b5394]">Orders</h1>

      
      <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full border-collapse">
                  <thead className="bg-sky-200">
                    <tr>
                      <th className="p-3 border">S NO</th>
                      <th className="p-3 border">Product Name</th>
                      <th className="p-3 border">Category Name</th>
                      <th className="p-3 border">Quantity</th>
                      <th className="p-3 border">Price</th>
                         <th className="p-3 border">Total Price</th>
                      <th className="p-3 border">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders && orders.length > 0 ? (
                      orders.map((order, index) => (
                        <tr key={order._id} className="hover:bg-sky-50">
                        <td className="p-3 border">{index + 1}</td>
                        <td className="p-3 border">{order.product?.name || '-'}</td>
                        <td className="p-3 border">{order.product?.categoryId?.categoryName || order.product?.categoryId?.name || '-'}</td>
                        <td className="p-3 border">{order.quantity}</td>
                        <td className="p-3 border">{order.product?.price ?? '-'}</td>
                        <td className="p-3 border">{order.totalPrice}</td>
                        <td className="p-3 border space-x-2 text-center">{order.orderDate ? new Date(order.orderDate).toLocaleString() : '-'}</td>
                      </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="7" className="p-3 border text-center text-gray-500">
                          No orders found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
                
              </div>
        </div>
    )
}

export default Orders;
