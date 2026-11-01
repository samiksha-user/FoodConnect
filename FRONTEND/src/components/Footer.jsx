import React from 'react'
import { Link } from 'react-router-dom'

import { FaHeart } from "react-icons/fa";
import { MdMailOutline } from "react-icons/md";
import { MdOutlinePhone } from "react-icons/md";
import { IoLocationOutline } from "react-icons/io5";
import { FiFacebook } from "react-icons/fi";
import { FaInstagram } from "react-icons/fa";

const Footer = () => {
    return (
        <div className='w-full border-t border-gray-200 bg-white'>
            <div className='max-w-7xl mx-auto w-full grid  sm:grid-cols-2 lg:grid-cols-4 px-4 sm:px-6 lg:px-8 py-10'>
                <div>
                         {/* logo */}
                    <div className='flex  mt-2 gap-1 items-center'>
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-orange-700 flex items-center justify-center">
                            <FaHeart className="text-white text-lg" />
                        </div>
                        <div className='flex flex-col items-start'> 
                            <h2 className='text-xl font-Playfair font-bold '>Food<span className='text-primary'>Connect</span></h2>
                            <p className='text-sm text-primary'> Share food.reduce waste</p></div>
                    </div>

                    <p className='py-3 text-sm text-gray-500 leading-6 max-w-sm w-60'>Connecting surplus food with those who need it most. Together, we can reduce food waste and fight hunger across Nepal.</p>
                </div>

                <div className='py-4 flex flex-col'>
                    <h3>QUICK LINKS</h3>
                    <Link to="/" className='text-gray-500 hover:text-primary'>Home </Link>
                    <Link to="/browseFood" className='text-gray-500 hover:text-primary'>Browse food </Link>

                </div>
                <div className='flex flex-col py-4'>
                    <h3>FOR DONORS</h3>
                    <Link to="/donateFood" className='text-gray-500 hover:text-primary'>Donate Food</Link>
                    <Link to="/dashboard" className='text-gray-500 hover:text-primary'>Dashboard</Link>
                    <Link to="/dashboard/profile" className='text-gray-500 hover:text-primary'>Profile</Link>
                </div>
                <div className='flex flex-col py-4'>
                    <h3>CONTACT</h3>
                    <div className='flex gap-1 items-center'>
                        <MdMailOutline className='text-primary'/>
                    <Link to="" className='text-gray-500 hover:text-primary'>hello@foodconnect.np</Link>
                    </div>
                    <div className='flex gap-1 items-center'>
                        <MdOutlinePhone className='text-primary '/>
                        <Link to="" className='text-gray-500 hover:text-primary'>+97720123456</Link>
                    </div>
                    <div className='flex gap-1 items-center'>
                        <IoLocationOutline className='text-primary'/>
                       <Link to="" className='text-gray-500 hover:text-primary'>Nepal</Link>
                    </div>
                    
                    <div className='flex gap-4 pt-2'>
                        <div className='w-6 h-6  text-white rounded-sm bg-gray-400 hover:bg-primary flex items-center justify-center'><FiFacebook size={20}/></div>
                        <div className='w-6 h-6  text-white rounded-sm bg-gray-400 hover:bg-primary flex items-center justify-center'> <FaInstagram size={20}/></div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Footer