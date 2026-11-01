import React from 'react'

const WorksCard = ({ step, title, subtitle, img }) => {
  return (
    <div>

      <div className='border border-gray-300 p-6 rounded-xl bg-white shadow-md flex flex-col hover:scale-105 transition-all'>

        <div className='w-10 h-10 bg-other rounded-xl p-2 text-primary'>
          {img}
        </div>

        <div className='pt-3'>
          <h3 className='text-primary'>{step}</h3>
          <h2 className='text-xl font-semibold pb-1'>{title}</h2>
          <p className='text-gray-500 text-sm'>{subtitle}</p>
        </div>

      </div>
    </div>
  )
}

export default WorksCard