import React from 'react'
import Hero from '../components/Hero'
import ImpactSection from '../components/ImpactSection'
import ItsWorks from '../components/ItsWorks'
import Donation from '../components/Donation'
import Footer from '../components/Footer'

const Home = () => {
  return (
    <div className='w-full max-w-[100vw] overflow-x-hidden'>
        <Hero/>
        <ImpactSection/>
        <ItsWorks/>
        <Donation/>
      
    </div>
  )
}

export default Home