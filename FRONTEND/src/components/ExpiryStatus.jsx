import React from 'react'

const ExpiryStatus = ({expiryDate}) => {
     const daysLeft = expiryDate
        ? Math.ceil(
            (new Date(expiryDate) - new Date()) /
            (1000 * 60 * 60 * 24)
        )
        : null;
  return (
    <div>
     <p
            className={
                daysLeft === null
                    ? 'text-gray-500'
                    : daysLeft < 0
                        ? 'text-red-600'
                        : 'text-green-600'
            }
        >
            {daysLeft === null
                ? 'No expiry date'
                : daysLeft < 0
                    ? 'Expired'
                    : daysLeft === 0
                        ? 'Expires today'
                        : `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left`}
        </p>
    </div>
  )
}

export default ExpiryStatus