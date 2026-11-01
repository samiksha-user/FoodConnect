import React, { useState } from 'react'
import { RxCross2 } from "react-icons/rx";

const RequestModal = ({ donations, onClose, onSubmit }) => {
  const [requesMessage, setrequesMessage] = useState('');
  const [quantity, setQuantity] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!requesMessage.trim() || !quantity || Number(quantity) < 1) {
      return;
    }

    // Send BOTH message and quantity
    onSubmit(requesMessage, Number(quantity));
  };

  return (
    <div
      className='fixed inset-0 z-50 flex justify-center items-center bg-black/50 px-4 py-6'
      onClick={onClose}
    >
      <div
        className='bg-white w-full max-w-lg rounded-3xl p-6 shadow-xl'
        onClick={(e) => e.stopPropagation()}
      >
        <div className='flex justify-between items-center'>
          <h3 className='font-semibold text-2xl pb-6 pt-2'>Request Donation</h3>
          <button
            type='button'
            onClick={onClose}
            className='text-gray-500 hover:text-black text-2xl cursor-pointer'
          >
            &times;
          </button>
        </div>

        <div className='px-5 py-3 rounded-2xl bg-secondary/50 w-full'>
          <h4>{donations?.foodName}</h4>
          <p className='text-gray-400'>
            {donations?.quantity ?? 'Not provided'} {donations?.items?.unit || ''}
          </p>
          <p className='text-sm text-gray-600 mt-1'>
            Location: {donations?.location || 'Not provided'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="m-3">
          <label htmlFor="quantity">Quantity required*</label>

          <input
            type="number"
            id="quantity"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            required
            placeholder="Enter quantity"
            className="w-full border border-gray-200 rounded-2xl p-3 outline-none focus:border-primary mb-4"
          />

          <label htmlFor="requestMessage">Message to donor*</label>

          <textarea
            id="requestMessage"
            value={requesMessage}
            onChange={(e) => setrequesMessage(e.target.value)}
            rows={4}
            maxLength={500}
            required
            className="w-full border border-gray-200 rounded-2xl p-3 outline-none focus:border-primary resize-none"
            placeholder="Explain who this food will serve, how many people, and when you can pick it up."
          />

          <div className="flex gap-4 pb-4 mt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 w-full rounded-2xl border border-gray-200"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={!requesMessage.trim() || !quantity || Number(quantity) < 1}
              className="px-4 py-2 w-full rounded-2xl border border-gray-200 bg-primary text-white hover:bg-hoverBtn disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Send Request
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RequestModal;