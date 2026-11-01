import React from 'react'
import ImpactCard from './ImpactCard'
import { FaHandHoldingHeart } from "react-icons/fa";
import { FaLeaf } from "react-icons/fa";

import { FaCircleCheck } from "react-icons/fa6";
import { BsShieldFillCheck } from "react-icons/bs";

const ImpactSection = () => {
    return (
        <div className='w-full border border-gray-300 bg-white'>
            <div className='max-w-7xl mx-auto w-full grid sm:grid-cols-2 lg:grid-cols-4 gap-6 px-4 sm:px-6 lg:px-8 py-10 lg:py-16'>

            <ImpactCard title="Meals resued" price="12,480" time="sine launch"  img={<FaHandHoldingHeart  size={20}/>}/>
            <ImpactCard title="Food shared" price="175+ kg" time="listed this week"  img={<FaLeaf size={20}/>}/>
            <ImpactCard title="Completed distribution" price={2} time="closed records" img={<FaCircleCheck size={20} />} />
            <ImpactCard title="Verified partners" price={86} time="NGOs & shelters" img={<BsShieldFillCheck size={20}/>}/>

        </div>
        </div>


    )
}

export default ImpactSection