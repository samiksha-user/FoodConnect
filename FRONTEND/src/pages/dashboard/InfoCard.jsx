import React from 'react'

const InfoCard = ({img,heading,info,subHeading,btn}) => {
    return (
        <div className='bg-white border border-gray-200 rounded-2xl px-6 py-3  hover:shadow-md transition-all duration-500 flex justify-between items-center cursor-pointer'>
            <div className='flex'>
                <img src={img} alt="" className='w-30 h-20 cover-full rounded-xl'/>
                <div className='flex flex-col px-4'>
                    <h3 className='text-xl'>{heading}</h3>
                     <p className='text-gray-500'>{subHeading}</p>
                    <p className='text-gray-500'>{info}</p>
                </div>
            </div>

            <button className='bg-green-50
             text-green-800 px-4 py-1 rounded-2xl'>{btn}</button>
        </div>
    )
}

export default InfoCard