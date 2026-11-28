import React, { useEffect, useState } from 'react'
import { IoMenu } from "react-icons/io5";
import { NavLink, useNavigate } from 'react-router-dom';
import { FaHeart } from "react-icons/fa";
import { IoIosLogOut } from "react-icons/io";
import { LuUser } from "react-icons/lu";
import NotificationBell from './NotificationBell';

const Navbar = () => {
    const [user, setUser] = useState(
        JSON.parse(localStorage.getItem("user"))
    );
    const [isMenuOpen, setisMenuOpen] = useState(false)
    const changeMenu = () => {
        setisMenuOpen(!isMenuOpen);
    }

    const navigate = useNavigate();

    useEffect(() => {
        const updateUser = () => {
            setUser(JSON.parse(localStorage.getItem("user")));

        };
        window.addEventListener("storage", updateUser);
        window.addEventListener("userUpdated", updateUser);

        return () => {
            window.removeEventListener("storage", updateUser)
            window.removeEventListener("userUpdated", updateUser);
        }
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("user");
        localStorage.removeItem("token");

        setUser(null);
        window.dispatchEvent(new Event("userUpdated"));
        navigate("/");
    };
    return (
        <>
            <div className='h-20 bg-white border border-gray-300 fixed top-0 left-0 w-full z-50'>
                <div className='max-w-7xl mx-auto w-full h-full flex items-center justify-between px-4 sm:px-6 lg:px-8'>
                    <div className='flex items-center'>
                        <div className='flex  mt-2 items-center gap-1'>

                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-orange-700 flex items-center justify-center">
                                <FaHeart className="text-white text-lg" />
                            </div>

                            <div className='flex flex-col items-start'>
                                <h2 className='text-2xl font-Playfair font-bold text-xl'>Food<span className='text-primary'>Connect</span></h2>
                                <p className='text-sm text-primary'>Share food.reduce waste</p></div>
                        </div>

                        <div className=' hidden lg:flex gap-15 md:px-10 text-gray-600'>
                            <NavLink className={({ isActive }) =>
                                `border-b-2 transition-all duration-300 ${isActive
                                    ? "border-primary"
                                    : "border-transparent hover:border-amber-400"
                                }`
                            } to='/'>Home</NavLink>

                            {!user && (
                                <NavLink className={({ isActive }) =>
                                    `border-b-2 transition-all duration-300 ${isActive
                                        ? "border-primary"
                                        : "border-transparent hover:border-amber-400"
                                    }`
                                } to='/about'>About</NavLink>
                            )}

                            <NavLink className={({ isActive }) =>
                                `border-b-2 transition-all duration-300 ${isActive
                                    ? "border-primary"
                                    : "border-transparent hover:border-amber-400"
                                }`
                            }
                                to='/browseFood'>Browse Food</NavLink>



                            {user && (
                                <NavLink className={({ isActive }) =>
                                    `border-b-2 transition-all duration-300 ${isActive
                                        ? "border-primary"
                                        : "border-transparent hover:border-amber-400"
                                    }`
                                } to='/donateFood'>Donate Food</NavLink>
                            )}
                            {user && (
                                <NavLink className={({ isActive }) =>
                                    `border-b-2 transition-all duration-300 ${isActive
                                        ? "border-primary"
                                        : "border-transparent hover:border-amber-400"
                                    }`
                                } to='/dashboard'>Dashboard</NavLink>
                            )}
                            {user && (
                                <NavLink className={({ isActive }) =>
                                    `border-b-2 transition-all duration-300 ${isActive
                                        ? "border-primary"
                                        : "border-transparent hover:border-amber-400"
                                    }`
                                } to='/complaint'>Complaint</NavLink>
                            )}
                        </div>
                    </div>
                    <div className='flex items-center gap-5'>
                        <NotificationBell key={user?.id} user={user} />
                        {!user && (

                            <button className='bg-primary text-white px-4 py-2  rounded-xl active:scale-95 transition-all hover:bg-hoverBtn ' onClick={() => navigate("/register")}>Get Started</button>
                        )}

                        {!user && (

                            <button className='bg-white text-gray-700 px-4 py-2  rounded-xl active:scale-95 transition-all hover:bg-fs hover:text-primary ' onClick={() => navigate("/signIn")}>Sign In</button>
                        )}
                        <IoMenu size={30} className='lg:hidden mr-5' onClick={changeMenu} />
                        {user && (
                            <div className='hidden lg:flex items-center gap-5 '>
                                <div className=' flex  justify-center items-center gap-1 border-none rounded-3xl hover:bg-gray-100 px-2 py-1' onClick={() => navigate('/dashboard/profile')}>

                                    <div className='text-primary  hover:text-primary bg-secondary rounded-full w-10 h-10 flex justify-center items-center'>
                                        <LuUser size={25} className='' />
                                    </div>
                                    <div className='flex flex-col items-center'>
                                        <p className='text-sm'>{user?.name}</p>
                                        <p className='text-sm text-primary'>{user?.role}</p>
                                    </div>
                                </div>
                                <div className='px-3 py-2 hover:bg-gray-100 rounded-2xl'> <IoIosLogOut size={25} onClick={handleLogout} className='stroke-[4] text-gray-500 hover:text-primary' /></div>
                            </div>
                        )
                        }
                    </div>
                </div>
            </div >
            {/* for mobile screen*/}
            < div className={`fixed left-0 w-full bg-white z-40 lg:hidden border-b border-b-gray-200   ${isMenuOpen ? 'translate-x-0' : '-translate-x-full'}`
            }>
                <div className='max-w-7xl mx-auto w-full flex flex-col px-4 sm:px-6 pt-24 text-gray-600 font-semibold'>
                    <NavLink to='/' className=' border-gray-800 p-4 hover:text-primary '>Home</NavLink>
                    {!user && (
                        <NavLink to='/about' className=' border-gray-800 p-4  hover:text-primary'>About</NavLink>
                    )}
                    <NavLink to='/browseFood' className=' border-gray-800 p-4  hover:text-primary'>Browse Food</NavLink>
                    {user && (
                        <>
                            <NavLink to='/donateFood' className=' border-gray-800 p-4  hover:text-primary'>Donate Food</NavLink>
                            <NavLink to='/dashboard' className=' border-gray-800 p-4  hover:text-primary'>Dashboard</NavLink>
                            <NavLink to='/complaint' className=' border-gray-800 p-4  hover:text-primary'>Complaint</NavLink>
                            <NavLink to='/dashboard/profile' className=' border-gray-800 p-4  hover:text-primary'>Profile</NavLink>
                            <NavLink to='/logOut' className=' border-gray-800 p-4  hover:text-primary' onClick={handleLogout}>Log Out</NavLink>
                        </>
                    )}
                </div>
            </div >
        </>
    )
}

export default Navbar