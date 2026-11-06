import API_URL from "./config";

export const getUsers=async ()=>{
    const token=localStorage.getItem("token");
  const response = await fetch(`${API_URL}/users`, {
    method:"GET",
    headers: {
        "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    }
  });

  if(!response.ok){
    throw new Error(`HTTP error:${response.status}`);
  }
  return response.json();
};

export const approveUser = async (id) => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/admins/users/${id}/approve`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Failed to approve user");
  }

  return data;
};

export const rejectUser = async (id) => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/admins/users/${id}/reject`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Failed to reject user");
  }

  return data;
};
