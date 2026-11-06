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

export const getMyFoodDonations = async () => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/food-donations/my`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch my food donations");
  }

  return response.json();
};

export const deleteFoodDonation = async (id) => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/food-donations/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Failed to delete donation");
  }

  return data;
};

export const updateFoodDonation = async (id, updates) => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/food-donations/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(updates),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Failed to update donation");
  }

  return data;
};