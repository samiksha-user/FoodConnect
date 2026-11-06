import React, { useState } from 'react'
import { FiUser } from "react-icons/fi";
import { MdLocalPhone } from "react-icons/md";
import { FaLocationDot } from "react-icons/fa6";
import { GrOrganization } from "react-icons/gr";
import { FiEdit } from "react-icons/fi";

const Profile = () => {

    const user = JSON.parse(localStorage.getItem('user') || 'null');

    const [formState, setFormState] = useState(false)
    const [formData, setformData] = useState({})

    if (!user) {
        return <p>Please sig in to view your profile</p>
    }

    const handleUpdate = async (e) => {
        e.preventDefault();

        try {
            const token = localStorage.getItem('token');

            const response = await fetch('http://localhost:3000/api/users',

                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(formData)
                }
            );
            const data = await response.json();
            if (response.ok) {
                localStorage.setItem('user', JSON.stringify(data.user));
                alert("profile updated succressfully!");
                setFormState(false);
            } else {
                alert(data.message || 'Failed to update profile');
            }


        } catch (error) {
            console.error(error);
            alert('Something went wrong');
        }
    };
    return (
        <div className='bg-secondary min-h-screen pt-24 px-10'>
            <div className='mx-auto lg:w-1/2 py-10'>

                <div >
                    <h3 className='text-3xl font-bold'>My Profile</h3>
                    <p className='text-gray-500 '>Manage your account information and preferences.</p>
                </div>

                <div className='bg-[linear-gradient(to_bottom,var(--color-primary)_50%,white_50%)]  rounded-3xl p-3 md:flex  justify-between md:h-45 mt-8 border border-gray-200'>
                    <div className='flex  gap-5 pt-10 px-3'>
                        <div className='w-25 h-25 bg-white rounded-2xl flex justify-center items-center shadow'>
                            <div className='bg-other w-23 h-23 rounded-2xl flex justify-center items-center '>
                                <p className='text-4xl font-extrabold text-hoverBtn'>{user?.name?.charAt(0).toUpperCase() || '?'}</p>
                            </div>
                        </div>
                        <div className='pt-1'>
                            <h3 className='text-3xl font-semibold capitalize'>{user?.name}</h3>
                            <p className='text-gray-600 uppercase'>{user?.role}</p>
                            <p>{user?.email}</p>

                        </div>
                    </div>

                    <button className='mt-3 md:mt-auto  w-fit px-2 md:px-5 py-2 md:py-3 mx-3 bg-white border border-gray-200 rounded-xl flex justify-center items-center md:gap-1 text-gray-700 cursor-pointer hover:bg-gray-50 transition-all' onClick={() => setFormState(!formState)}> <FiEdit /><span>Edit profile</span></button>
                </div>

                {/*EDit data */}
                {user?.role !== 'admin' && formState && (

                    <div className='bg-white rounded-2xl px-5 py-5 mt-7  border border-gray-200'>
                        <form onSubmit={handleUpdate}>
                            <div className='pb-4'>
                                <label htmlFor="" className='text-gray-600'>Full Name</label>
                                <input type="text" defaultValue={user?.name} onChange={(e) => setformData({ ...formData, name: e.target.value })} className='w-full border-gray-300 rounded-2xl px-4 py-2 focus:border-primary outline-none border-2' />
                            </div>
                            <div className='pb-4'>
                                <label htmlFor="" className='text-gray-600'>Email</label>
                                <input type="text" defaultValue={user?.email} onChange={(e) => setformData({ ...formData, email: e.target.value })} className='w-full border-gray-300 rounded-2xl px-4 py-2 focus:border-primary outline-none border-2' />
                            </div>
                            <div className='pb-4'>
                                <label htmlFor="" className='text-gray-600'>Phone</label>
                                <input type="text" defaultValue={user?.phone} onChange={(e) => setformData({ ...formData, phone: e.target.value })} className='w-full border-gray-300 rounded-2xl px-4 py-2 focus:border-primary outline-none border-2' />
                            </div>
                            <div className='pb-4'>
                                <label htmlFor="" className='text-gray-600'>Address</label>
                                <input type="text" defaultValue={user?.address} onChange={(e) => setformData({ ...formData, address: e.target.value })} className='w-full border-gray-300 rounded-2xl px-4 py-2 focus:border-primary outline-none border-2' />
                            </div>
                            <div className='pb-4'>
                                <label htmlFor="" className='text-gray-600'>Role</label>
                                <input type="text" defaultValue={user?.role} onChange={(e) => setformData({ ...formData, role: e.target.value })} className='w-full border-gray-300 rounded-2xl px-4 py-2 focus:border-primary outline-none border-2' />
                            </div>
                            <div className='grid grid-cols-2 gap-2 pb-4'>
                                <div>
                                    <label htmlFor="" className='text-gray-600'>{user.role === 'donor' ? "Business Name" : "Organization"}</label>
                                    <input type="text" defaultValue={user?.role === 'donor' ? user?.donor?.businessName ?? 'Not provided' : user?.receiver?.organizationName ?? 'NOt Provided'} onChange={(e) => setformData({ ...formData, district: e.target.value })} className='w-full border-gray-300 rounded-2xl px-4 py-2 focus:border-primary outline-none border-2' />
                                </div>
                                <div>
                                    <label htmlFor="" className='text-gray-600'>{user.role === 'donor' ? "Donor Type" : "Organization Type"}</label>
                                    <input type="text" defaultValue={user?.role === 'donor' ? user?.donor?.type ?? 'Not Provided' : user?.receiver?.type ?? 'Not provided'} onChange={(e) => setformData({ ...formData, city: e.target.value })} className='w-full border-gray-300 rounded-2xl px-4 py-2 focus:border-primary outline-none border-2' />
                                </div>

                            </div>
                            <div className='grid grid-cols-[1fr_85px] gap-3 '>
                                <button className='bg-primary border-none px-4 py-2 rounded-2xl text-white' type='submit'>Save Changes</button>
                                <button className='w-fit border border-gray-400 px-4 py-2 rounded-2xl'>Cancel</button>
                            </div>
                        </form>
                    </div>
                )}



                {/*EDit Admin data */}
                {user?.role == 'admin' && formState && (

                    <div className='bg-white rounded-2xl px-5 py-5 mt-7  border border-gray-200'>
                        <form onSubmit={handleUpdate}>
                            <div className='pb-4'>
                                <label htmlFor="" className='text-gray-600'>Full Name</label>
                                <input type="text" defaultValue={user?.name} onChange={(e) => setformData({ ...formData, name: e.target.value })} className='w-full border-gray-300 rounded-2xl px-4 py-2 focus:border-primary outline-none border-2' />
                            </div>
                            <div className='pb-4'>
                                <label htmlFor="" className='text-gray-600'>Email</label>
                                <input type="text" defaultValue={user?.email} onChange={(e) => setformData({ ...formData, email: e.target.value })} className='w-full border-gray-300 rounded-2xl px-4 py-2 focus:border-primary outline-none border-2' />
                            </div>


                            <div className='grid grid-cols-[1fr_85px] gap-3 '>
                                <button className='bg-primary border-none px-4 py-2 rounded-2xl text-white' type='submit'>Save Changes</button>
                                <button className='w-fit border border-gray-400 px-4 py-2 rounded-2xl'>Cancel</button>
                            </div>
                        </form>
                    </div>
                )}
                {/* displaying detail */}
                {user?.role !== 'admin' && !formState && (
                    <div className=' mt-5 bg-white  rounded-3xl p-3 h-52 border border-gray-200'>
                        <div className='grid grid-cols-2 p-2'>
                            <div className='flex gap-2 items-center pb-2'>
                                <div className='w-10 h-10  bg-gray-200 flex justify-center items-center rounded-xl'>
                                    <FiUser size={20} className='text-gray-600' />
                                </div>
                                <div className='pb-2'>
                                    <h4 className='text-gray-500 '>FULL NAME</h4>
                                    <p>{user?.name}</p>
                                </div>
                            </div>
                            <div className='flex gap-2 items-center pb-2'>
                                <div className='w-10 h-10  bg-gray-200 flex justify-center items-center rounded-xl'>
                                    <GrOrganization size={20} className='text-gray-600' />
                                </div>
                                <div className='pb-2'>
                                    <h4 className='text-gray-500 '>{user.role === 'donor' ? "Business Name" : "ORGANIZATION"}</h4>
                                    <p>{user?.role === 'donor' ? user?.donor?.businessName ?? 'Not Provided' : user?.receiver?.organizationName ?? 'Not Provided'}</p></div>
                            </div>
                            <div className='flex gap-2 items-center pb-2'>
                                <div className='w-10 h-10  bg-gray-200 flex justify-center items-center rounded-xl'>
                                    <MdLocalPhone size={20} className='text-gray-600' />
                                </div>
                                <div >
                                    <h4 className='text-gray-500 '>PHONE</h4>
                                    <p>{user?.phone}</p>
                                </div>
                            </div>
                            <div className='flex gap-2 items-center pb-2'>
                                <div className='w-10 h-10  bg-gray-200 flex justify-center items-center rounded-xl'>
                                    <FaLocationDot size={20} className='text-gray-600' />
                                </div>
                                <div >
                                    <h4 className='text-gray-500 '>{user?.role === 'donor' ? "Donor Type" : "Organization Type"}</h4>
                                    <p>{user?.role === 'donor' ? user?.donor?.type ?? 'Not Provided' : user?.receiver?.type ?? 'Not Provided'}</p>
                                </div>


                            </div>
                            <div className='flex gap-2 items-center'>
                                <div className='w-10 h-10  bg-gray-200 flex justify-center items-center rounded-xl'>
                                    <FaLocationDot size={20} className='text-gray-600' />
                                </div>
                                <div >
                                    <h4 className='text-gray-500 '>Address</h4>
                                    <p>{user?.address}</p>
                                </div>


                            </div>
                        </div>
                    </div>
                )}

            </div>
        </div>
    )
}

export default Profile