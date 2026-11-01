import React from 'react'

const ImpactCard = ({title,price,time,img}) => {
  return (
    <div>
         <div className='border border-gray-300 p-6 rounded-xl bg-secondary/50 shadow-md flex justify-between hover:scale-105 transition-all'>
        <div>
            <p className='text-gray-500'>{title}</p>
        <h2 className='text-3xl font-semibold'>{price}</h2>
        <p className='text-gray-500'>{time}</p>
        </div>
        <div className='w-10 h-10 bg-other rounded-xl p-2 text-primary'>
           {img}
        </div>
    </div>
    </div>
  )
}

export default ImpactCard