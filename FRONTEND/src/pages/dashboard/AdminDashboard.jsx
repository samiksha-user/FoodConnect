import React, { useEffect, useState } from "react";
import {
  MdDashboard,
  MdPeople,
  MdRestaurant,
  MdAssignment,
  MdReport,
  MdLogout,
  MdMenu,
  MdClose,
  MdCheckCircle,
  MdPendingActions,
  MdVolunteerActivism,
  MdSearch,
  MdVerifiedUser,
} from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { FaHeart } from "react-icons/fa";
import { toast } from "react-toastify";
import Cards from "./Cards";
import NotificationBell from "../../components/NotificationBell";
import { getUsers, approveUser, rejectUser } from "../../api/UserApi";
import { getFoodDonations } from "../../api/ProductApi";
import { getIncomingDonationRequests } from "../../api/donationRequestApi";
import { getComplaints, updateComplaint } from "../../api/ComplaintApi";

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [donations, setDonations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [complaintReplies, setComplaintReplies] = useState({});
  const [replyingComplaintId, setReplyingComplaintId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const currentUser = JSON.parse(localStorage.getItem("user") || "null");

  const menuItems = [
    { name: "Dashboard", icon: <MdDashboard /> },
    { name: "Users", icon: <MdPeople /> },
    { name: "Food Donations", icon: <MdRestaurant /> },
    { name: "Donation Requests", icon: <MdAssignment /> },
    { name: "Complaints", icon: <MdReport /> },
  ];

  // Fetch data from backend
  useEffect(() => {
    const getData = async (silent = false) => {
      if (!silent) setLoading(true);
      if (!silent) setError("");

      try {
        const [userData, donationData, requestData, complaintData] =
          await Promise.all([
            getUsers(),
            getFoodDonations(),
            getIncomingDonationRequests(),
            getComplaints(),
          ]);

        setUsers(Array.isArray(userData) ? userData : []);
        setDonations(Array.isArray(donationData) ? donationData : []);
        setRequests(Array.isArray(requestData) ? requestData : []);
        setComplaints(Array.isArray(complaintData) ? complaintData : []);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
        if (!silent) {
          setError("Failed to load dashboard data. Please try again.");
        }
      } finally {
        if (!silent) setLoading(false);
      }
    };

    getData();
    const interval = setInterval(() => getData(true), 60000);

    return () => clearInterval(interval);
  }, []);

  // Approve or reject a pending user account
  const handleUserStatus = async (id, action) => {
    try {
      const result =
        action === "approve" ? await approveUser(id) : await rejectUser(id);
      const updated = result.user || result;

      setUsers((prev) =>
        prev.map((user) => (user.id === id ? { ...user, ...updated } : user))
      );

      toast.success(
        action === "approve" ? "User approved successfully" : "User rejected"
      );
    } catch (error) {
      toast.error(error.message);
    }
  };

  // Resolve a complaint
  const handleResolveComplaint = async (id) => {
    try {
      const updated = await updateComplaint(id, { status: "resolved" });

      setComplaints((prev) =>
        prev.map((complaint) =>
          complaint.id === id ? { ...complaint, ...updated } : complaint
        )
      );

      toast.success("Complaint marked as resolved");
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleReplyComplaint = async (id) => {
    const reply = String(complaintReplies[id] ?? "").trim();
    if (!reply) {
      toast.error("Please write a reply");
      return;
    }

    setReplyingComplaintId(id);

    try {
      const updated = await updateComplaint(id, { reply, status: "replied" });
      setComplaints((prev) =>
        prev.map((complaint) =>
          complaint.id === id ? { ...complaint, ...updated } : complaint
        )
      );
      setComplaintReplies((prev) => ({ ...prev, [id]: reply }));
      toast.success("Reply sent successfully");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setReplyingComplaintId(null);
    }
  };

  // Admin notification bell: jump to the relevant dashboard tab
  const handleNotificationSelect = (item) => {
    if (!item) {
      setActiveTab("Dashboard");
    } else if (item.type === "user") {
      setActiveTab("Users");
    } else if (item.type === "request") {
      setActiveTab("Donation Requests");
    } else if (item.type === "complaint") {
      setActiveTab("Complaints");
    }

    setSidebarOpen(false);
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");

    window.dispatchEvent(new Event("userUpdated"));

    navigate("/");
  };

  // Normalize status values for display
  const normalizeStatus = (status) => {
    if (!status) return "Unknown";

    return (
      String(status).charAt(0).toUpperCase() +
      String(status).slice(1).toLowerCase()
    );
  };

  // Format dates for display
  const formatDate = (value) => {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
  };

  // Display status badges
  const renderStatus = (status) => {
    const normalizedStatus = normalizeStatus(status);

    const styles = {
      Pending: "bg-yellow-100 text-yellow-700",
      Approved: "bg-blue-100 text-blue-700",
      Available: "bg-green-100 text-green-700",
      Reserved: "bg-amber-100 text-amber-700",
      Expired: "bg-red-100 text-red-700",
      Requested: "bg-purple-100 text-purple-700",
      Completed: "bg-green-100 text-green-700",
      Cancelled: "bg-gray-100 text-gray-500",
      Rejected: "bg-red-100 text-red-700",
      Open: "bg-red-100 text-red-700",
      Replied: "bg-blue-100 text-blue-700",
      Resolved: "bg-green-100 text-green-700",
      In_progress: "bg-blue-100 text-blue-700",
      "In-progress": "bg-blue-100 text-blue-700",
      Unknown: "bg-gray-100 text-gray-600",
    };

    return (
      <span
        className={`rounded-full px-3 py-1 text-xs font-semibold ${
          styles[normalizedStatus] || "bg-gray-100 text-gray-600"
        }`}
      >
        {normalizedStatus}
      </span>
    );
  };

  // Dynamic dashboard statistics
  const totalUsers = users.length;

  const totalDonations = donations.length;

  const pendingVerifications = users.filter(
    (user) => user.status?.toLowerCase() === "pending"
  ).length;

  const completedRequests = requests.filter(
    (request) => request.status?.toLowerCase() === "completed"
  ).length;

  const openComplaints = complaints.filter(
    (complaint) => complaint.status?.toLowerCase() !== "resolved"
  ).length;

  // Number of rows shown in each overview card before "View all"
  const overviewLimit = 3;

  // Recent pending users
  const pendingUsers = users.filter(
    (user) => user.status?.toLowerCase() === "pending"
  );

  // Recent donations
  const recentDonations = [...donations].reverse().slice(0, overviewLimit);

  // Search filter
  const query = search.trim().toLowerCase();

  const matchesQuery = (...values) =>
    !query ||
    values.some((value) =>
      String(value ?? "")
        .toLowerCase()
        .includes(query)
    );

  const filteredUsers = users.filter((user) =>
    matchesQuery(user.name, user.email, user.role, user.status)
  );

  const filteredDonations = donations
    .filter(
      (donation) => String(donation.status || "").toLowerCase() !== "cancelled"
    )
    .filter((donation) =>
    matchesQuery(
      donation.foodName,
      donation.foodType,
      donation.status,
      donation.donor?.businessName,
      donation.item?.name
    )
  );

  const filteredRequests = requests.filter((request) =>
    matchesQuery(
      request.receiver?.organizationName,
      request.receiver?.user?.name,
      request.donation?.foodName,
      request.status
    )
  );

  const filteredComplaints = complaints.filter((complaint) =>
    matchesQuery(
      complaint.user?.name,
      complaint.user?.email,
      complaint.description,
      complaint.status
    )
  );

  // Dashboard content
  const renderContent = () => {
    if (loading) {
      return (
        <div className="rounded-2xl bg-white p-8 text-center text-gray-500 shadow-sm">
          Loading dashboard data...
        </div>
      );
    }

    if (error) {
      return (
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
          <p className="text-red-600">{error}</p>

          <button
            onClick={() => window.location.reload()}
            className="mt-4 rounded-lg bg-orange-600 px-5 py-2 text-white hover:bg-orange-700"
          >
            Try Again
          </button>
        </div>
      );
    }

    // Users
    if (activeTab === "Users") {
      return (
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-2 text-xl font-bold text-gray-800">
            User Management
          </h2>

          <p className="mb-5 text-sm text-gray-500">
            Review donor and receiver registrations.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead>
                <tr className="border-b text-sm text-gray-500">
                  <th className="p-3">Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="border-b last:border-0 hover:bg-orange-50/50"
                    >
                      <td className="p-3 font-medium text-gray-800">
                        {user.name || "N/A"}
                      </td>

                      <td className="p-3 text-sm text-gray-500">
                        {user.email || "N/A"}
                      </td>

                      <td className="p-3 capitalize">
                        {user.role || "N/A"}
                      </td>

                      <td className="p-3">
                        {renderStatus(user.status)}
                      </td>

                      <td className="p-3">
                        {user.role === "admin" ? (
                          <span className="text-xs text-gray-400">—</span>
                        ) : user.status?.toLowerCase() === "pending" ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleUserStatus(user.id, "approve")}
                              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                            >
                              Approve
                            </button>

                            <button
                              onClick={() => handleUserStatus(user.id, "reject")}
                              className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                            >
                              Reject
                            </button>
                          </div>
                        ) : user.status?.toLowerCase() === "rejected" ? (
                          <button
                            onClick={() => handleUserStatus(user.id, "approve")}
                            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                          >
                            Approve
                          </button>
                        ) : (
                          <span className="text-xs text-gray-400">Verified</span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="5"
                      className="p-6 text-center text-gray-400"
                    >
                      {query ? "No users match your search." : "No users found."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    // Food donations
    if (activeTab === "Food Donations") {
      return (
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold text-gray-800">
            Food Donation Management
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead>
                <tr className="border-b text-sm text-gray-500">
                  <th className="p-3">Food</th>
                  <th className="p-3">Donor</th>
                  <th className="p-3">Quantity</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredDonations.length > 0 ? (
                  filteredDonations.map((donation) => (
                    <tr
                      key={donation.id}
                      className="border-b last:border-0 hover:bg-orange-50/50"
                    >
                      <td className="p-3 font-medium text-gray-800">
                        {donation.foodName ||
                          donation.item?.name ||
                          "N/A"}
                      </td>

                      <td className="p-3">
                        {donation.donor?.businessName ||
                          donation.donor?.user?.name ||
                          "Unknown donor"}
                      </td>

                      <td className="p-3">
                        {donation.quantity ?? "N/A"}
                        {donation.item?.unit ? ` ${donation.item.unit}` : ""}
                      </td>

                      <td className="p-3">
                        {renderStatus(donation.status)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="4"
                      className="p-6 text-center text-gray-400"
                    >
                      {query
                        ? "No food donations match your search."
                        : "No food donations found."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    // Donation requests
    if (activeTab === "Donation Requests") {
      return (
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold text-gray-800">
            Donation Requests
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[550px] text-left">
              <thead>
                <tr className="border-b text-sm text-gray-500">
                  <th className="p-3">Receiver</th>
                  <th className="p-3">Food</th>
                  <th className="p-3">Quantity</th>
                  <th className="p-3">Requested</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredRequests.length > 0 ? (
                  filteredRequests.map((request) => (
                    <tr
                      key={request.id}
                      className="border-b last:border-0 hover:bg-orange-50/50"
                    >
                      <td className="p-3 font-medium">
                        {request.receiver?.organizationName ||
                          request.receiver?.user?.name ||
                          "Unknown receiver"}
                      </td>

                      <td className="p-3">
                        {request.donation?.foodName ||
                          request.foodName ||
                          "N/A"}
                      </td>

                      <td className="p-3">
                        {request.quantity ?? "N/A"}
                      </td>

                      <td className="p-3 text-sm text-gray-500">
                        {formatDate(request.requestDate)}
                      </td>

                      <td className="p-3">
                        {renderStatus(request.status)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="5"
                      className="p-6 text-center text-gray-400"
                    >
                      {query
                        ? "No donation requests match your search."
                        : "No donation requests found."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    // Complaints
    if (activeTab === "Complaints") {
      return (
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-2 text-xl font-bold text-gray-800">
            Complaint Management
          </h2>

          <p className="mb-5 text-sm text-gray-500">
            Review and resolve complaints submitted by donors and receivers.
            {openComplaints > 0 && (
              <span className="ml-1 font-semibold text-orange-600">
                {openComplaints} open
              </span>
            )}
          </p>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead>
                <tr className="border-b text-sm text-gray-500">
                  <th className="p-3">Submitted By</th>
                  <th className="p-3">Complaint</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Admin Reply</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredComplaints.length > 0 ? (
                  filteredComplaints.map((complaint) => (
                    <tr
                      key={complaint.id}
                      className="border-b last:border-0 hover:bg-orange-50/50"
                    >
                      <td className="p-3">
                        <p className="font-medium text-gray-800">
                          {complaint.user?.name || "Unknown user"}
                        </p>

                        <p className="text-xs text-gray-400">
                          {complaint.user?.email || ""}
                        </p>
                      </td>

                      <td className="max-w-sm p-3 text-sm text-gray-600">
                        {complaint.description || "N/A"}
                      </td>

                      <td className="p-3 text-sm text-gray-500">
                        {formatDate(complaint.createdAt)}
                      </td>

                      <td className="p-3">
                        {renderStatus(complaint.status)}
                      </td>

                      <td className="p-3">
                        <textarea
                          rows={2}
                          maxLength={1000}
                          value={
                            complaintReplies[complaint.id] ??
                            complaint.reply ??
                            ""
                          }
                          onChange={(event) =>
                            setComplaintReplies((prev) => ({
                              ...prev,
                              [complaint.id]: event.target.value,
                            }))
                          }
                          placeholder="Write a reply..."
                          className="w-56 resize-none rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-orange-100"
                        />
                        {complaint.repliedAt && (
                          <p className="mt-1 text-xs text-gray-400">
                            Replied {formatDate(complaint.repliedAt)}
                          </p>
                        )}
                      </td>

                      <td className="p-3">
                        <div className="flex flex-col gap-2">
                          <button
                            onClick={() => handleReplyComplaint(complaint.id)}
                            disabled={replyingComplaintId === complaint.id}
                            className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                          >
                            {replyingComplaintId === complaint.id
                              ? "Sending..."
                              : complaint.reply
                              ? "Update Reply"
                              : "Reply"}
                          </button>
                          {complaint.status?.toLowerCase() === "resolved" ? (
                            <span className="text-xs text-gray-400">Resolved</span>
                          ) : (
                            <button
                              onClick={() => handleResolveComplaint(complaint.id)}
                              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                            >
                              Resolve
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="6"
                      className="p-6 text-center text-gray-400"
                    >
                      {query
                        ? "No complaints match your search."
                        : "No complaints found."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    // Dashboard overview
    return (
      <>
        {/* Dynamic statistics */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <Cards
            img={<MdPeople />}
            heading={totalUsers}
            subheading="Total Users"
          />

          <Cards
            img={<MdRestaurant />}
            heading={totalDonations}
            subheading="Food Donations"
          />

          <Cards
            img={<MdPendingActions />}
            heading={pendingVerifications}
            subheading="Pending Verifications"
          />

          <Cards
            img={<MdCheckCircle />}
            heading={completedRequests}
            subheading="Completed Requests"
          />
        </div>

        {/* Welcome section */}
        <div className="mt-7 flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-orange-600 to-orange-500 p-6 text-white sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-bold">
              Welcome back, Admin!
            </h2>

            <p className="mt-2 text-sm text-orange-50">
              Monitor donations, verify users, and help reduce food waste.
            </p>
          </div>

          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 text-3xl">
            <MdVolunteerActivism />
          </div>
        </div>

        {/* Recent activity */}
        <div className="mt-7 grid grid-cols-1 gap-6 xl:grid-cols-2">
          {/* Pending verifications */}
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-800">
                Pending Verifications
              </h2>

              <button
                onClick={() => setActiveTab("Users")}
                className="text-sm font-semibold text-orange-600 hover:text-orange-700"
              >
                View all
              </button>
            </div>

            <div className="space-y-4">
              {pendingUsers.length > 0 ? (
                pendingUsers.slice(0, overviewLimit).map((user) => (
                  <div
                    key={user.id}
                    className="flex flex-col justify-between gap-3 border-b border-gray-100 pb-4 last:border-0 last:pb-0 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-xl text-orange-600">
                        <MdVerifiedUser />
                      </div>

                      <div>
                        <h3 className="text-sm font-semibold text-gray-800">
                          {user.name}
                        </h3>

                        <p className="mt-1 text-xs text-gray-400">
                          {user.role}
                        </p>
                      </div>
                    </div>

                    {renderStatus(user.status)}
                  </div>
                ))
              ) : (
                <p className="py-4 text-center text-sm text-gray-400">
                  No pending users found.
                </p>
              )}
            </div>
          </div>

          {/* Recent donations */}
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-800">
                Recent Donations
              </h2>

              <button
                onClick={() => {
                  setActiveTab("Food Donations");
                  setSidebarOpen(false);
                }}
                className="text-sm font-semibold text-orange-600 hover:text-orange-700"
              >
                View all
              </button>
            </div>

            <div className="space-y-4">
              {recentDonations.length > 0 ? (
                recentDonations.map((donation) => (
                  <div
                    key={donation.id}
                    className="flex items-center justify-between gap-3 border-b border-gray-100 pb-4 last:border-0 last:pb-0"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-100 text-xl text-green-600">
                        <MdRestaurant />
                      </div>

                      <div>
                        <h3 className="text-sm font-semibold text-gray-800">
                          {donation.foodName || "Unnamed food"}
                        </h3>

                        <p className="mt-1 text-xs text-gray-400">
                          {donation.donor?.businessName ||
                            donation.donor?.user?.name ||
                            "Unknown donor"}
                        </p>
                      </div>
                    </div>

                    {renderStatus(donation.status)}
                  </div>
                ))
              ) : (
                <p className="py-4 text-center text-sm text-gray-400">
                  No donations found.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Recent donation requests */}
        <div className="mt-7 rounded-2xl bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-800">
              Recent Donation Requests
            </h2>

            <button
              onClick={() => {
                setActiveTab("Donation Requests");
                setSidebarOpen(false);
              }}
              className="text-sm font-semibold text-orange-600 hover:text-orange-700"
            >
              View all
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[550px] text-left">
              <thead>
                <tr className="border-b text-sm text-gray-500">
                  <th className="p-3 font-medium">Receiver</th>
                  <th className="p-3 font-medium">Food Item</th>
                  <th className="p-3 font-medium">Status</th>
                </tr>
              </thead>

              <tbody>
                {requests.length > 0 ? (
                  requests.slice(0, overviewLimit).map((request) => (
                    <tr
                      key={request.id}
                      className="border-b text-sm last:border-0 hover:bg-orange-50/50"
                    >
                      <td className="p-3 font-medium text-gray-700">
                        {request.receiver?.organizationName ||
                          request.receiver?.user?.name ||
                          "Unknown receiver"}
                      </td>

                      <td className="p-3 text-gray-500">
                        {request.donation?.foodName ||
                          request.foodName ||
                          "N/A"}
                      </td>

                      <td className="p-3">
                        {renderStatus(request.status)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="3"
                      className="p-6 text-center text-sm text-gray-400"
                    >
                      No donation requests found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-white shadow-sm transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-gray-100 px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-orange-700">
              <FaHeart className="text-lg text-white" />
            </div>

            <div>
              <h1 className="text-xl font-bold text-orange-600">
                Food<span className="text-gray-800">Connect</span>
              </h1>

              <p className="mt-0.5 text-xs text-gray-400">
                Admin Dashboard
              </p>
            </div>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="text-2xl text-gray-500 lg:hidden"
            aria-label="Close sidebar"
          >
            <MdClose />
          </button>
        </div>

        <div className="px-4 py-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Main Menu
          </p>

          <nav className="space-y-2">
            {menuItems.map((item) => (
              <button
                key={item.name}
                onClick={() => {
                  setActiveTab(item.name);
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                  activeTab === item.name
                    ? "bg-orange-600 text-white shadow-md shadow-orange-200"
                    : "text-gray-600 hover:bg-orange-50 hover:text-orange-600"
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                {item.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Admin profile and logout */}
        <div className="mt-auto border-t border-gray-100 p-4">
          <button
            onClick={() => navigate("/dashboard/profile")}
            className="mb-4 flex w-full items-center gap-3 rounded-xl bg-orange-50 p-3 text-left"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-600 font-bold text-white">
              {(currentUser?.name || "A").charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-gray-800">
                {currentUser?.name || "Administrator"}
              </p>

              <p className="truncate text-xs text-gray-500">
                {currentUser?.email || "System Admin"}
              </p>
            </div>
          </button>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-500 hover:bg-red-50"
          >
            <MdLogout className="text-xl" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="min-h-screen lg:ml-64">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-gray-100 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-2xl text-gray-600 lg:hidden"
              aria-label="Open sidebar"
            >
              <MdMenu />
            </button>

            <h2 className="text-lg font-bold text-gray-800 sm:text-xl">
              {activeTab}
            </h2>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <div className="hidden items-center gap-2 rounded-xl bg-gray-50 px-3 py-2 sm:flex">
              <MdSearch className="text-xl text-gray-400" />

              <input
                type="text"
                placeholder="Search..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-28 bg-transparent text-sm outline-none lg:w-40"
              />
            </div>

            <NotificationBell
              key={currentUser?.id}
              user={currentUser}
              onItemClick={handleNotificationSelect}
            />
          </div>
        </header>

        {/* Page body */}
        <section className="p-4 sm:p-6 lg:p-8">
          {renderContent()}
        </section>
      </main>
    </div>
  );
};

export default AdminDashboard;