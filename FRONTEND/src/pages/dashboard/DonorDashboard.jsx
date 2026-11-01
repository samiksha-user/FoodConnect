import React, { useEffect, useState } from 'react'
import ImpactCard from '../../components/ImpactCard'
import { GoPlus } from "react-icons/go";
import Cards from './Cards';
import { GoClock } from "react-icons/go";
import { FaRegHeart } from "react-icons/fa";
import { MdOutlinePendingActions } from "react-icons/md";
import InfoCard from './InfoCard';
// import foodImage from '../../assets/veg_thali.jpg'

const DonorDashboard = () => {
  
  const [donations, setDonations] = useState([])
  const [request, setRequest] = useState(true);
    const [browsing, setBrowsing] = useState(false);

  const user=JSON.parse(localStorage.getItem("user")||"null")
  useEffect(() => {
    const getData = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/food-donations');
        const data = await response.json();
        setDonations(data);
      }

      catch (error) {
        console.log("error fetching donations", error)
      }
    }
    getData();
  }, []);

   const handleBrowsing = () => {
    setRequest(false);
    setBrowsing(true);
  };

  const handleRequest = () => {
    setBrowsing(false);
    setRequest(true);
  };

  return (
    <div className='w-full pt-24 bg-fs/50'>
      <div className='max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8'>
        <div className='pt-5 flex justify-between items-center'>

          <div>
            <h3 className='text-4xl font-semibold'>Welcome, {user?.name || 'Donor'}!</h3>
            <p className='text-xl text-gray-600'>Your food requests and collections.</p>
          </div>
          <button className='text-sm  bg-primary px-1 md:px-4 py-2 text-white rounded-xl flex items-center md:gap-1'><GoPlus size={20} /> <span>Post donation</span> </button>
        </div>
        <div className='grid grid-cols-2 lg:grid-cols-4 gap-8 py-4'>
          <Cards heading={4} subheading='Active Donations' img={<GoClock size={20} />} />
          <Cards heading={4} subheading='Completed' img={<GoClock size={20} />} />
          <Cards heading={4} subheading='People Served' img={<FaRegHeart size={20} />} />
          <Cards heading={4} subheading='Pending Requests' img={<MdOutlinePendingActions size={20} />} />

        </div>
       


         <div className='inline-flex items-center gap-1 rounded-2xl bg-gray-100 p-1 mb-8'>

          <button
            className={`rounded-xl px-4 py-2 transition ${request ? 'bg-white text-primary shadow-sm' : 'text-gray-600'
              }`}
            onClick={handleRequest}
          >
          Incoming Requests
          </button>

          <button
            className={`rounded-xl px-4 py-2 transition ${browsing ? 'bg-white text-primary shadow-sm' : 'text-gray-600'
              }`}
            onClick={handleBrowsing}
          >
            My Donations
          </button>
        </div>

        {/* incoming requests */}
        <div className='flex flex-col gap-3 pb-5'>
          {donations.map((item) => (
            <InfoCard key={item.id} img={item.image} heading={item.foodName} info={`${item.quantity}meal`} btn={item.status} />
          ))}


        </div>
      </div>
    </div>
  )
}

export default DonorDashboard