import API_URL from "./config";

export const getFoodDonations=async ()=>{
  const response = await fetch(`${API_URL}/food-donations`);

  if(!response.ok){
    throw new Error('Failed to fetch food donations');
  }
  return response.json();
};


export const getFoodItems=async ()=>{
  const response = await fetch(`${API_URL}/food-items`);

  if(!response.ok){
    throw new Error('Failed to fetch food items');
  }
  return response.json();
};

export const getFoodDonationById = async (id) => {
  const response = await fetch(`${API_URL}/food-donations/${id}`);

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Food donation not found');
    }
    throw new Error('Failed to fetch food donation');
  }
  return response.json();
};