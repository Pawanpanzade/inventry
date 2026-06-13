import React, { useState, useEffect } from 'react'
import { FaBox, FaCog, FaHome, FaShoppingCart, FaSignOutAlt, FaTable, FaTruck, FaUsers, FaFileAlt } from 'react-icons/fa'
import { NavLink } from 'react-router'
import { useAuth } from '../context/AuthContext'

const Sidebar = () => {
  const menuItems = [
    { name: "Dashboard", path: "/admin-dashboard", icon: <FaHome />, isParent: true },
    { name: "Suppliers", path: "/admin-dashboard/suppliers", icon: <FaTruck />, isParent: false },
    { name: "Categories", path: "/admin-dashboard/categories", icon: <FaTable />, isParent: false },
    { name: "Products", path: "/admin-dashboard/products", icon: <FaBox />, isParent: false },
    { name: "Orders", path: "/admin-dashboard/orders", icon: <FaShoppingCart />, isParent: false },
    { name: "Users", path: "/admin-dashboard/users", icon: <FaUsers />, isParent: false },
    { name: "Reports", path: "/admin-dashboard/reports", icon: <FaFileAlt />, isParent: false },
    { name: "Profile", path: "/admin-dashboard/profile", icon: <FaCog />, isParent: false },
    { name: "Logout", path: "/admin-dashboard/logout", icon: <FaSignOutAlt />, isParent: false },
  ];

  const customerItems = [
    { name: "Products", path: "/customer-dashboard", icon: <FaBox />, isParent: true },
    { name: "Orders", path: "/customer-dashboard/orders", icon: <FaShoppingCart />, isParent: false },
    { name: "Profile", path: "/customer-dashboard/profile", icon: <FaCog />, isParent: false },
    { name: "Logout", path: "/customer-dashboard/logout", icon: <FaSignOutAlt />, isParent: false },
  ];
  const {user} = useAuth();
  const [menuLinks, setMenuLinks] =useState(customerItems);

  useEffect(() => {
    if (user && user.role === 'admin') {
      setMenuLinks(menuItems);
    } else {
      setMenuLinks(customerItems);
    }

  }, []);

  return (
    <div className="flex flex-col h-screen bg-white text-sky-700 border-r border-sky-200 w-16 md:w-64 fixed shadow-md">

      {/* Logo Section */}
      <div className="h-16 bg-sky-600 text-white flex items-center justify-center font-bold text-xl shadow-sm">
        <span className="hidden md:block">Inventory MS</span>
        <span className="md:hidden">IMS</span>
      </div>

      {/* Menu */}
      <ul className="space-y-1 p-2">
        {menuLinks.map(item => (
          <li key={item.name}>
            <NavLink
              end={item.isParent}
              to={item.path}
              className={({ isActive }) =>
                (isActive ? "bg-sky-100 text-sky-800 font-semibold " : "hover:bg-sky-50 ") +
                "flex items-center p-2 rounded-lg transition-all duration-200"
              }
            >
              <span className="text-xl">{item.icon}</span>
              <span className="ml-4 hidden md:inline-block">{item.name}</span>
            </NavLink>
          </li>
        ))}
      </ul>

    </div>
  )
}

export default Sidebar
