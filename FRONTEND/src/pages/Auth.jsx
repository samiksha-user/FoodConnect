import React, { useState } from 'react'
import Register from './auth/Register'
import SignIn from './auth/SignIn'

const Auth = () => {
  const [active, setactive] = useState("donor")
 

  return (
    <div className='w-full pt-24 bg-secondary min-h-screen'>
      <div className='max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-10 pb-10'>
        {/* left div */}
        <div className='pt-15'>
          <h2 className='text-4xl font-semibold'>Join the food rescue network</h2>
          <p className='text-lg text-gray-500 py-5'>
            Choose how you want to take part. Receivers are verified by our team before they can collect food, so every donation stays safe and accountable.
          </p>
          <div className='flex gap-4 flex-col'>
            <div
              className={`border rounded-xl px-4 py-3 shadow cursor-pointer ${active === 'donor' ? 'bg-other border-primary/50 border-2' : 'bg-white border-gray-300'}`}
              onClick={() => setactive('donor')}
            >
              <h3 className='font-bold'>I want to donate</h3>
              <p className='text-gray-500'>Restaurant, hotel, bakery, shop, household or event organiser</p>
            </div>

            <div
              className={`border rounded-xl px-4 py-3 shadow cursor-pointer ${active === 'receiver' ? 'bg-other border-primary/50 border-2' : 'bg-white border-gray-300'}`}
              onClick={() => setactive('receiver')}
            >
              <h3 className='font-bold'>I need food</h3>
              <p className='text-gray-500'>NGOs, shelter, community kitchen or individual in need</p>
            </div>

          </div>
        </div>

        {/* right div */}
        <div>
          <Register role={active} />
        </div>
      </div>
    </div>
  )
}

export default Auth
