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