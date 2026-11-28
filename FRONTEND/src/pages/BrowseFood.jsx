
import React, { useEffect, useState } from 'react';
import DonationCard from '../components/DonationCard';
import { CiSearch } from "react-icons/ci";
import { IoClose } from "react-icons/io5";
import { getFoodDonations, getFoodItems } from '../api/ProductApi';

const foodTypes = [
  { label: 'All', value: '' },
  { label: 'Veg', value: 'Vegetarian' },
  { label: 'Non-Veg', value: 'Non-Vegetarian' },
  { label: 'Vegan', value: 'Vegan' },
];

const BrowseFood = () => {
  const [donations, setDonations] = useState([]);
  const [itemDonation, setItemDonation] = useState([]);
  const [category, setCategory] = useState('');
  const [foodType, setFoodType] = useState('');
  const [status, setStatus] = useState('available');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const getData = async () => {
      try {
        const [donationData, itemData] = await Promise.all([
          getFoodDonations(),
          getFoodItems(),
        ]);

        setDonations(donationData);
        setItemDonation(itemData);
      } catch (error) {
        console.log(error);
      }
    };

    getData();
  }, []);

  const filteredDonations = donations.filter((donation) => {
    const searchText = search.trim().toLowerCase();
    const donationCategory =
      donation.item?.category ||
      itemDonation.find((foodItem) => foodItem.id === donation.itemId)?.category ||
      '';

    const matchesSearch = !searchText || [donation.foodName, donation.description, donation.location, donationCategory]
      .some((value) => (value || '').toLowerCase().includes(searchText));
    const matchesCategory = !category || donationCategory.toLowerCase() === category.toLowerCase();
    const matchesFoodType = !foodType || donation.foodType === foodType;
    const matchesStatus = !status || donation.status === status;

    return matchesSearch && matchesCategory && matchesFoodType && matchesStatus;
  });

  const clearFilters = () => {
    setSearch('');
    setCategory('');
    setFoodType('');
    setStatus('available');
  };

  return (
    <div className="w-full min-h-screen bg-secondary pt-24">
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">

        <div className="mb-8">
          <h2 className="text-4xl font-semibold text-gray-900">
            Browse Available Food
          </h2>
          <p className="text-gray-600 text-lg mt-1">
            Find surplus food near you. Search and filter by category, food type, and status.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-start">

          <aside className="w-full lg:w-72 lg:sticky lg:top-24 shrink-0">
            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Search & Filters</h3>
                <button type="button" onClick={clearFilters} className="text-sm font-medium text-primary hover:text-hoverBtn transition-colors">
                  Clear all
                </button>
              </div>

              <div className="mt-5">
                <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">Search</label>
                <div className="relative">
                  <CiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xl stroke-[1.5]" />
                  <input
                    id="search"
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Food name, description or city"
                    className="bg-white border border-gray-200 rounded-xl pl-10 pr-9 py-2.5 w-full text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all"
                  />
                  {search && (
                    <button type="button" aria-label="Clear search" onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary transition-colors">
                      <IoClose />
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-6 border-t border-gray-100 pt-5 space-y-5">
                <div className="flex flex-col">
                  <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <select name="category" id="category" value={category} onChange={(e) => setCategory(e.target.value)} className="border border-gray-300 rounded-xl px-3 py-2.5 text-sm bg-white outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all">
                    <option value="">All Categories</option>
                    <option value="Cooked Meals">Cooked Meals</option>
                    <option value="Bakery">Bakery</option>
                    <option value="Fruits and Vegetables">Fruits and vegetables</option>
                    <option value="Packed Meals">Packed Meals</option>
                    <option value="Dry Staples">Dry Staples</option>
                  </select>
                </div>

                <div>
                  <span className="block text-sm font-medium text-gray-700 mb-2">Food Type</span>
                  <div className="grid grid-cols-2 gap-2">
                    {foodTypes.map((type) => (
                      <button
                        key={type.label}
                        type="button"
                        onClick={() => setFoodType(type.value)}
                        className={`px-3 py-2 rounded-xl text-sm font-medium border transition-all active:scale-95 ${foodType === type.value ? 'bg-primary text-white border-primary' : 'bg-white text-gray-600 border-gray-300 hover:border-primary hover:text-primary'}`}
                      >
                        {type.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col">
                  <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select name="status" id="status" value={status} onChange={(e) => setStatus(e.target.value)} className="border border-gray-300 rounded-xl px-3 py-2.5 text-sm bg-white outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all">
                    <option value="">All Statuses</option>
                    <option value="available">Available</option>
                    <option value="expired">Expired</option>
                    <option value="requested">Requested</option>
                    <option value="approved">Approved</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>

              <p className="mt-6 border-t border-gray-100 pt-4 text-sm text-gray-500">
                Showing <span className="font-semibold text-primary">{filteredDonations.length}</span> of {donations.length} donations
              </p>
            </div>
          </aside>

          <section className="flex-1 min-w-0 w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-gray-900">Available donations</h3>
              <span className="text-sm text-gray-500">
                {filteredDonations.length} result{filteredDonations.length === 1 ? '' : 's'}
              </span>
            </div>

            {filteredDonations.length > 0 ? (
              <div className="grid sm:grid-cols-2 xl:grid-cols-2 gap-5">
                {filteredDonations.map((donation) => {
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
            ) : (
              <div className="bg-white border border-dashed border-gray-300 rounded-2xl p-12 text-center">
                <CiSearch className="text-5xl text-gray-300 mx-auto stroke-[1.2]" />
                <p className="mt-3 text-lg font-semibold text-gray-800">No food found</p>
                <p className="text-gray-500 mt-1">Try a different search or clear the filters.</p>
                <button type="button" onClick={clearFilters} className="mt-5 bg-primary text-white px-4 py-2 rounded-xl hover:bg-hoverBtn active:scale-95 transition-all">
                  Clear filters
                </button>
              </div>
            )}
          </section>

        </div>
      </div>
    </div>
  );
};

export default BrowseFood;
