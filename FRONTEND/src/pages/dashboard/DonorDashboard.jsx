import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GoPlus, GoClock } from "react-icons/go";
import { FaRegHeart, FaInbox } from "react-icons/fa";
import { MdOutlinePendingActions } from "react-icons/md";
import { toast } from 'react-toastify'
import Cards from './Cards';
import InfoCard from './InfoCard';
import { getIncomingDonationRequests, updateDonationRequest } from '../../api/donationRequestApi';
import { getMyFoodDonations, deleteFoodDonation, updateFoodDonation } from '../../api/ProductApi';

const DonorDashboard = () => {
  const navigate = useNavigate()

  const [donations, setDonations] = useState([])
  const [donationreq, setDonationreq] = useState([])
  const [request, setRequest] = useState(true)
  const [myDonations, setMyDonations] = useState(false)
  const [loading, setLoading] = useState(true)

  const user = JSON.parse(localStorage.getItem("user") || "null")

  const statusOf = (value) => (value || '').toString().toLowerCase()

  const formatDateTime = (value) => {
    if (!value) return ''
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return ''
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
  }

  useEffect(() => {
    let cancelled = false

    const fetchData = async () => {
      try {
        const [reqData, myDonationsData] = await Promise.all([
          getIncomingDonationRequests(),
          getMyFoodDonations(),
        ])
        if (cancelled) return

        setDonationreq(
          (reqData || []).filter(
            (reqItem) => Number(reqItem.donation?.donorId) === Number(user?.id)
          )
        )
        setDonations(myDonationsData || [])
      } catch (error) {
        console.log("error fetching dashboard data", error)
        if (!cancelled) toast.error("Failed to load dashboard data")
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchData()
    const interval = setInterval(fetchData, 30000)

    return () => {
      cancelled = true
      clearInterval(interval)
    }
  }, [user?.id])

  const handleUpdateStatus = async (id, status, donationId) => {
    try {
      const updated = await updateDonationRequest(id, status)
      setDonationreq((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updated } : item))
      )

      if (status === 'completed' && donationId) {
        try {
          await updateFoodDonation(donationId, { status: 'completed' })
          setDonations((prev) =>
            prev.map((donation) =>
              donation.id === donationId
                ? { ...donation, status: 'completed' }
                : donation
            )
          )
        } catch (donationError) {
          console.log("error updating donation status", donationError)
        }
      }

      toast.success(`Request ${status}`)
    } catch (error) {
      toast.error(error.message)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm("Cancel this donation? It will only be visible in your dashboard.")) return
    try {
      await deleteFoodDonation(id)
      setDonations((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: 'cancelled' } : item
        )
      )
      toast.success("Donation cancelled")
    } catch (error) {
      toast.error(error.message)
    }
  }

  const handleMyDonations = () => {
    setMyDonations(true)
    setRequest(false)
  }

  const handleRequest = () => {
    setMyDonations(false)
    setRequest(true)
  }

  const pendingRequests = donationreq.filter(
    (item) => statusOf(item.status || 'pending') === 'pending'
  ).length

  const completedIds = new Set()
  donations.forEach((donation) => {
    if (statusOf(donation.status) === 'completed') completedIds.add(donation.id)
  })
  donationreq.forEach((reqItem) => {
    if (statusOf(reqItem.status) === 'completed' && reqItem.donationId) {
      completedIds.add(reqItem.donationId)
    }
  })

  const activeDonations = donations.filter(
    (item) =>
      !completedIds.has(item.id) &&
      ['available', 'requested', 'approved', 'accepted'].includes(statusOf(item.status))
  ).length

  const completedDonations = completedIds.size

  const peopleServed = donationreq
    .filter((item) => ['approved', 'accepted', 'completed'].includes(statusOf(item.status)))
    .reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)

  return (
    <div className='w-full min-h-screen pt-24 pb-12 bg-fs/50'>
      <div className='max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8'>

        {/* Header */}
        <div className='pt-5 flex flex-col md:flex-row md:justify-between md:items-center gap-4'>
          <div>
            <h3 className='text-3xl sm:text-4xl font-semibold'>Welcome, {user?.name || 'Donor'}!</h3>

            {user?.approvedAt && (
              <p className='text-sm text-gray-500 mt-1'>Account approved on {formatDateTime(user.approvedAt)}</p>
            )}
            
            <p className='text-base sm:text-xl text-gray-600'>Your food requests and collections.</p>
          </div>
          <button
            onClick={() => navigate('/donateFood')}
            className='self-start md:self-auto text-sm bg-primary px-4 py-2.5 text-white rounded-xl flex items-center gap-1 hover:bg-hoverBtn active:scale-95 transition'
          >
            <GoPlus size={20} /> <span>Post donation</span>
          </button>
        </div>

        {/* Stats */}
        <div className='grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8 py-6'>
          <Cards heading={activeDonations} subheading='Active Donations' img={<GoClock size={20} />} />
          <Cards heading={completedDonations} subheading='Completed' img={<GoClock size={20} />} />
          <Cards heading={peopleServed} subheading='People Served' img={<FaRegHeart size={20} />} />
          <Cards heading={pendingRequests} subheading='Pending Requests' img={<MdOutlinePendingActions size={20} />} />
        </div>

        {/* Tabs */}
        <div className='inline-flex items-center gap-1 rounded-2xl bg-gray-100 p-1 mb-8'>
          <button
            className={`rounded-xl px-4 py-2 transition ${request ? 'bg-white text-primary shadow-sm' : 'text-gray-600'}`}
            onClick={handleRequest}
          >
            Incoming Requests
            {pendingRequests > 0 && (
              <span className='ml-2 text-xs bg-primary text-white rounded-full px-2 py-0.5'>
                {pendingRequests}
              </span>
            )}
          </button>

          <button
            className={`rounded-xl px-4 py-2 transition ${myDonations ? 'bg-white text-primary shadow-sm' : 'text-gray-600'}`}
            onClick={handleMyDonations}
          >
            My Donations
            {donations.length > 0 && (
              <span className='ml-2 text-xs bg-primary text-white rounded-full px-2 py-0.5'>
                {donations.length}
              </span>
            )}
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div className='bg-white rounded-2xl border border-gray-100 p-10 text-center text-gray-500'>
            Loading...
          </div>
        )}

        {/* Incoming requests */}
        {!loading && request && (
          <div className="flex flex-col gap-3 pb-5">
            {donationreq.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center">
                <FaInbox className="mx-auto text-3xl text-gray-300 mb-2" />
                <p className="text-gray-500">No incoming requests yet.</p>
              </div>
            ) : (
              donationreq.map((item) => {
                const itemStatus = statusOf(item.status || 'pending')

                return (
                  <InfoCard
                    key={item.id}
                    heading={item?.receiver?.organizationName || item?.receiver?.user?.name || 'Receiver'}
                    status={item?.status || 'pending'}
                    info={item?.donation?.foodName ? `Food: ${item.donation.foodName}` : ''}
                    type={item?.receiver?.type}
                    requestedTime={formatDateTime(item?.requestDate)}
                    quantity={item?.quantity}
                    button1="Approve"
                    button2="Reject"
                    onButton1={() => handleUpdateStatus(item.id, 'approved')}
                    onButton2={() => handleUpdateStatus(item.id, 'rejected')}
                    showButtons={itemStatus === 'pending'}
                    showComplete={itemStatus === 'approved'}
                    onComplete={() => handleUpdateStatus(item.id, 'completed', item.donationId)}
                    completeLabel="Mark as Completed"
                  />
                )
              })
            )}
          </div>
        )}

        {/* My donations */}
        {!loading && myDonations && (
          <div className="flex flex-col gap-3 pb-5">
            {donations.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center">
                <FaInbox className="mx-auto text-3xl text-gray-300 mb-2" />
                <p className="text-gray-500">You haven't posted any donations yet.</p>
                <button
                  onClick={() => navigate('/donateFood')}
                  className="mt-4 bg-primary text-white px-4 py-2 rounded-xl text-sm hover:bg-hoverBtn transition"
                >
                  Post your first donation
                </button>
              </div>
            ) : (
              donations.map((item) => (
                <InfoCard
                  key={item.id}
                  img={item.image}
                  heading={item.foodName}
                  status={item.status || 'available'}
                  description={item.description}
                  quantity={item.quantity}
                  unit={item.item?.unit}
                  foodType={item.foodType}
                  category={item.item?.category}
                  pickupTime={formatDateTime(item.pickupTime)}
                  expiryDate={formatDateTime(item.expiryDate)}
                  requestCount={
                    item.requests?.length ??
                    donationreq.filter((req) => req.donationId === item.id).length
                  }
                  onViewDetails={
                    statusOf(item.status) === 'cancelled'
                      ? undefined
                      : () => navigate(`/food/${item.id}`)
                  }
                  onEdit={
                    statusOf(item.status) === 'available'
                      ? () => toast.info('Edit feature coming soon')
                      : undefined
                  }
                  onDelete={
                    statusOf(item.status) === 'available'
                      ? () => handleDelete(item.id)
                      : undefined
                  }
                  deleteLabel="Cancel Donation"
                  showButtons={false}
                />
              ))
            )}
          </div>
        )}

      </div>
    </div>
  )
}

export default DonorDashboard
