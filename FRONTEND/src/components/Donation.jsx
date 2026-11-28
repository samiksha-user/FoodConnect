import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DonationCard from './DonationCard';
import { getFoodDonations, getFoodItems } from '../api/ProductApi';

const AvailableNow = () => {
  const [donations, setDonations] = useState([]);
  const [itemDonation, setItemDonation] = useState([]);
  const navigate = useNavigate();

  const handlePostDonation = () => {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    navigate(user ? '/donateFood' : '/signIn');
  };

  const handleCreateAccount = () => {
    navigate('/register');
  };

  useEffect(() => {
    const getData = async () => {
      try {
        const [donationData, itemData] = await Promise.all([
          //apis
         getFoodDonations(),
         getFoodItems()
        ]);

        setDonations(donationData);
        setItemDonation(itemData);
      } catch (error) {
        console.log(error);
      }
    };

    getData();
  }, []);

  return (
    <div className="w-full bg-secondary/50">
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
      
      <div className="py-4">
        <h2 className="text-4xl font-semibold">
          Available right now
        </h2>

        <p className="text-gray-600 text-lg">
          Fresh listings from donors near you.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 py-2">
        {donations.map((donation) => {
          const item = itemDonation.find(
            (foodItem) => foodItem.id === donation.itemId
          );

          return (
            <DonationCard
              key={donation.id}
              donation={donation}
              unit={item}
            />
          );
        })}
      </div>

      <div className="bg-primary rounded-xl p-10 flex flex-col lg:flex-row justify-between lg:items-center mt-13 max-w-7xl mx-auto w-full">
        
        <div className="text-white">
          <h2 className="text-4xl font-semibold py-3">
            Have surplus food today?
          </h2>

          <p className="pb-3 text-lg">
            Post it in under a minute. A verified organization near you
            can collect it before it expires.
          </p>
        </div>

        <div className="flex gap-6 pt-2">
          <button onClick={handlePostDonation} className="px-4 py-2 bg-white text-black rounded-xl">
            Post a donation
          </button>

          <button onClick={handleCreateAccount} className="border border-white px-4 py-2 rounded-xl text-white">
            Create account
          </button>
        </div>
      </div>

    </div>
    </div>
  );
};

export default AvailableNow;