import API_URL from "./config";

// Get receiver's donation requests
export const getDonationRequests = async () => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/donation-requests/my`, {
    
    headers: {
      
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch donation requests");
  }

  return response.json();
};

// cancel request
export const cancelDonationRequest = async (id) => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/donation-requests/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to cancel request");
  }
}

//set
export const sendDonationRequest = async (donationId, message, quantity) => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/donation-requests`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      donationId: Number(donationId),
      message: message.trim(),
      quantity: Number(quantity),
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to send donation request");
  }

  return data;
};