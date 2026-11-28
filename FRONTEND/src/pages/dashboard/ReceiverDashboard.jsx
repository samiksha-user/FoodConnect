
import React, { useEffect, useRef, useState } from 'react'
import { GoClock } from "react-icons/go";
import { FaRegHeart, FaArrowRight, FaTimes, FaMapMarkerAlt } from "react-icons/fa";
import { MdOutlinePendingActions } from "react-icons/md";
import { useNavigate } from 'react-router-dom';
import Cards from './Cards';
import { getDonationRequests, cancelDonationRequest, updateDonationRequest } from '../../api/donationRequestApi';
import { getFoodDonations, updateFoodDonation } from '../../api/ProductApi';
import { toast } from 'react-toastify';

const ReceiverDashboard = () => {
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [request, setRequest] = useState(true);
  const [browsing, setBrowsing] = useState(false);
  const [loading, setLoading] = useState(true);

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const formatDateTime = (value) => {
    if (!value) return '—'
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return '—'
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
  }
  const prevStatusesRef = useRef({});

  useEffect(() => {
    let cancelled = false;

    const fetchRequests = async () => {
      try {
        const data = await getDonationRequests();
        if (cancelled) return;

        // Show a toast when a status changes between polls
        data.forEach((item) => {
          const old = prevStatusesRef.current[item.id];
          const current = (item.status || "").toLowerCase();

          if (old && old !== current) {
            if (current === "approved") toast.success("Your request was accepted!");
            else if (current === "rejected") toast.error("Your request was rejected.");
            else if (current === "completed") toast.success("Your donation is completed.");
          }
        });
        const next = {};
        data.forEach((item) => {
          next[item.id] = (item.status || "").toLowerCase();
        });
        prevStatusesRef.current = next;

        setRequests(data);
      } catch (error) {
        console.log("Error fetching requests:", error);
      } finally {
        if (!cancelled) setLoading(false);
      }

    };
    fetchRequests();
    const interval = setInterval(fetchRequests, 30000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };

  }, []);

  useEffect(() => {
    let cancelled = false;
    const seenKey = `newPostToastSeen_${user?.id}`;

    const checkNewPosts = async () => {
      try {
        const data = await getFoodDonations();
        if (cancelled) return;

        const posts = (data || []).filter(
          (item) => String(item.status || '').toLowerCase() === 'available'
        );
        const stored = JSON.parse(localStorage.getItem(seenKey) || 'null');
        const firstLoad = !stored || typeof stored !== 'object';
        let seen = firstLoad ? {} : stored;

        posts.forEach((item) => {
          if (seen[item.id] == null) {
            seen[item.id] = true;
            if (!firstLoad) {
              toast.info(
                `New post: ${item.foodName || 'Food available'} — if you want, you can apply`,
                { onClick: () => navigate(`/food/${item.id}`) }
              );
            }
          }
        });

        localStorage.setItem(seenKey, JSON.stringify(seen));
      } catch (error) {
        console.log('Error checking new posts:', error);
      }
    };

    checkNewPosts();
    const interval = setInterval(checkNewPosts, 30000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [user?.id, navigate]);

  const handleBrowsing = () => {
    setRequest(false);
    setBrowsing(true);
  };

  const handleRequest = () => {
    setBrowsing(false);
    setRequest(true);
  };

  // Cancel request
  const handleCancel = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this requests?")) {
      return;
    }
    try {
      await cancelDonationRequest(id);
      setRequests((prev) => prev.filter((item) => item.id !== id));
      alert("Request cancelled successfully");
    } catch (error) {
      alert(error.message);
    }

  };

  // Mark donation as received (completes the request + the donation)
  const handleMarkReceived = async (id, donationId) => {
    if (!window.confirm("Confirm that you received this donation?")) {
      return;
    }
    try {
      const updated = await updateDonationRequest(id, 'completed');
      setRequests((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updated } : item))
      );

      if (donationId) {
        try {
          await updateFoodDonation(donationId, { status: 'completed' });
        } catch (donationError) {
          console.log("error updating donation status", donationError);
        }
      }

      toast.success("Donation marked as received");
    } catch (error) {
      toast.error(error.message);
    }
  };

  const totalRequests = requests.length;

  const approved = requests.filter(
    item => item.status?.toLowerCase() === 'approved'
  ).length;

  const pending = requests.filter(
    item => item.status?.toLowerCase() === 'pending'
  ).length;

  const completed = requests.filter(
    item => item.status?.toLowerCase() === 'completed'
  ).length;

  return (
    <div className='w-full pt-24 pb-12 bg-fs/50'>
      <div className='max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8'>

        {/* Header */}
        <div className='pt-5 flex justify-between items-center'>
          <div>
            <h3 className='text-4xl font-semibold'>
              Welcome, {user?.name || 'Receiver'}!
            </h3>
            {user?.approvedAt && (
              <p className='text-sm text-gray-500 mt-1'>
                Account approved on {formatDateTime(user.approvedAt)}
              </p>
            )}
            <p className='text-xl text-gray-600'>
              Your food requests and collections.
            </p>
          </div>

          <button
            onClick={() => navigate('/browseFood')}
            className='text-sm bg-primary px-1 md:px-4 py-2 text-white rounded-xl flex items-center md:gap-1'
          >
            <FaRegHeart size={18} />
            <span>Find Food</span>
          </button>
        </div>

        {/* Statistics */}
        <div className='grid grid-cols-2 lg:grid-cols-4 gap-8 py-4'>
          <Cards heading={totalRequests} subheading='Total Requests' img={<GoClock size={20} />} />

          <Cards heading={approved} subheading='Approved' img={<FaRegHeart size={20} />} />

          <Cards heading={pending} subheading='Pending' img={<GoClock size={20} />} />

          <Cards heading={completed} subheading='Completed' img={<MdOutlinePendingActions size={20} />} />
        </div>

        {/* Tabs */}
        <div className='inline-flex items-center gap-1 rounded-2xl bg-gray-100 p-1 mb-8'>

          <button
            className={`rounded-xl px-4 py-2 transition ${request ? 'bg-white text-primary shadow-sm' : 'text-gray-600'
              }`}
            onClick={handleRequest}
          >
            My Requests
          </button>

          <button
            className={`rounded-xl px-4 py-2 transition ${browsing ? 'bg-white text-primary shadow-sm' : 'text-gray-600'
              }`}
            onClick={handleBrowsing}
          >
            Browse Food
          </button>
        </div>

        {/* My Requests */}
        {request && (
          <div className="flex flex-col gap-4 pb-5">
            {loading ? (
              <p className="text-center py-8">Loading requests...</p>
            ) : requests.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center">
                <p className="text-gray-500">
                  You haven't sent any food requests yet.
                </p>
              </div>
            ) : (
              requests.map((item) => {
                const donation = item.donation || {};

                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5"
                  >
                    <div className="flex flex-col sm:flex-row gap-5">
                      <img
                        src={donation.image || "/placeholder.png"}
                        alt={donation.foodName}
                        className="w-full sm:w-32 h-28 object-cover rounded-xl"
                      />

                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-800">
                          {donation.foodName}
                        </h3>

                        <div className="text-sm text-gray-500 space-y-2 mt-2">
                          <p>
                            Donor: {donation.donor?.businessName || "Not available"}
                          </p>

                          <p>
                            Location: {donation.location || "Not available"}
                          </p>

                          <p>Quantity requested: {item.quantity}</p>

                          <p>
                            Requested on:{" "}
                            {item.requestDate
                              ? new Date(item.requestDate).toLocaleDateString()
                              : "N/A"}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 mt-4">
                          <span className="px-3 py-1 rounded-full text-xs bg-orange-100 text-orange-700 capitalize">
                            {item.status}
                          </span>

                          {item.status === "pending" && (
                            <button
                              onClick={() => handleCancel(item.id)}
                              className="text-sm text-red-600 border border-red-200 px-4 py-1.5 rounded-lg hover:bg-red-50"
                            >
                              Cancel Request
                            </button>
                          )}

                          {item.status?.toLowerCase() === "approved" && (
                            <button
                              onClick={() => handleMarkReceived(item.id, item.donationId)}
                              className="text-sm text-white bg-emerald-600 px-4 py-1.5 rounded-lg hover:bg-emerald-700 transition"
                            >
                              Mark as Received
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Browse Food */}
        {browsing && (
          <div className='bg-white px-6 py-12 flex flex-col items-center gap-2 rounded-2xl border border-gray-100'>

            <FaRegHeart size={35} className='text-primary' />

            <p>Browse available food donations near you.</p>

            <button
              onClick={() => navigate('/browseFood')}
              className='flex items-center gap-1 rounded-xl bg-primary text-white px-4 py-2'
            >
              Browse Food
              <FaArrowRight />
            </button>

          </div>
        )}

      </div>
    </div>
  );
};

export default ReceiverDashboard;
