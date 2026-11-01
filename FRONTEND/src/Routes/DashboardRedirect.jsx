import { Navigate } from "react-router-dom";
import DonorDashboard from "../pages/dashboard/DonorDashboard";
import ReceiverDashboard from "../pages/dashboard/ReceiverDashboard";

const DashboardRedirect = () => {
  const user = JSON.parse(localStorage.getItem("user")|| "null");

  if (!user) {
    return <Navigate to="/signIn" replace />;
  }

  if (user?.role === "donor") {
    return <DonorDashboard />
  }

  if (user?.role === "receiver") {
    return <ReceiverDashboard/>;
  }

  if (user?.role === "admin") {
    return <Navigate to="/admin" replace/>;
  }

  return <Navigate to="/signIn" replace/>;
};

export default DashboardRedirect;