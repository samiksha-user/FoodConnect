import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FaRegBell } from 'react-icons/fa'
import { getIncomingDonationRequests, getDonationRequests } from '../api/donationRequestApi'
import { getFoodDonations } from '../api/ProductApi'
import { getUsers } from '../api/UserApi'
import { getComplaints } from '../api/ComplaintApi'

const statusDot = {
    available: 'bg-emerald-500',
    pending: 'bg-yellow-500',
    approved: 'bg-emerald-500',
    accepted: 'bg-emerald-500',
    rejected: 'bg-red-500',
    declined: 'bg-red-500',
    completed: 'bg-gray-400',
    open: 'bg-red-500',
    resolved: 'bg-emerald-500',
}

const formatRelative = (value) => {
    if (!value) return ''
    const then = new Date(value).getTime()
    if (Number.isNaN(then)) return ''
    const diff = Date.now() - then
    if (diff < 0) return 'just now'

    const minutes = Math.floor(diff / 60000)
    if (minutes < 1) return 'just now'
    if (minutes < 60) return `${minutes}m ago`

    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours}h ago`

    const days = Math.floor(hours / 24)
    if (days < 7) return `${days}d ago`

    return new Date(value).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
    })
}

const NotificationBell = ({ user, onItemClick }) => {
    const navigate = useNavigate()
    const userId = user?.id
    const role = user?.role

    const [open, setOpen] = useState(false)
    const [notifications, setNotifications] = useState([])
    const [lastSeen, setLastSeen] = useState(() =>
        Number(localStorage.getItem(`notifLastSeen_${userId}`) || 0)
    )
    const containerRef = useRef(null)

    useEffect(() => {
        if (!userId) return

        let cancelled = false

        const build = async () => {
            try {
                let items = []

                if (role === 'donor') {
                    const data = await getIncomingDonationRequests()
                    items = (data || [])
                        .filter((r) => Number(r.donation?.donorId) === Number(userId))
                        .map((r) => ({
                            id: `req-${r.id}`,
                            title: `New request from ${r.receiver?.organizationName || r.receiver?.user?.name || 'Receiver'}`,
                            message: [
                                r.donation?.foodName ? `Food: ${r.donation.foodName}` : null,
                                r.quantity ? `Qty: ${r.quantity}` : null,
                                r.status ? `Status: ${r.status}` : null,
                            ].filter(Boolean).join(' • '),
                            time: r.requestDate,
                            status: r.status || 'pending',
                        }))
                } else if (role === 'receiver') {
                    const [requestData, donationData] = await Promise.all([
                        getDonationRequests(),
                        getFoodDonations(),
                    ])

                    const requestItems = (requestData || []).map((r) => ({
                        id: `req-${r.id}`,
                        type: 'request',
                        title: `Your request was ${r.status || 'pending'}`,
                        message: r.donation?.foodName ? `Food: ${r.donation.foodName}` : '',
                        time: r.requestDate,
                        status: r.status || 'pending',
                        path: r.donation?.id ? `/food/${r.donation.id}` : '/dashboard',
                    }))

                    const seenKey = `newPostFirstSeen_${userId}`
                    const storedSeen = JSON.parse(localStorage.getItem(seenKey) || 'null')
                    const firstLoad = !storedSeen || typeof storedSeen !== 'object'
                    let seenPosts = firstLoad ? {} : storedSeen

                    const postItems = (donationData || [])
                        .filter((d) => String(d.status || '').toLowerCase() === 'available')
                        .filter((d) => {
                            if (seenPosts[d.id] == null) {
                                seenPosts[d.id] = firstLoad ? 0 : Date.now()
                                return !firstLoad
                            }
                            return seenPosts[d.id] > 0
                        })
                        .map((d) => ({
                            id: `post-${d.id}`,
                            type: 'post',
                            title: `New post: ${d.foodName || 'Food available'}`,
                            message: 'New food posted. If you want, you can apply.',
                            time: seenPosts[d.id],
                            status: 'available',
                            path: `/food/${d.id}`,
                        }))

                    const postIds = Object.keys(seenPosts)
                    if (postIds.length > 200) {
                        seenPosts = Object.fromEntries(
                            postIds
                                .sort((a, b) => seenPosts[b] - seenPosts[a])
                                .slice(0, 200)
                                .map((id) => [id, seenPosts[id]])
                        )
                    }
                    localStorage.setItem(seenKey, JSON.stringify(seenPosts))

                    items = [...requestItems, ...postItems]
                } else if (role === 'admin') {
                    const [usersResult, requestsResult, complaintsResult] =
                        await Promise.allSettled([
                            getUsers(),
                            getIncomingDonationRequests(),
                            getComplaints(),
                        ])

                    const usersData =
                        usersResult.status === 'fulfilled' ? usersResult.value : []
                    const requestsData =
                        requestsResult.status === 'fulfilled' ? requestsResult.value : []
                    const complaintsData =
                        complaintsResult.status === 'fulfilled' ? complaintsResult.value : []

                    const userItems = (usersData || [])
                        .filter(
                            (u) =>
                                u.role !== 'admin' &&
                                u.status?.toLowerCase() === 'pending'
                        )
                        .map((u) => ({
                            id: `user-${u.id}`,
                            type: 'user',
                            title: `New ${u.role || 'user'} awaiting approval`,
                            message: [u.name, u.email].filter(Boolean).join(' • '),
                            time: u.createdAt,
                            status: 'pending',
                        }))

                    const requestItems = (requestsData || [])
                        .filter((r) => r.status?.toLowerCase() === 'pending')
                        .map((r) => ({
                            id: `req-${r.id}`,
                            type: 'request',
                            title: `New request from ${r.receiver?.organizationName ||
                                r.receiver?.user?.name ||
                                'Receiver'
                                }`,
                            message: [
                                r.donation?.foodName ? `Food: ${r.donation.foodName}` : null,
                                r.quantity ? `Qty: ${r.quantity}` : null,
                            ]
                                .filter(Boolean)
                                .join(' • '),
                            time: r.requestDate,
                            status: r.status || 'pending',
                        }))

                    const complaintItems = (complaintsData || [])
                        .filter((c) => c.status?.toLowerCase() !== 'resolved')
                        .map((c) => ({
                            id: `complaint-${c.id}`,
                            type: 'complaint',
                            title: `New complaint from ${c.user?.name || 'User'}`,
                            message: c.description || '',
                            time: c.createdAt,
                            status: c.status || 'open',
                        }))

                    items = [...userItems, ...requestItems, ...complaintItems]
                }

                if (cancelled) return

                items.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
                setNotifications(items)
            } catch (error) {
                console.log('error loading notifications', error)
            }
        }

        build()
        const interval = setInterval(build, 60000)

        return () => {
            cancelled = true
            clearInterval(interval)
        }
    }, [userId, role])

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    if (!user) return null

    const unread = notifications.filter(
        (item) => new Date(item.time).getTime() > lastSeen
    ).length

    const handleToggle = () => {
        if (!open) {
            const now = Date.now()
            setLastSeen(now)
            localStorage.setItem(`notifLastSeen_${userId}`, String(now))
        }
        setOpen((prev) => !prev)
    }

    const handleSelect = (item = null) => {
        setOpen(false)
        if (onItemClick) {
            onItemClick(item)
            return
        }
        navigate(item?.path || '/dashboard')
    }

    return (
        <div className='relative' ref={containerRef}>
            <button
                type='button'
                onClick={handleToggle}
                aria-label='Notifications'
                className='relative text-gray-500 hover:text-primary hover:scale-105 transition-all'
            >
                <FaRegBell size={22} />
                {unread > 0 && (
                    <span className='absolute -top-2 -right-2 min-w-4 h-4 px-1 bg-red-500 text-white text-[10px] font-semibold rounded-full flex items-center justify-center border-2 border-white'>
                        {unread > 9 ? '9+' : unread}
                    </span>
                )}
            </button>

            {open && (
                <div className='absolute right-0 mt-4 w-80 max-w-[90vw] bg-white border border-gray-200 rounded-2xl shadow-xl overflow-hidden z-50'>
                    <div className='flex items-center justify-between px-4 py-3 border-b border-gray-100'>
                        <h3 className='font-semibold text-gray-800'>Notifications</h3>
                        {notifications.length > 0 && (
                            <span className='text-xs text-gray-500'>
                                {notifications.length} total
                            </span>
                        )}
                    </div>

                    <div className='max-h-80 overflow-y-auto'>
                        {notifications.length === 0 ? (
                            <div className='px-4 py-10 text-center'>
                                <FaRegBell className='mx-auto text-3xl text-gray-300 mb-2' />
                                <p className='text-sm text-gray-500'>No notifications yet.</p>
                            </div>
                        ) : (
                            notifications.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => handleSelect(item)}
                                    className='w-full text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-100 last:border-0 transition flex gap-3'
                                >
                                    <span
                                        className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${statusDot[(item.status || '').toLowerCase()] || 'bg-gray-400'}`}
                                    />
                                    <span className='flex-1 min-w-0'>
                                        <span className='block text-sm font-medium text-gray-800 truncate capitalize'>
                                            {item.title}
                                        </span>
                                        {item.message && (
                                            <span className='block text-xs text-gray-500 mt-0.5 truncate'>
                                                {item.message}
                                            </span>
                                        )}
                                        <span className='block text-[11px] text-gray-400 mt-1'>
                                            {formatRelative(item.time)}
                                        </span>
                                    </span>
                                </button>
                            ))
                        )}
                    </div>

                    {notifications.length > 0 && (
                        <button
                            onClick={() => handleSelect(null)}
                            className='w-full text-center text-sm text-primary font-medium py-3 border-t border-gray-100 hover:bg-secondary transition'
                        >
                            View all in dashboard
                        </button>
                    )}
                </div>
            )}
        </div>
    )
}

export default NotificationBell
