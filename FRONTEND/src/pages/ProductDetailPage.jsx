import React, { useEffect, useState } from 'react'
import { getFoodDonationById, getFoodItems } from '../api/ProductApi'
import { ImSpoonKnife } from "react-icons/im";
import { FaRegClock } from "react-icons/fa";
import { FaLocationDot } from "react-icons/fa6";
import ExpiryStatus from '../components/ExpiryStatus';
import { FaRegHeart } from "react-icons/fa";
import { GrOrganization } from "react-icons/gr";
import { useNavigate, useParams } from 'react-router-dom';
import { FiUser } from "react-icons/fi";
import { FaArrowLeft } from "react-icons/fa6";
import { FiMessageSquare } from "react-icons/fi";

import RequestModal from '../components/RequestModal';
import { sendDonationRequest } from '../api/donationRequestApi';

const ProductDetailPage = () => {


    const user = JSON.parse(localStorage.getItem('user'))
    const [donations, setDonations] = useState([]);
    const [itemDonation, setItemDonation] = useState([]);
    const [showRequestModal, setshowRequestModal] = useState(false)
    console.log(donations);

    const navigate = useNavigate();

    const { id } = useParams();
    console.log(id);

    const donationStatus = String(donations?.status || "").toLowerCase();
    const canRequestDonation = donationStatus === "available";


    useEffect(() => {
        const getData = async () => {
            try {

                const [donationData, itemData] = await Promise.all([
                    //apis
                    getFoodDonationById(id),
                    getFoodItems()

                ])
                console.log(donationData);
                console.log(itemData);

                setDonations(donationData);
                setItemDonation(itemData);
            } catch (error) {
                console.log(error);
            }
        }
        getData();


    }, [id]);

    const handleSendRequest = async(message,quantity)=>{
        try{
            await sendDonationRequest(id,message,quantity);
            alert("Food request sent successfully!");
            setshowRequestModal(false);
            }catch(error){
                console.log(error);
                alert(error.message||"Failed to send requests");
        }
    }


    return (
        <div className='bg-secondary min-h-screen px-4 lg:px-16'>
            <div className='pt-30 px-2 md:px-10  lg:px-24'>
                {/* show if user is not login */}
                {!user && (
                    <div className='mx-auto mb-6 max-w-xl rounded-2xl bg-white p-6 shadow-sm'>
                        <div className='flex flex-col justify-center items-center text-center'>
                            <FaRegHeart className='text-primary' size={30} />
                            <p>Want to request this food?</p>
                            <p className='text-gray-600'>Sign in to send a request to the donor.</p>
                        </div>
                        <button className='bg-primary text-white px-4 py-2 rounded-2xl w-full mt-2 cursor-pointer' onClick={() => navigate('/signIn')}>Sign In to Request</button>
                    </div>
                )}

                {/* back button */}

                {user && (
                    <button className='px-4 py-2 rounded-xl  flex gap-2 items-center text-gray-600 hover:bg-gray-100' onClick={() => navigate('/browseFood')}>
                        <FaArrowLeft />
                        <p> Back to Browse</p>
                    </button>
                )}

            </div>



            {user && (

                <div className=' grid  grid-cols-1 lg:grid-cols-[2fr_1fr] px-2 md:px-10  lg:px-24 max-w-7xl gap-9'>
                    <div className='bg-white rounded-2xl min-w-0 pb-4 my-6'>
                        <img className='w-full h-50 md:h-100 rounded-t-2xl object-cover' src={donations?.image} alt="" />
                        <div className='px-4 pt-2'>
                            <div className='flex gap-6 py-2'>
                                <p className='px-2 rounded-xl bg-red-200 text-red-600 text-sm flex justify-center items-center'>{donations?.status} </p>
                                <p className='px-2 rounded-xl bg-green-200 text-green-900 text-sm flex justify-center items-center'>{donations?.foodType}</p>
                                <p className='px-2 rounded-xl bg-other text-hoverBtn text-sm flex justify-center items-center'>{donations?.item?.category}</p>
                            </div>

                            <div className='pt-2'>
                                <h3 className='capitalize font-semibold text-xl'>{donations?.foodName}</h3>
                                <p className='text-gray-600'>{donations?.description}</p>
                            </div>

                            <div className=' flex gap-3 md:gap-10 items-center pt-4'>
                                <div className='bg-gray-100 w-30 h-25 rounded-2xl flex flex-col justify-center items-center text-sm '>
                                    <ImSpoonKnife size={20} className='text-primary' />
                                    <p>{donations[0]?.quantity}{itemDonation[0]?.unit}</p>
                                    <p className='text-gray-600'>Quantity</p>
                                </div>
                                <div className='bg-gray-100 w-30 h-25 rounded-2xl  flex flex-col justify-center items-center text-sm'>
                                    <FaRegClock size={20} className='text-primary' />
                                    <ExpiryStatus expiryDate={donations?.expiryDate} />
                                </div>
                                <div className='bg-gray-100 w-30 h-25 rounded-2xl  flex flex-col justify-center items-center text-sm gap-2 p-3'>
                                    <FaLocationDot size={20} className='text-primary shrink-0' />
                                    <p className="text-center break-words w-full">
                                        {donations?.location || 'Location unavailable'}
                                    </p>
                                </div>
                            </div>
                        </div>


                    </div>

                    {/* right div */}

                    <div className='my-6'>
                        <div className='bg-white rounded-2xl py-3'>
                            <div className='flex flex-col gap-1 px-3'>
                                <div className='pl-2'>
                                    <p className='text-gray-400 uppercase font-bold'>{'donor'}</p>
                                </div>

                                <div className='flex gap-5'>
                                    <div className='w-16 h-16 bg-white rounded-2xl flex justify-center items-center shadow'>
                                        <div className='bg-other w-15 h-15 rounded-2xl flex justify-center items-center '>
                                            <p className='text-4xl font-extrabold text-hoverBtn'>{donations?.donor?.user?.name?.charAt(0).toUpperCase() || '?'}</p>
                                        </div>
                                    </div>
                                    <div className='pt-1'>
                                        <h3 className='text-3xl  capitalize'>{donations?.donor?.user?.name}</h3>
                                        <div className='flex gap-1 justify-center items-center text-gray-500'>
                                            <GrOrganization />
                                            <p>{donations?.donor?.businessName ?? 'Not provided'}</p>

                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* //right 2nd div */}

                        {user?.role === 'donor' && (
                            <div className='bg-white mt-5 rounded-2xl'>

                                <div className=' flex flex-col justify-center items-center text-gray-400 py-4'>
                                    <FiUser size={40} />
                                    <p className='tet-gray-400'>No requests yet for this donation.</p>
                                </div>
                            </div>
                        )}


                        {user?.role === 'receiver' && canRequestDonation && (
                            <div className='bg-white mt-5 rounded-2xl'>

                                <div className=' flex flex-col py-4 px-4'>
                                    <p className='text-lg'>Request this donation</p>
                                    <p className='text-gray-500 pb-3'>Send a message to the donor explaining who this food will serve.</p>
                                    <button onClick={() => setshowRequestModal(true)} className='bg-primary text-white w-full px-4 py-2 rounded-2xl flex justify-center items-center gap-1 hover:bg-hoverBtn  cursor-pointer'> <FiMessageSquare /> <span >Send Request</span></button>
                                </div>
                            </div>
                        )}

                        {user?.role === 'receiver' && !canRequestDonation && (
                            <div className='bg-white mt-5 rounded-2xl p-4'>
                                <p className='text-gray-600'>This donation is no longer available for requests.</p>
                            </div>
                        )}

                        {showRequestModal && user?.role === 'receiver' && canRequestDonation && (
                            <RequestModal
                                donations={donations}
                                onClose={()=>setshowRequestModal(false)}
                                onSubmit={handleSendRequest}
                            />
                        )}

                    </div>

                </div>

            )}
        </div>
    )
}

export default ProductDetailPage
