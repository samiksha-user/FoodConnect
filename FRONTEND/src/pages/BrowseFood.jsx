
import React, { useEffect, useState } from 'react';
import DonationCard from '../components/DonationCard';
import { CiSearch } from "react-icons/ci";
import { HiOutlineAdjustmentsHorizontal } from "react-icons/hi2";
import { getFoodDonations, getFoodItems } from '../api/ProductApi';

const BrowseFood = () => {
  const [donations, setDonations] = useState([]);
  const [itemDonation, setItemDonation] = useState([]);
  const [filter, setFilter] = useState(false);
  const [category, setCategory] = useState('')
  const [district, setDistrict] = useState('')
const [status, setStatus] = useState('')


  const handleFilter=()=>{
    setFilter(!filter);
  }

  useEffect(() => {
    const getData = async () => {
      try {
        const [donationData, itemData] = await Promise.all([
          //apis
       getFoodDonations(),
       getFoodItems(),
        ]);

        setDonations(donationData);
        setItemDonation(itemData);
      } catch (error) {
        console.log(error);
      }
    };

    getData();
  }, []);


  const districts = [
    "Bhojpur",
    "Dhankuta",
    "Ilam",
    "Jhapa",
    "Khotang",
    "Morang",
    "Okhaldhunga",
    "Panchthar",
    "Sankhuwasabha",
    "Solukhumbu",
    "Sunsari",
    "Taplejung",
    "Terhathum",
    "Udayapur",
    "Bara",
    "Dhanusha",
    "Mahottari",
    "Parsa",
    "Rautahat",
    "Saptari",
    "Sarlahi",
    "Siraha",
    "Bhaktapur",
    "Chitwan",
    "Dhading",
    "Dolakha",
    "Kathmandu",
    "Kavrepalanchok",
    "Lalitpur",
    "Makwanpur",
    "Nuwakot",
    "Ramechhap",
    "Rasuwa",
    "Sindhuli",
    "Sindhupalchok",
    "Baglung",
    "Gorkha",
    "Kaski",
    "Lamjung",
    "Manang",
    "Mustang",
    "Myagdi",
    "Nawalpur",
    "Parbat",
    "Syangja",
    "Tanahun",
    "Arghakhanchi",
    "Banke",
    "Bardiya",
    "Dang",
    "Gulmi",
    "Kapilvastu",
    "Parasi",
    "Pyuthan",
    "Rolpa",
    "Eastern Rukum",
    "Rupandehi",
    "Palpa",
    "Dailekh",
    "Dolpa",
    "Humla",
    "Jajarkot",
    "Jumla",
    "Kalikot",
    "Mugu",
    "Salyan",
    "Surkhet",
    "Western Rukum",
    "Achham",
    "Baitadi",
    "Bajhang",
    "Bajura",
    "Dadeldhura",
    "Darchula",
    "Doti",
    "Kailali",
    "Kanchanpur",
  ];


  return (
    <div className="w-full bg-secondary pt-24">
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">

        <div className="py-4">
          <h2 className="text-4xl font-semibold">
            Browse Available Food
          </h2>

          <p className="text-gray-600 text-lg">
            Find surplus food near you. Filter by category, location, and status
          </p>
          <div className='flex gap-2 pt-4'>
            <div className='relative flex-1'>
              <CiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xl stroke-[1.5]" />
              <input type="text" placeholder='Search by foodname,description or city' className=" bg-white  border border-gray-200 rounded-2xl pl-10  py-3 outline-none focus:border-orange-500 w-full" />
            </div>
            <button className=" bg-white  border border-gray-200 rounded-2xl px-4 py-3 outline-none flex items-center justify-center text-gray-600 active:scale-95 transition-all" onClick={handleFilter} ><HiOutlineAdjustmentsHorizontal /> Filters</button>
          </div>
          {/* fiter detail */}
          <div className={`bg-white border border-gray-200 rounded-2xl mt-4 py-5 px-4 grid grid-cols-3 gap-7 ${filter ?'':'hidden'}`}>
            <div className='flex flex-col'>
              <label htmlFor="category">Category</label>
              <select name="category" value={category} onChange={(e)=>setCategory(e.target.value)} className='border-2 border-gray-300 rounded-xl px-4 py-2  focus:border-primary/50 outline-none '>
                <option value="" disabled>All Categories</option>
                <option value="Cooked Meals">Cooked Meals</option>
                <option value="Bakery">Bakery</option>
                <option value="Fruits and Vegetables">Fruits and vegetables</option>
                <option value="Packed Meals">Packed Meals</option>
                <option value="Dry Staples">Dry Staples</option>
              </select>
            </div>
            <div className='flex flex-col'>
              <label htmlFor="district">District</label>
              <select name="district" id="district" value={district} onChange={(e)=>setDistrict(e.target.value)} className='border border-gray-300 rounded-xl px-4 py-2  focus:border-primary/50 outline-none '>
                <option value="">Select District</option>
                {districts.map((districtName) => (
                  <option key={districtName} value={districtName}>{districtName}</option>
                ))}
              </select>
            </div>
            <div className='flex flex-col'>
              <label htmlFor="status">Status</label>
              <select name="status" id="status"  value={status} onChange={(e)=>setStatus(e.target.value)} className='border border-gray-300 rounded-xl px-4 py-2  focus:border-primary/50 outline-none'>
                <option value="available">Available</option>
                <option value="requested">Requested</option>
                <option value="approved">Approved</option>
                <option value="completed">completed</option>
                <option value="allstatuses">All statuses</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 py-2">
          {donations.map((donation) => {
            const item = itemDonation.find(
              (foodItem) => foodItem.id === donation.itemId
            );

            return (
              <DonationCard
                key={donation.id}
                donation={donation}
                unit={item}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default BrowseFood;