import React from 'react'
import { FaHeart, FaHandsHelping, FaLeaf, FaRecycle } from 'react-icons/fa'
import { useNavigate } from 'react-router-dom'

const About = () => {
  const navigate = useNavigate();

  const steps = [
    {
      icon: <FaLeaf />,
      title: 'Donors share food',
      text: 'Restaurants, hotels, and households post extra food that is still safe to eat.',
    },
    {
      icon: <FaHandsHelping />,
      title: 'Receivers request it',
      text: 'Verified receivers browse available donations and request what they need.',
    },
    {
      icon: <FaRecycle />,
      title: 'Food reaches people',
      text: 'Approved requests connect food with people who can use it instead of waste.',
    },
  ];

  return (
    <div className='min-h-screen bg-white pt-28 pb-16 px-4 sm:px-6 lg:px-8'>
      <div className='max-w-6xl mx-auto'>
        <div className='text-center max-w-3xl mx-auto'>
          <div className='w-fit mx-auto text-primary bg-other rounded-xl px-3 py-1 flex gap-2 items-center'>
            <FaHeart />
            <span>About FoodConnect</span>
          </div>
          <h1 className='text-4xl sm:text-5xl font-semibold mt-6'>
            Good food should feed people, <span className='text-primary'>not landfills.</span>
          </h1>
          <p className='text-gray-600 text-lg mt-6'>
            FoodConnect connects surplus food with people who need it. Our goal is simple:
            reduce waste, support communities, and make sharing food easy.
          </p>
        </div>

        <section className='mt-16 grid gap-6 md:grid-cols-3'>
          {steps.map((step) => (
            <article key={step.title} className='rounded-2xl border border-gray-200 bg-white p-7 shadow-sm'>
              <div className='w-12 h-12 rounded-xl bg-orange-50 text-primary flex items-center justify-center text-2xl'>
                {step.icon}
              </div>
              <h2 className='text-xl font-semibold mt-5'>{step.title}</h2>
              <p className='text-gray-600 mt-3'>{step.text}</p>
            </article>
          ))}
        </section>

        <section className='mt-16 rounded-3xl bg-primary px-8 py-12 text-center text-white'>
          <h2 className='text-3xl font-semibold'>Ready to help?</h2>
          <p className='mt-3 text-orange-50'>
            Join the movement as a donor or receiver and make every extra meal count.
          </p>
          <div className='mt-7 flex flex-wrap justify-center gap-4'>
            <button
              onClick={() => navigate('/register')}
              className='rounded-xl bg-white px-5 py-3 font-semibold text-primary hover:bg-orange-50 active:scale-95 transition-all'
            >
              Get Started
            </button>
            <button
              onClick={() => navigate('/browseFood')}
              className='rounded-xl border border-white px-5 py-3 font-semibold hover:bg-white/10 active:scale-95 transition-all'
            >
              Browse Food
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}

export default About
