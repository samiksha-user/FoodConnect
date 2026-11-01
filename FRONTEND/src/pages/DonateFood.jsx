import React, { useState } from 'react'
import { MdErrorOutline } from "react-icons/md";
import { IoCameraOutline } from "react-icons/io5";
import {  toast } from "react-toastify";


const DonateFood = () => {
  const [photo, setPhoto] = useState(null)
  const [photoFile, setPhotoFile] = useState(null)
  const [formData, setFormData] = useState({

    name: "",
    category: "",
    quantity: "",
    unit: "",
    description: "",
    image: "",
    foodType: "",
    expiryDate: "",
    location: "",
    pickupTime: "",
  });

  const handleChange=(e)=>{
    const {name,value}=e.target;
    setFormData((prev)=>({
      ...prev,
      [name]:value,
    }));;
  }

  const handlePhoto = (e) => {
    const file = e.target.files[0];
     if (file) {
    setPhotoFile(file);
    setPhoto(URL.createObjectURL(file));
  }
  }
  const removePhoto = () => {
    setPhoto(null);
    setPhotoFile(null);
  }


  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        toast.error("Please sign in as a donor first");
        return;
      }
      if (!formData.name.trim()) {
        toast.error("Food name is required");
        return;
      }

      // Build pickup DateTime: <input type="time"> gives "HH:mm",
      // but API expects DateTime. Combine with expiry date (or today).
      let pickupDateTime = undefined;
      if (formData.pickupTime) {
        if (formData.pickupTime.includes("T") || formData.pickupTime.includes("-")) {
          const d = new Date(formData.pickupTime);
          if (!isNaN(d.getTime())) pickupDateTime = d.toISOString();
        } else {
          const base = formData.expiryDate ? new Date(formData.expiryDate) : new Date();
          const [h, m] = formData.pickupTime.split(":");
          base.setHours(Number(h), Number(m || 0), 0, 0);
          if (!isNaN(base.getTime())) pickupDateTime = base.toISOString();
        }
      }

      // NOTE: Do NOT POST to /api/food-items — that route is admin-only.
      // POST directly to /api/food-donations; the backend auto-creates
      // the FoodItem from foodName/category/unit.
      const url = "http://localhost:3000/api/food-donations";
      let donationResponse;

      if (photoFile) {
        // Multipart upload (upload.single("image") on backend).
        // Don't set Content-Type manually — browser adds the boundary.
        const fd = new FormData();
        fd.append("foodName", formData.name.trim());
        fd.append("foodType", formData.foodType || "");
        if (formData.category) fd.append("category", formData.category);
        if (formData.unit) fd.append("unit", formData.unit);
        if (formData.quantity) fd.append("quantity", String(Number(formData.quantity)));
        if (formData.description) fd.append("description", formData.description);
        if (formData.expiryDate) fd.append("expiryDate", new Date(formData.expiryDate).toISOString());
        if (formData.location) fd.append("location", formData.location);
        if (pickupDateTime) fd.append("pickupTime", pickupDateTime);
        fd.append("image", photoFile);

        donationResponse = await fetch(url, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: fd,
        });
      } else {
        donationResponse = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            foodName: formData.name.trim(),
            foodType: formData.foodType || undefined,
            category: formData.category || undefined,
            unit: formData.unit || undefined,
            quantity: formData.quantity ? Number(formData.quantity) : undefined,
            description: formData.description || undefined,
            expiryDate: formData.expiryDate
              ? new Date(formData.expiryDate).toISOString()
              : undefined,
            location: formData.location || undefined,
            pickupTime: pickupDateTime,
          }),
        });
      }

      const donationData = await donationResponse.json();

      if (!donationResponse.ok) {
        throw new Error(donationData.message || "Failed to post donation");
      }
      toast.success("Food donation posted successfully");
    } catch (error) {
      console.error(error);
      toast.error(error.message);
    }
  };





  return (
    <div className='w-full pt-24 bg-secondary'>
      <div className='max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 grid lg:grid-cols-[2fr_1fr] gap-10'>
      <div className='py-4'>
        <h2 className='text-4xl font-semibold'>Post a food donation</h2>
        <p className='text-gray-700'>Share what's left over. Verified organization nearby will see it instantly.</p>

        <div className='bg-white border border-gray-200 rounded-2xl shadow-sm p-5 mt-5'>
          <h2 className='font-semibold text-xl pb-5'>Food Details</h2>
          <div className='flex flex-col'>
            <label htmlFor="">What are you donating?</label>
            <input type="text" name="name" placeholder='Food name' value={formData.name} onChange={handleChange} className='border-2 border-gray-300 rounded-xl px-4 py-2  focus:border-primary/50 outline-none w-full' />
          </div>
          <div className='flex gap-5 pt-4'>

            <div>
              <label htmlFor="">Category</label>
              <select name="category" value={formData.category} onChange={handleChange} className='border-2 border-gray-300 rounded-xl px-4 py-2  focus:border-primary/50 outline-none w-full'>
                <option value="" disabled>Select Category</option>
                <option value="Cooked Meals">Cooked Meals</option>
                <option value="Bakery">Bakery</option>
                <option value="Fruits and Vegetables">Fruits and vegetables</option>
                <option value="Packed Meals">Packed Meals</option>
                <option value="Dry Staples">Dry Staples</option>
              </select>
            </div>
            <div>
              <label htmlFor="">Quantity</label>
              <input type="number" name="quantity" value={formData.quantity} onChange={handleChange} className='border-2 border-gray-300 rounded-xl px-4 py-2  focus:border-primary/50 outline-none w-full' />
            </div>
            <div>
              <label htmlFor="">Unit</label>
              <select name="unit" value={formData.unit} onChange={handleChange} className='border-2 border-gray-300 rounded-xl px-4 py-2  focus:border-primary/50 outline-none w-full'>
                <option value="">Select Unit</option>
                <option value="kg">kg</option>
                <option value="plates">plates</option>
                <option value="pieces">pieces</option>
                <option value="boxes">boxes</option>
                <option value="litres">litres</option>
              </select>
            </div>

          </div>
          <div className='pt-4'>
            <label htmlFor="">Description</label>
            <textarea name="description" value={formData.description} onChange={handleChange} className='border-2 border-gray-300 rounded-xl px-4 py-2  focus:border-primary/50 outline-none w-full h-25'>How was it prepared and stored? Anyting the receiver should know?</textarea>
          </div>

          {/* upload photo */}

          <div className="flex items-center justify-between border rounded-xl p-4">
            <label
              htmlFor="photos"
              className="flex items-center gap-2 cursor-pointer"
            >
              <IoCameraOutline size={22} />
              <span>Upload Photo</span>
            </label>

            <input
              id="photos"
              type="file"
              accept="image/*"
              onChange={handlePhoto}
              className="hidden"
            />

            {/* image Preview */}
            {photo && (
              <div className="flex gap-2">
                <img
                  src={photo}
                  alt="Preview"
                  className="w-full h-[100px] object-cover"
                />
                {/* Remove */}
                <button
                  type="button"
                  onClick={removePhoto}
                  className="absolute-top-2-right-2 w-6 h-6 rounded-full bg-red-500 text-white text-xs flex items-center justify-center"
                >
                  ×
                </button>
              </div>
            )}


          </div>
        </div>

        <div className='bg-white my-4 p-4 border border-gray-200 rounded-2xl shadow-sm'>
          <h3 className='text-xl font-semibold'>Date & Availability</h3>
          <div className='flex gap-10 items-center pt-2'>
            <div>
              <label htmlFor="">Food Type</label>
              <select
                name="foodType"
                value={formData.foodType}
                onChange={handleChange}
                className='border-2 border-gray-300 rounded-xl px-4 py-2  focus:border-primary/50 outline-none w-full'
              >
                <option value="">Select food type</option>
                <option value="Vegetarian">Vegetarian</option>
                <option value="Non-Vegetarian">Non-Vegetarian</option>
                <option value="Vegan">Vegan</option>
              </select>
            </div>
           
            <div>
              <label htmlFor="">Best Before</label>
              <input type="datetime-local" name="expiryDate" value={formData.expiryDate}
                onChange={handleChange} className='border-2 border-gray-300 rounded-xl px-4 py-2  focus:border-primary/50 outline-none w-full' />
            </div>
          </div>
        </div>

        <div className='bg-white p-4 border border-gray-200 rounded-2xl shadow-sm mb-9'>
          <h3 className='text-xl font-semibold'>Pickup</h3>
          <div>
            <label htmlFor="">Location</label>
            <input type="text" name="location" value={formData.location}
              onChange={handleChange} placeholder='Enter pickup location' className='border-2 border-gray-300 rounded-xl px-4 py-2  focus:border-primary/50 outline-none w-full' />
          </div>
          <div className='mt-3'>
            <label htmlFor="">Pickup Before : </label>
            <input type="time" name="pickupTime"
              value={formData.pickupTime}
              onChange={handleChange} placeholder='Enter pickup time' className='border-2 border-gray-300 rounded-xl px-4 py-2  focus:border-primary/50 outline-none w-full' />
          </div>
        </div>
      </div>


      {/* //right div */}
      <div className='lg:pt-24'>
        <div className='bg-white border rounded-2xl border-gray-200 p-4 shadow-sm'>
          <h3 className='text-xl'>Before you post</h3>
          <ul className='text-gray-600 list-disc pl-5 space-y-1 py-2'>
            <li>Only donate food you would serve yourself</li>
            <li>Cooked food should be collected within 2-4 hours</li>
            <li>List allergens honestly</li>
            <li>Keep food covered until picked</li>
          </ul>
        </div>
        <div className='my-4'>
          <div className='flex gap-2 items-center bg-other px-4 py-6 rounded-xl my-4'>
            <MdErrorOutline size={20} className='text-primary' />
            <p className='text-gray-600 text-sm'>Receivers near you get a notification the moment you post. You approve who collects.</p>
          </div>
          <button className='bg-primary text-white px-4 py-2 w-full rounded-xl ' onClick={handleSubmit}>Post donation</button>
        </div>
      </div>

      </div>
    </div>
  )
}

export default DonateFood