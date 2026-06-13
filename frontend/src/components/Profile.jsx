
import axios from "axios";
import React, { useEffect, useState } from "react";


const Profile = () => {

  const [user, setUser] = useState({
    name: "",
    email: "",
    address: "",
    password: ""
  });

  const [edit, setEdit] = useState(false);



    const fetchUser = async () => {
        try{
            const response = await axios.get("http://localhost:3000/api/users/profile", {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("pos-token")}`,
                },
            });
            if (response.data.success) {
              setUser({
              name: response.data.user.name,
              email: response.data.user.email,
              address: response.data.user.address,
              
            })
            }
        }catch(error){
            console.error("fetchUser error:", error);
            const msg = error?.response?.data?.message || error.message || "Failed to load profile";
        } 
    }
        useEffect(() => {
            fetchUser();
        }, []);

        const handleSubmit = async (e) => {
          e.preventDefault();
          try {
            const response = await axios.put("http://localhost:3000/api/users/profile", user, {
              headers: {
                Authorization: `Bearer ${localStorage.getItem("pos-token")}`, 
              },
            });
            if (response.data.success) {
              alert("Profile updated successfully");
              setEdit(false);
           
            }
          } catch (error) {
            console.error("Profile update error:", error);
            const msg = error?.response?.data?.message || error.message || "Failed to update profile";
            alert(msg);
          }
        };


  return (
    <div className="flex justify-center items-start p-6">
      <div className="w-full max-w-lg bg-white rounded-xl shadow-lg border border-sky-100">
        
     
        <div className="px-6 py-4 border-b border-sky-100">
          <h1 className="text-2xl font-bold text-sky-700">
            User Profile
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Update your personal information
          </p>
        </div>

     
        <form className="px-6 py-6 space-y-5" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-1">
            <label htmlFor="name" className="text-sm font-medium text-slate-600">
              Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={user.name}
              onChange={(e) => setUser({...user, name: e.target.value})}
              disabled={!edit}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-4 focus:ring-sky-500/10"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="email" className="text-sm font-medium text-slate-600">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={user.email}
              onChange={(e) => setUser({...user, email: e.target.value})}
              disabled={!edit}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-4 focus:ring-sky-500/10"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="address" className="text-sm font-medium text-slate-600">
              Address
            </label>
            <input
              type="text"
              name="address"
              value={user.address}
              disabled={!edit}
              onChange={(e) => setUser({...user, address: e.target.value})}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-4 focus:ring-sky-500/10"
            />
          </div>

          {edit && (
            <div className="flex flex-col gap-1">
              <label htmlFor="password" className="text-sm font-medium text-slate-600">
                Password  
                </label>
                <input
                  type="password"
                  placeholder="Update password"
                  name="password"
                  onChange={(e) => setUser({ ...user, password: e.target.value})}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-4 focus:ring-sky-500/10"
                />
            </div>
          )}
             
             {!edit ? (
              <button
              type="button"
              onClick={() => setEdit(!edit)}
              className="w-full bg-sky-600 hover:bg-sky-700 text-white font-medium py-2.5 px-4 rounded-lg text-sm transition-colors disabled:opacity-50"
            >
              Update Profile
            </button>

             ) : (
              <>
              <button
              type="submit"
              className="bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600 ml-2 cursor-pointer"
            >
              Save Changes
            </button>

            <button
            type="submit"
              onClick={() => setEdit(!edit)}
              className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-500 ml-2 cursor-pointer"
             > Cancel
            </button>
              </>
              
            

             ) }
             
        </form>
      </div>
    </div>
  );
};

export default Profile;
