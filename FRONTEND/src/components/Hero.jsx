import React from 'react';
import { useNavigate } from 'react-router-dom';
import heroImage from '../assets/hero-img1.png'
import { BsShieldCheck } from "react-icons/bs";
import { LuUsers } from "react-icons/lu";
import { FaLeaf } from "react-icons/fa";
import { FaRegHeart } from "react-icons/fa";
import { FaArrowRight } from "react-icons/fa6";

const Hero = () => {
  const navigate = useNavigate();

  const handleJoinMovement = () => {
    const token = localStorage.getItem('token');
    navigate(token ? '/dashboard' : '/signIn');
  };

  return (
    <div className='w-full bg-gradient-to-b from-orange-50 via-amber-50 to-white pt-20'>

      <div className='max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 grid items-center gap-10   grid-cols-1 lg:grid-cols-2 py-20  '>

        {/* left div */}
        <div className=' '>
          <div className='w-fit text-primary bg-other rounded-xl px-3 flex gap-1 items-center'><FaLeaf/> <span>Together against hunger in Nepal</span> </div>
          <h1 className='text-4xl md:text-6xl font-semibold mt-10 '>No food wasted.  </h1>
          <h1 className='text-4xl md:text-6xl font-semibold  text-primary'>No one hungry.</h1>
          <p className='text-gray-600 text-lg md:text-xl max-w-xl mt-6 text-justify'>Making every extra meal count. Connecting food, people, and communities for a better tomorrow.</p>

          <div className='flex gap-5'>
            <button onClick={handleJoinMovement} className='bg-primary text-white rounded-xl px-3 py-2 mt-6  active:scale-95 transition-all flex items-center md:gap-2 hover:bg-hoverBtn text-sm sm:text-base'><FaRegHeart/><span>Join the Movement</span></button>
            
            <button onClick={() => navigate('/browseFood')} className='bg-white text-gray-700 rounded-xl px-3 py-2 mt-6 border border-gray-300 hover:bg-other  active:scale-95 transition-all flex gap-2 items-center text-sm sm:text-base'> <p>Browse Available Food </p><FaArrowRight /> </button>
          </div>

          <div className='flex py-6 gap-2 '>
            <div className='flex gap-2 items-center text-gray-600'>  <BsShieldCheck className='text-primary' />
              <p>Verified receivers only</p></div>
            <div className='flex gap-2 items-center text-gray-600'>
              <LuUsers className='text-primary' />
              <p>Community run</p>
            </div>
          </div>
        </div>

        {/* right div */}
        <div className='overflow-hidden'>
          <img src={heroImage} alt="hero-image" className='w-full max-w-[700px] h-[400px] object-cover rounded-2xl mx-auto' />
        </div>

      </div>

    </div>
  )
}

export default Hero