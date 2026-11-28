import React from 'react'
import { FiUsers } from "react-icons/fi";
import { IoLocationOutline } from "react-icons/io5";
import {useNavigate} from 'react-router-dom'


import { FaRegClock, FaUser } from "react-icons/fa";
import { expiryToneClass, getExpiryTimeLeft } from "../utils/expiryTime";

const DonationCard = ({ donation,item }) => {
    const navigate=useNavigate();
    const expiry = getExpiryTimeLeft(donation.expiryDate);
    const expiryLabel = donation.status === 'expired' ? 'Expired' : expiry.label;
    const expiryClass = donation.status === 'expired' ? 'text-red-600' : expiryToneClass(expiry.tone);
    return (
        <div className='border border-gray-300 flex flex-col overflow-hidden bg-white rounded-lg  shadow-sm w-full max-w-md mx-auto' onClick={()=>navigate(`/food/${donation.id}`)}>

            <div className='w-full h-[150px] relative'>
                <img src={donation.image} alt="image" className='w-full h-full object-cover hover:scale-105 transition-transform duration-300' />
                <p className={`absolute top-3 left-3 bg-white ${donation.status==='expired'?'text-red-500':'text-primary'}  font-semibold px-3 py-1 rounded-full text-sm `}>
        {donation.status}
    </p>
            </div>
            <div className=' bg-white flex flex-col px-4 py-2'>
                <p className='text-primary text-lg'>{donation.foodType}</p>
                <h4 className='font-semibold text-xl uppercase'>{donation.foodName}</h4>
                <p className='text-gray-600 text-sm w-full'>{(donation.description || '').slice(0,120)}</p>
                <div className='flex justify-between py-1'>
                    <div className='flex items-center gap-1'><FiUsers className='text-primary'/>
                        <p>{donation.quantity}{item?.unit}</p>
                    </div>
                    <div className='flex items-center gap-1'> <IoLocationOutline className='text-primary' />
                        <p> {donation.location}</p>
                    </div>
                </div>
              <div className='flex justify-between items-center'>
                  <div className='flex items-center gap-1 pb-2'>
                    <FaRegClock  className='text-primary'/>
                    <p className={`text-sm font-medium ${expiryClass}`}>{expiryLabel}</p>
                </div>
                <div className='flex items-center gap-1 pb-2'>
                    <FaUser className='text-primary'/>
                    <p className='text-sm'>by {donation.donor?.businessName || donation.donor?.user?.name || 'Unknown donor'}</p>
                </div>
              </div>
               

                <hr className='text-gray-300' />
                <div>
                    <div className='pt-2'>
                        <button className=' text-sm bg-primary text-white px-3 py-2 rounded-lg active:scale-95 cursor-pointer' onClick={()=>navigate(`/food/${donation.id}`)}>View details</button>

                    </div>           
                     </div>
            </div>
        </div>
    )
}

export default DonationCard