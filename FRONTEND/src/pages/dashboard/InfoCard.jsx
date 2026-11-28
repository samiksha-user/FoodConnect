import React from 'react'
import { IoCheckmark, IoClose } from "react-icons/io5";
import { FaEye, FaPen, FaTrashAlt } from "react-icons/fa";

const statusStyles = {
    available: 'bg-green-100 text-green-700',
    reserved: 'bg-amber-100 text-amber-700',
    expired: 'bg-red-100 text-red-700',
    requested: 'bg-blue-100 text-blue-700',
    pending: 'bg-yellow-100 text-yellow-700',
    approved: 'bg-emerald-100 text-emerald-700',
    accepted: 'bg-emerald-100 text-emerald-700',
    rejected: 'bg-red-100 text-red-700',
    declined: 'bg-red-100 text-red-700',
    completed: 'bg-gray-200 text-gray-700',
    cancelled: 'bg-gray-100 text-gray-500',
}

const InfoCard = ({
    img,
    heading,
    info,
    status,
    button1,
    button2,
    onButton1,
    onButton2,
    showButtons = false,
    showComplete = false,
    onComplete,
    completeLabel = 'Mark as Completed',
    description,
    quantity,
    unit,
    pickupTime,
    expiryDate,
    category,
    requestCount,
    foodType,
    type,
    requestedTime,
    onViewDetails,
    onEdit,
    onDelete,
    deleteLabel = 'Delete'
}) => {
    const statusKey = (status || '').toString().toLowerCase()
    const badgeClass = statusStyles[statusKey] || 'bg-gray-100 text-gray-600'
    const statusLabel = status
        ? status.toString().charAt(0).toUpperCase() + status.toString().slice(1)
        : ''
    const initials = (heading || '?').toString().trim().charAt(0).toUpperCase()

    const details = []
    if (quantity !== undefined && quantity !== null && quantity !== '') {
        details.push({ label: 'Quantity', value: `${quantity}${unit ? ` ${unit}` : ''}` })
    }
    if (category) details.push({ label: 'Category', value: category })
    if (foodType) details.push({ label: 'Type', value: foodType })
    if (type) details.push({ label: 'Receiver Type', value: type })
    if (pickupTime) details.push({ label: 'Pickup', value: pickupTime })
    if (expiryDate) details.push({ label: 'Expires', value: expiryDate })
    if (requestedTime) details.push({ label: 'Requested', value: requestedTime })
    if (requestCount !== undefined) details.push({ label: 'Requests', value: requestCount })

    const hasActions = Boolean(onViewDetails || onEdit || onDelete)

    return (
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300">

            <div className="p-4 sm:p-5 flex gap-4">

                {img ? (
                    <img
                        src={img}
                        alt={heading || 'Food'}
                        className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 object-cover rounded-xl bg-gray-100"
                    />
                ) : (
                    <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-full bg-primary text-white flex items-center justify-center text-2xl sm:text-3xl font-semibold uppercase">
                        {initials}
                    </div>
                )}

                <div className="flex-1 min-w-0">

                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-semibold text-gray-800 break-words">
                            {heading}
                        </h3>

                        {statusLabel && (
                            <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${badgeClass}`}>
                                {statusLabel}
                            </span>
                        )}
                    </div>

                    {info && (
                        <p className="text-sm text-gray-700 font-medium mt-1">
                            {info}
                        </p>
                    )}

                    {description && (
                        <p className="text-sm text-gray-500 mt-1">
                            {description}
                        </p>
                    )}

                    {details.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1.5 mt-3 text-sm">
                            {details.map((detail) => (
                                <p key={detail.label} className="text-gray-500 truncate">
                                    <span className="font-medium text-gray-600">{detail.label}:</span> {detail.value}
                                </p>
                            ))}
                        </div>
                    )}

                </div>
            </div>

            {/* Request actions (Accept / Decline) */}
            {showButtons && (
                <div className="flex flex-col sm:flex-row sm:justify-end gap-2 px-4 sm:px-5 py-3 border-t border-gray-100 bg-gray-50/60 rounded-b-2xl">
                    <button
                        onClick={onButton1}
                        className="flex items-center justify-center gap-2 px-5 py-2 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-700 active:scale-[0.98] transition"
                    >
                        <IoCheckmark size={18} />
                        {button1}
                    </button>

                    <button
                        onClick={onButton2}
                        className="flex items-center justify-center gap-2 px-5 py-2 rounded-lg border border-red-200 bg-white text-red-600 text-sm font-medium hover:bg-red-50 active:scale-[0.98] transition"
                    >
                        <IoClose size={18} />
                        {button2}
                    </button>
                </div>
            )}

            {/* Complete action (shown after the donor approves a request) */}
            {showComplete && (
                <div className="flex flex-col sm:flex-row sm:justify-end gap-2 px-4 sm:px-5 py-3 border-t border-gray-100 bg-gray-50/60 rounded-b-2xl">
                    <button
                        onClick={onComplete}
                        className="flex items-center justify-center gap-2 px-5 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 active:scale-[0.98] transition"
                    >
                        <IoCheckmark size={18} />
                        {completeLabel}
                    </button>
                </div>
            )}

            {/* Donation actions (View / Edit / Delete) */}
            {!showButtons && !showComplete && hasActions && (
                <div className="flex flex-col sm:flex-row sm:justify-end gap-2 px-4 sm:px-5 py-3 border-t border-gray-100 bg-gray-50/60 rounded-b-2xl">
                    {onViewDetails && (
                        <button
                            onClick={onViewDetails}
                            className="flex items-center justify-center gap-2 px-5 py-2 rounded-lg bg-primary text-white text-sm font-medium hover:bg-hoverBtn active:scale-[0.98] transition"
                        >
                            <FaEye size={15} />
                            View Details
                        </button>
                    )}

                    {onEdit && (
                        <button
                            onClick={onEdit}
                            className="flex items-center justify-center gap-2 px-5 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 text-sm font-medium hover:bg-gray-100 active:scale-[0.98] transition"
                        >
                            <FaPen size={14} />
                            Edit
                        </button>
                    )}

                    {onDelete && (
                        <button
                            onClick={onDelete}
                            className="flex items-center justify-center gap-2 px-5 py-2 rounded-lg border border-red-200 bg-white text-red-600 text-sm font-medium hover:bg-red-600 hover:text-white active:scale-[0.98] transition"
                        >
                            <FaTrashAlt size={14} />
                            {deleteLabel}
                        </button>
                    )}
                </div>
            )}

        </div>
    )
}

export default InfoCard
