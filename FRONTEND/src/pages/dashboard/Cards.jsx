import React from 'react'

const Cards = ({img,heading,subheading,text,className=""}) => {
  return (
    <div className={`bg-white border border-gray-300 rounded-xl p-4 shadow hover:scale-105 transition-all duration-500 cursor-pointer ${className}`}>
       
            <div className='w-10 h-10 bg-other rounded-xl p-2 text-primary flex justify-center items-center'>{img}</div>
            
            <p className='text-2xl pt-1'>{text}</p>
            <p className='text-3xl font-semibold pt-1'>{heading}</p>
            <p className=' text-gray-600 pt-1'>{subheading}</p>
       
    </div>
  )
}

export default Cards