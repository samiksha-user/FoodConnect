import React from 'react'
import WorksCard from './WorksCard'
import { FaHandHoldingHeart } from "react-icons/fa";
import { LuNotepadText } from "react-icons/lu";
import { MdOutlineLocalShipping } from "react-icons/md";
import { FaCircleCheck } from "react-icons/fa6";

const ItsWorks = () => {
  return (
   <div className='w-full border border-gray-300 bg-secondary'>
    <div className='max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10'>
   

    <div>
        <h1 className='text-4xl font-semibold'>How it works</h1>
   <p className='text-gray-500 text-lg pt-3 pb-10'>One simple flow from surplus to served - everyone sees the same status at every stage.</p>
   </div>
       <div className='grid gap-10 md:grid-cols-2 lg:grid-cols-4'>
        <WorksCard step='Step 1' title='Donor posts food' subtitle="Add what's left over, how much, and when it can be collected.Takes under a minute." img={<FaHandHoldingHeart size={25}/>}/>
        <WorksCard step='Step 2' title='Receiver requests it' subtitle="Verified NGOs, shelters and community kitchens nearby request the quantity they need." img={<LuNotepadText  size={25}/>}/>
        <WorksCard step='Step 3' title='Pickup is arranged' subtitle="The donor approves, marks the food ready, and both sides see the same live status." img={<MdOutlineLocalShipping  size={25}/>}/>
        <WorksCard step='Step 4' title='Distribution completed' subtitle="The record is closed and the meals rescued are added to community impact statistics." img={<FaCircleCheck size={25}/>}/>
    
    </div>
   </div>
   </div>
  )
}

export default ItsWorks