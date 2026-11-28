import API_URL from "./config";

export const createComplaint = async (description) => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/complaints`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ description }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Failed to submit complaint");
  }

  return data;
};

export const getMyComplaints = async () => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/complaints/my`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch your complaints");
  }

  return response.json();
};

export const getComplaints = async () => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/complaints`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch complaints");
  }

  return response.json();
};

export const updateComplaint = async (id, updates) => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/complaints/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(updates),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Failed to update complaint");
  }

  return data;
};

export const deleteComplaint = async (id) => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/complaints/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Failed to delete complaint");
  }

  return data;
};
