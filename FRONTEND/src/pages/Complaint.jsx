import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { MdReport, MdSend } from 'react-icons/md'
import { createComplaint, getMyComplaints } from '../api/ComplaintApi'

const statusClass = (status) => {
  const value = status?.toLowerCase();

  if (value === 'resolved') {
    return 'bg-green-100 text-green-700';
  }

  if (value === 'replied' || value === 'in progress' || value === 'in_progress') {
    return 'bg-blue-100 text-blue-700';
  }

  return 'bg-amber-100 text-amber-700';
};

const formatDate = (value) => {
  if (!value) return 'N/A';

  return new Date(value).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

const Complaint = () => {
  const [description, setDescription] = useState('');
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadComplaints = async () => {
      try {
        const data = await getMyComplaints();
        if (active) {
          setComplaints(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load complaints');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadComplaints();

    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const message = description.trim();
    if (!message) {
      toast.error('Please write your complaint');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const created = await createComplaint(message);
      setComplaints((previous) => [created, ...previous]);
      setDescription('');
      toast.success('Complaint submitted successfully');
    } catch (err) {
      const message = err.message || 'Failed to submit complaint';
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className='min-h-screen bg-gray-50 pt-28 pb-16 px-4 sm:px-6 lg:px-8'>
      <div className='max-w-5xl mx-auto'>
        <div className='mb-8'>
          <div className='w-fit text-primary bg-other rounded-xl px-3 py-1 flex gap-2 items-center'>
            <MdReport />
            <span>Complaint</span>
          </div>
          <h1 className='text-3xl sm:text-4xl font-semibold mt-5'>Submit a Complaint</h1>
          <p className='text-gray-600 mt-3 max-w-2xl'>
            Tell us what went wrong. Our admin team will review your complaint and reply here.
          </p>
        </div>

        <div className='grid gap-8 lg:grid-cols-2'>
          <form onSubmit={handleSubmit} className='bg-white rounded-2xl border border-gray-200 p-6 shadow-sm'>
            <label htmlFor='complaint' className='block text-sm font-semibold text-gray-700'>
              Your complaint
            </label>
            <textarea
              id='complaint'
              rows={8}
              maxLength={1000}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder='Describe the issue you faced...'
              className='mt-3 w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-700 outline-none focus:border-primary focus:ring-2 focus:ring-orange-100 resize-none'
            />
            <div className='flex items-center justify-between mt-2 text-xs text-gray-500'>
              <span>Be specific so we can help quickly.</span>
              <span>{description.length}/1000</span>
            </div>

            <button
              type='submit'
              disabled={submitting}
              className='mt-5 bg-primary text-white rounded-xl px-5 py-3 flex items-center gap-2 hover:bg-hoverBtn active:scale-95 transition-all disabled:opacity-60 disabled:active:scale-100'
            >
              <MdSend />
              {submitting ? 'Submitting...' : 'Submit Complaint'}
            </button>
          </form>

          <section className='bg-white rounded-2xl border border-gray-200 p-6 shadow-sm'>
            <div className='flex items-center justify-between'>
              <h2 className='text-xl font-semibold'>My Complaints</h2>
              <span className='text-sm text-gray-500'>{complaints.length} total</span>
            </div>

            {error && (
              <p className='mt-5 rounded-xl bg-red-50 text-red-600 px-4 py-3 text-sm'>{error}</p>
            )}

            {loading ? (
              <p className='mt-6 text-gray-500'>Loading complaints...</p>
            ) : complaints.length === 0 ? (
              <div className='mt-8 border border-dashed border-gray-300 rounded-xl px-4 py-10 text-center'>
                <MdReport className='mx-auto text-3xl text-gray-400' />
                <p className='text-gray-600 mt-3'>You have not submitted any complaints yet.</p>
              </div>
            ) : (
              <div className='mt-5 space-y-4 max-h-[500px] overflow-y-auto pr-1'>
                {complaints.map((complaint) => (
                  <article key={complaint.id} className='border border-gray-200 rounded-xl p-4'>
                    <div className='flex items-start justify-between gap-3'>
                      <p className='text-gray-700 whitespace-pre-wrap break-words'>{complaint.description}</p>
                      <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${statusClass(complaint.status)}`}>
                        {complaint.status || 'open'}
                      </span>
                    </div>
                    <p className='text-xs text-gray-500 mt-3'>Submitted {formatDate(complaint.createdAt)}</p>
                    {complaint.reply && (
                      <div className='mt-3 rounded-lg border border-orange-200 bg-orange-50 p-3'>
                        <p className='text-xs font-semibold text-primary'>Admin reply</p>
                        <p className='text-sm text-gray-700 whitespace-pre-wrap break-words mt-1'>
                          {complaint.reply}
                        </p>
                        {complaint.repliedAt && (
                          <p className='text-xs text-gray-500 mt-2'>
                            Replied {formatDate(complaint.repliedAt)}
                          </p>
                        )}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}

export default Complaint
