import React from 'react'
import { useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import { Route, Routes ,Navigate} from 'react-router-dom'
import DonateFood from './pages/DonateFood'
import Role from './pages/Auth'
import Footer from './components/Footer'
import { ToastContainer } from 'react-toastify'
import ProtectedRoute from './Routes/ProtectedRoute'
import DashboardRedirect from './Routes/DashboardRedirect'
import SignIn from './pages/auth/SignIn'
import BrowseFood from './pages/BrowseFood'
import Profile from './pages/Profile'
import ProductDetailPage from './pages/ProductDetailPage'
import RequestDonation from './components/RequestModal'
import AdminDashboard from './pages/dashboard/AdminDashboard'
import Complaint from './pages/Complaint'
import About from './pages/About'

const HomeRoute=()=>{
  const user=JSON.parse(localStorage.getItem("user")||"null");

  if(user?.role === "admin"){
    return <Navigate to="/admin" replace/>
  }
  return<Home/>
};

const App = () => {
   const location = useLocation()

  const isAdminPage = location.pathname.startsWith('/admin')
  return (
    <div className='w-full min-h-screen bg-white overflow-x-hidden'>
        <ToastContainer />
         {!isAdminPage && <Navbar />}
      <Routes>
        <Route path="/" element={<HomeRoute/>} />
        <Route path="/browseFood" element={<BrowseFood />} />
        <Route path="/about" element={<About />} />
        <Route path="/donateFood" element={<DonateFood />} />
        <Route path="/complaint" element={
          <ProtectedRoute>
            <Complaint />
          </ProtectedRoute>} />
        <Route path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardRedirect />
            </ProtectedRoute>} />
        <Route path="/signIn" element={<SignIn />} />
        <Route path="/register" element={<Role />} />
        <Route path="/dashboard/profile" element={<Profile />} />
        <Route path="/food/:id" element={<ProductDetailPage/>} />
        <Route path="/req" element={<RequestDonation/>} />
        <Route path="/admin" element={
          <ProtectedRoute role="admin">
            <AdminDashboard/>
          </ProtectedRoute>} />
      </Routes>
       {!isAdminPage && <Footer />}
    </div>
  )
}

export default App