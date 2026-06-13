import "./App.css";
import {BrowserRouter as Router, Routes, Route} from "react-router";
import Root from "./utils/Root";
import Login from "./pages/Login";
import Logout from "./components/Logout"
import ProtectedRoutes from "./utils/ProtectedRoutes";
import Dashboard from "./pages/Dashboard";
import Sidebar from "./components/Sidebar";
import Categories from "./components/Categories";
import Suppliers from "./components/Suppliers";
import Products from "./components/Products";
import Users from "./components/Users";
import CustomerProducts from "./components/CustomerProducts";
import Orders from "./components/Orders";
import Reports from "./components/Reports";
import Profile from "./components/Profile";


function App() {


  return (
    <Router>
      <Routes>
        <Route path="/" element={<Root />} />
        <Route 
          path="/admin-dashboard" 
          element={
             <ProtectedRoutes requiredRole={['admin']}>
               <Dashboard />
              </ProtectedRoutes>
              }      
        >
      <Route
        index 
        element={<h1>Summary of dashboard</h1>} 
      />

       <Route
        path="suppliers"
        element={<Suppliers />} 
      />

       <Route
        path="products"
        element={<Products />} 
      />

      <Route
        path="categories"
        element={<Categories />} 
      />

      <Route
        path="orders"
        element={<h1>Orders</h1>} 
      />

      <Route
        path="users"
        element={<Users />} 
      />

      <Route
        path="reports"
        element={<Reports />} 
      />

      <Route
        path="profile"
        element={<h1>Profile</h1>} 
      />

      <Route
        path="logout"
        element={<Logout />} 
      />
      </Route>
      <Route 
        path="/customer-dashboard" 
        element={
          <ProtectedRoutes requiredRole={['customer']}>
            <Dashboard />
          </ProtectedRoutes>
        }
      >
        <Route index element={<CustomerProducts />} ></Route>
        <Route path="orders" element={<Orders />}></Route>
        <Route path="logout" element={<Logout />}></Route>
        <Route path="profile" element={<Profile />}></Route>
        </Route>

      <Route path="/login" element={<Login />} />
      <Route path="/unauthorized" element={<p className='font-bold text=3xl mt-20 ml-20'>Unauthorized </p>} />
    </Routes>
    </Router>
   
  )
}

export default App
