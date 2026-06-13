import React, { useEffect, useState } from "react";
import axios from "axios";


const Users = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    address: "",
    role: "user",
    });
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await axios.get("http://localhost:3000/api/users", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("pos-token")}`,
        },
      });
      setUsers(response.data.users);
      setFilteredUsers(response.data.users);    
      setLoading(false);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    fetchUsers();
  }, []);

  const handleSearch = (e) => {
    setFilteredUsers(
      users.filter((user) => 
        user.name.toLowerCase().includes(e.target.value.toLowerCase()))

    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!formData.name.trim() || !formData.email.trim() || !formData.password.trim() || !formData.address.trim() || !formData.role) {
        alert("All fields are required");
        return;
      }
      const response = await axios.post(
        "http://localhost:3000/api/users/add", 
        formData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("pos-token")}`,
          },
        }
      );

      if (response.data.success) {
        alert("User Added Successfully");
        setFormData({    
          name: "",
          email: "",
          password: "",   
          address: "",
          role: "user",
        });
        fetchUsers();
      } else {
        alert(response.data.message || "Error adding user");
      }
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Error adding user");
    }
  };



  const handleDelete = async (id) => {
    if (!window.confirm("Delete this user?")) return;

    try {
      const response = await axios.delete(
        `http://localhost:3000/api/users/${id}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("pos-token")}`,
          },
        }
      );

      if (response.data.success) {
        alert("User deleted");
        fetchUsers();
      }
    } catch (error) {
      alert("Delete failed");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData => ({
        ...prevData,
        [name]: value,
    })));
  }



  if (loading) return <div className="p-6 text-sky-600">Loading...</div>;

  return (
    <div className="p-6 bg-sky-50 min-h-screen">
      <h1 className="text-2xl font-bold text-sky-700 mb-6">
        User Management
      </h1>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Form */}
        <div className="lg:w-1/3">
          <div className="bg-white rounded-xl shadow-md p-6 border border-sky-100">
            <h2 className="text-lg font-semibold text-sky-700 mb-4 text-center">
             Add User
            </h2>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <input
                type="text"
                name="name"
                placeholder="Enter Name"
                value={formData.name}
                className="w-full rounded-lg border border-sky-200 px-4 py-2 focus:outline-none focus:ring-4 focus:ring-sky-300/40"
                onChange={handleChange}
              />
              </div>

              <div>
                <input
                type="email"
                name="email"
                placeholder="Enter Email"
                value={formData.email}
                className="w-full rounded-lg border border-sky-200 px-4 py-2 focus:outline-none focus:ring-4 focus:ring-sky-300/40"
                onChange={handleChange}
                />
              </div>

               <div>
                <input 
                type="password"
                name="password"
                placeholder="Enter Password"
                value={formData.password}
                className="w-full rounded-lg border border-sky-200 px-4 py-2 focus:outline-none focus:ring-4 focus:ring-sky-300/40"
                onChange={handleChange}/>
               </div>

             <div>
                <input
                type="text"
                name="address"
                placeholder="Enter Address"
                value={formData.address}
                className="w-full rounded-lg border border-sky-200 px-4 py-2 focus:outline-none focus:ring-4 focus:ring-sky-300/40"
                onChange={handleChange}/>
             </div>

              <div>
                <select
                name="role"
                  className="w-full rounded-lg border border-sky-200 px-4 py-2 focus:outline-none focus:ring-4 focus:ring-sky-300/40"
                  onChange={handleChange  }
                >
                  <option value="">Select Role</option>
                  <option value="admin">Admin</option>
                  <option value="customer">Customer</option>
                </select>
              </div>
             

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="w-full rounded-lg bg-sky-600 text-white py-2 font-semibold hover:bg-sky-700 transition"
                >
                Add User
                </button>

                
              </div>
            </form>
          </div>
        </div>

        {/* Table */}
        <div className="lg:w-2/3">
        <input type="text"  placeholder="Search" className="p-2 bg-white w-full mb-4 rounded" onChange={handleSearch}/>
          <div className="bg-white rounded-xl shadow-md p-6 border border-sky-100">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-sky-100 text-sky-700">
                    <th className="p-3 text-left">S NO</th>
                  <th className="p-3 text-left">Name</th>
                  <th className="p-3 text-left">Email</th>
                  <th className="p-3 text-center">Address</th>
                  <th className="p-3 text-left">Role</th>
                    <th className="p-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers && filteredUsers.map((users, index) => (
                  <tr
                    key={index}
                    className="border-b hover:bg-sky-50"
                  >
                    <td className="p-3">{index +1}</td>
                    <td className="p-3">{users.name}</td>
                     <td className="p-3">{users.email}</td>
                      <td className="p-3">{users.address}</td>
                       <td className="p-3">{users.role}</td>
                    <td className="p-3 flex gap-2 justify-center">
                      <button
                        onClick={() => handleDelete(users._id)}
                        className="px-3 py-1 rounded-md bg-red-500 text-white hover:bg-red-600"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredUsers.length === 0 && <div className="text-center p-4 text-sky-600">No users found</div>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Users;
