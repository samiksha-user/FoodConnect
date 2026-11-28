import React, { useState } from 'react'
import { toast } from 'react-toastify'
import { FaEyeSlash } from "react-icons/fa";
import { FaEye } from "react-icons/fa";
import { useNavigate } from 'react-router-dom';

const SignIn = () => {
  const [email, setemail] = useState("")
  const [password, setpassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)

  const demoAccounts = [
    { role: "Admin", email: "admin@foodconnect.com", password: "Admin@12345" },
    { role: "Donor", email: "samiksha@gmail.com", password: "samikshaA45@" },
    { role: "Receiver", email: "helpinghandnepal@gmail.com", password: "Helpinghandnepal123#" },
  ];
  const navigate = useNavigate();

  const fillDemo = (account) => {
    setemail(account.email)
    setpassword(account.password)
    toast.info(`${account.role} credentials filled. Click "Sign in".`)
  }




  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch("http://localhost:3000/api/users/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,

          }),
        }
      )
      const data = await response.json();

      if (!response.ok) {
        toast.error(data.message || "Login failed")
        return
      }
      localStorage.setItem("token", data.token)

      localStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );
      window.dispatchEvent(new Event("userUpdated"));
      toast.success(`Welcome back, ${data.user.name}!`)
      setTimeout(() => {
        if (data.user.role === 'donor' || data.user.role === 'receiver') {
          navigate("/dashboard");
        }
        else if (data.user.role === 'admin') {
          navigate("/admin");
        }
      }, 1500);
    } catch (error) {
      console.error(error)
      toast.error("Something went wrong")
    }
  }
  return (
    <div className=' min-h-screen w-full  bg-secondary px-4 py-8 flex flex-col justify-center items-center' >
      <div className='w-full max-w-md bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-lg'>
        <h2 className='text-center text-primary font-semibold text-2xl'>Sign In</h2>
        <form className='py-4 flex flex-col gap-3 items-center' onSubmit={handleSubmit}>
          <div className='flex flex-col gap-1'>
            <label htmlFor="email">Email</label>
            <input
              className='border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-primary/50 outline-none'
              type="email"
              value={email}
              id='email'
              onChange={(e) => setemail(e.target.value)}
              placeholder='you@example.com'
            />
          </div>

          <div className='flex flex-col gap-1'>
            <label htmlFor="password">Password</label>
            <div className='relative'>
              <input
                className='border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-primary/50  outline-none w-full'
                type={showPassword ? "text" : "password"}
                id='password'
                value={password}
                onChange={(e) => setpassword(e.target.value)}
                placeholder='Password'
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-primary"
              >
                {showPassword ? <FaEye size={20} /> : <FaEyeSlash size={20} />}
              </button>
            </div>
          </div>

          <button
            className='bg-primary px-4 py-2 rounded-lg text-white active:scale-95 transition-all hover:opacity-90'
            type='submit'
          >
            Sign in
          </button>

          <p className='text-center'>
            Don't have an account?{' '}
            <button type='button' className='text-primary cursor-pointer' onClick={() => navigate('/register')}>
              Create account
            </button>
          </p>
        </form>

      </div>

      {/* Demo credentials */}
      <div className='mt-2 border-t border-gray-200 pt-4 bg-white rounded-2xl p-3'>
        <p className='text-xs font-semibold uppercase tracking-wide text-gray-400'>
          Demo accounts 
        </p>

        <div className='mt-2 flex flex-col gap-2'>
          {demoAccounts.map((account) => (
            <button
              key={account.role}
              type='button'
              onClick={() => fillDemo(account)}
              className='flex items-center justify-between gap-2 rounded-lg border border-gray-200 px-3 py-2 text-left text-sm hover:border-primary/50 hover:bg-orange-50'
            >
              <span className='font-semibold text-gray-700'>{account.role}</span>
              <span className='truncate text-xs text-gray-500'>
                {account.email} / {account.password}
              </span>
            </button>
          ))}
        </div>
      </div>

    </div>
  )
}

export default SignIn