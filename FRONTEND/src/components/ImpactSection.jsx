import React from 'react'
import ImpactCard from './ImpactCard'
import { FaHandHoldingHeart, FaLeaf, FaChartLine } from "react-icons/fa";
import { FaCircleCheck } from "react-icons/fa6";
import { BsShieldFillCheck } from "react-icons/bs";

const ImpactSection = () => {
    return (
        <section className='w-full border-y border-orange-100 bg-gradient-to-b from-secondary/70 via-white to-white'>
            <div className='max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 lg:py-16'>
                <div className='flex flex-col gap-5 md:flex-row md:items-end md:justify-between'>
                    <div>
                        <span className='inline-flex items-center gap-2 rounded-full bg-other px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary'>
                            <FaChartLine size={13} />
                            Community impact
                        </span>
                        <h2 className='mt-4 text-3xl font-semibold text-gray-900 sm:text-4xl'>
                            Every shared meal adds up.
                        </h2>
                        <p className='mt-3 max-w-2xl text-gray-500'>
                            A snapshot of what donors and receivers are achieving together.
                        </p>
                    </div>
                    <p className='text-sm text-gray-500'>Updated as the community grows</p>
                </div>

                <div className='mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4'>
                    <ImpactCard
                        title='Meals rescued'
                        value='12,480'
                        caption='Since launch'
                        badge='Milestone'
                        tone='orange'
                        icon={<FaHandHoldingHeart size={24} />}
                    />
                    <ImpactCard
                        title='Food shared'
                        value='175+ kg'
                        caption='Listed this week'
                        badge='This week'
                        tone='green'
                        icon={<FaLeaf size={24} />}
                    />
                    <ImpactCard
                        title='Completed distributions'
                        value={2}
                        caption='Closed records'
                        badge='Tracked'
                        tone='blue'
                        icon={<FaCircleCheck size={24} />}
                    />
                    <ImpactCard
                        title='Verified partners'
                        value={86}
                        caption='NGOs & shelters'
                        badge='Verified'
                        tone='violet'
                        icon={<BsShieldFillCheck size={24} />}
                    />
                </div>
            </div>
        </section>
    )
}

export default ImpactSection
