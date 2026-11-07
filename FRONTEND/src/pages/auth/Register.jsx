
import React, { useState } from 'react'
import { toast } from 'react-toastify'
import { FaEyeSlash, FaEye } from "react-icons/fa";
import { useNavigate } from 'react-router-dom';

const Register = ({ role }) => {

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    businessName: '',
    organizationName: '',
    type: '',
    email: '',
    address: '',
    password: ''
  })

  const [nameError, setNameError] = useState('')
  const [paserror, setPaserror] = useState('')
  const [emailError, setEmailError] = useState('')
  const [phoneError, setPhoneError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { id, value } = e.target;

    setFormData({
      ...formData,
      [id]: value,
    })

    if (id === "name") setNameError("")
    if (id === "phone") setPhoneError("")
    if (id === "password") setPaserror("")
    if (id === "email") setEmailError("")
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Name validation
    const nameRegex = /^[A-Za-z\s]+$/;

    if (!nameRegex.test(formData.name)) {
      setNameError("Name should contain only letters");
      return;
    }

    // Phone validation
    const phoneRegex = /^9[78]\d{8}$/;

    if (role !== 'admin' && !phoneRegex.test(formData.phone)) {
      setPhoneError("Enter a valid 10-digit phone number starting with 97 or 98");
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(formData.email)) {
      setEmailError("Please enter a valid email address");
      return;
    }

    // Password validation
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;

    if (!passwordRegex.test(formData.password)) {
      setPaserror(
        "Password must be at least 8 characters and contain uppercase, lowercase, number, and special character."
      );
      return;
    }

    setPaserror("");

    try {
      const response = await fetch("http://localhost:3000/api/users/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          role: role,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        toast.error(data.message || "Registration failed")
        return
      }

      toast.success("Registration request sent for approval!")
      setSubmitted(true)

    } catch (error) {
      console.error("Registration error:", error)
      toast.error("Something went wrong")
    }
  }

  // Success screen
  if (submitted) {
    return (
      <div className='bg-white rounded-xl border border-gray-200 px-8 py-10 shadow text-center'>
        <h2 className='text-primary font-semibold text-2xl'>
          Request sent for approval
        </h2>

        <p className='mt-3 text-gray-600'>
          Your registration request is sent to the admin.
          <br />
          <span className='font-medium text-gray-800'>
            After approval you can login.
          </span>
        </p>

        <p className='mt-2 text-sm text-gray-500'>
          A confirmation email will be sent to <strong>{formData.email}</strong>.
        </p>

        <button
          type='button'
          onClick={() => navigate('/signIn')}
          className='mt-6 bg-primary px-5 py-2 rounded-lg text-white hover:opacity-90'
        >
          Go to Sign in
        </button>
      </div>
    )
  }

  return (
    <div className='bg-white rounded-xl border border-gray-200 px-8 py-5 shadow'>

      <h2 className='text-center text-primary font-semibold text-2xl'>
        Create Account
      </h2>

      <form className='py-2 flex flex-col gap-2' onSubmit={handleSubmit}>

        <div className='flex justify-between gap-3'>
          <div className='flex flex-col gap-1 w-full'>
            <label htmlFor="name">Full Name</label>

            <input
              className='border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-primary/50 outline-none'
              type="text"
              id='name'
              placeholder="your name"
              value={formData.name}
              onChange={handleChange}
              minLength={2}
              required
            />

            {nameError && (
              <p className="text-red-500 text-sm mt-1">{nameError}</p>
            )}
          </div>

          {role !== 'admin' && (
            <div className='flex flex-col gap-1 w-full'>
              <label htmlFor="phone">Phone</label>

              <input
                className='border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-primary/50 outline-none'
                type="text"
                id='phone'
                placeholder='98XXXXXXXX'
                value={formData.phone}
                onChange={handleChange}
                maxLength={10}
                required
              />

              {phoneError && (
                <p className="text-red-500 text-sm mt-1">{phoneError}</p>
              )}
            </div>
          )}
        </div>

        {role !== 'admin' && (
          <div className='flex flex-col gap-1'>
            <label htmlFor={role === "receiver" ? "organizationName" : "businessName"}>
              {role === "receiver" ? "Organization Name" : "Business Name"}
            </label>

            <input
              className='border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-primary/50 outline-none'
              type="text"
              id={role === "receiver" ? "organizationName" : "businessName"}
              value={role === "receiver" ? formData.organizationName : formData.businessName}
              onChange={handleChange}
              placeholder='Enter its name'
              required
            />
          </div>
        )}

        {role === "donor" && (
          <div className="flex flex-col gap-1">
            <label htmlFor="type">Donor Type</label>

            <select
              id="type"
              value={formData.type}
              onChange={handleChange}
              required
              className="border-2 border-gray-300 rounded-lg px-4 py-2 outline-none"
            >
              <option value="" disabled>Select donor type</option>
              <option value="restaurant">Restaurant</option>
              <option value="hotel">Hotel</option>
              <option value="cafe">Cafe</option>
              <option value="event">Event</option>
              <option value="shop">Shop</option>
              <option value="household">Household</option>
              <option value="other">Other</option>
            </select>
          </div>
        )}

        {role === 'receiver' && (
          <div className='flex flex-col gap-1'>
            <label htmlFor="type">Organization Type</label>

            <select
              id="type"
              value={formData.type}
              onChange={handleChange}
              required
              className='border-2 border-gray-300 rounded-lg px-4 py-2 outline-none'
            >
              <option value="" disabled>Select organization type</option>
              <option value="NGO">NGO</option>
              <option value="community Organization">Community Organization</option>
              <option value="charity">Charity</option>
              <option value="shelter">Shelter</option>
              <option value="other">Other</option>
            </select>
          </div>
        )}

        <div className='flex flex-col gap-1'>
          <label htmlFor="email">Email</label>

          <input
            className='border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-primary/50 outline-none'
            type="email"
            id='email'
            placeholder='you@example.com'
            value={formData.email}
            onChange={handleChange}
            required
          />

          {emailError && (
            <p className="text-red-500 text-sm mt-1">{emailError}</p>
          )}
        </div>

        <div className='flex flex-col gap-1'>
          <label htmlFor="password">Password</label>

          <div className='relative'>
            <input
              className='border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-primary/50 outline-none w-full'
              type={showPassword ? "text" : "password"}
              id='password'
              placeholder='Enter your password'
              value={formData.password}
              onChange={handleChange}
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-primary"
            >
              {showPassword ? <FaEye size={20} /> : <FaEyeSlash size={20} />}
            </button>
          </div>

          {paserror && (
            <p className="text-red-500 text-sm mt-1">{paserror}</p>
          )}
        </div>

        {role !== 'admin' && (
          <div className='flex flex-col gap-1'>
            <label htmlFor="address">Address/area</label>

            <input
              className='border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-primary/50 outline-none'
              type="text"
              id='address'
              placeholder='Street, city'
              value={formData.address}
              onChange={handleChange}
              required
            />
          </div>
        )}

        <button
          className='bg-primary px-4 py-2 rounded-lg text-white active:scale-95 transition-all hover:opacity-90'
          type='submit'
        >
          Create {role} account
        </button>

        <p className='text-center'>
          Already have an account?{' '}

          <button
            type='button'
            className='text-primary cursor-pointer'
            onClick={() => navigate('/signIn')}
          >
            Sign in
          </button>
        </p>

      </form>
    </div>
  )
}

export default Register
