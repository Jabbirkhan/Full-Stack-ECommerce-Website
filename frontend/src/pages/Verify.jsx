import { useContext } from 'react';
import { Context } from '../context/Context';
import { useEffect } from 'react';
import { toast } from 'react-toastify';
import { FiShield, FiLock } from 'react-icons/fi';
import axiosInstance from '../utils/axiosInstance.js';

const Verify = () => {

  const { navigate, authState, getUserCart } = useContext(Context);

  // 5. Here we get the query parameters that backend send
  const queryParams = new URLSearchParams(window.location.search);
  const success = queryParams.get('success');
  const canceled = queryParams.get('canceled');
  const orderId = queryParams.get('orderId');

  console.log('Query Parameters:', { success, canceled, orderId });

  // 6. Here we verify the payment status by sending a request to backend with orderId and success query parameters, backend will verify the payment status and update the order status in database, and also clear the cart data in user profile if payment is successful
  const verifyPayment = async () => {
    try {
      if (authState === 'unauthenticated') {
        navigate('/login');
        window.location.reload();
        return;
      }

      if (canceled === "true" || !orderId) {
        navigate("/payment-failed");
        return;
      }

      const response = await axiosInstance.post(`/api/v1/user/verifystripeorder?orderId=${orderId}`);
      if (response.data.payment) {
        toast.success(response.data.message || "Payment Verified");
        console.log('Payment Verified:', response.data);
        getUserCart();
        navigate('/payment-success');
      } else {
        toast.error(response.data.message || "Unable to verify payment");
        navigate('/payment-failed');
      }

    } catch (error) {
      toast.error(error.response?.data?.message);
    }
  }

  useEffect(() => {
    verifyPayment();
  }, []);

  return (
    <div className='min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50 px-4 py-10'>
      <div className='w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xl shadow-blue-100/50 text-center'>

        <div className='relative mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-blue-50'>
          <div className='absolute inset-0 rounded-full border-4 border-blue-100 border-t-blue-500 animate-spin'></div>
          <div className='flex h-12 w-12 items-center justify-center rounded-full bg-blue-100'>
            <FiShield className='text-2xl text-blue-600' />
          </div>
        </div>

        <span className='mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-600'>
          <span className='h-2 w-2 rounded-full bg-blue-500 animate-pulse'></span>
          Payment Verification
        </span>

        <h2 className='mb-3 text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl'>
          Verifying Your Payment
        </h2>

        <p className='mx-auto max-w-sm text-sm leading-6 text-slate-500 sm:text-base'>
          Please wait while we securely verify your payment. This process may take a few moments.
        </p>

        <div className='my-7 flex items-center justify-center gap-2'>
          <span className='h-2 w-2 rounded-full bg-blue-500 animate-bounce'></span>
          <span className='h-2 w-2 rounded-full bg-blue-500 animate-bounce [animation-delay:150ms]'></span>
          <span className='h-2 w-2 rounded-full bg-blue-500 animate-bounce [animation-delay:300ms]'></span>
        </div>

        <div className='rounded-xl border border-slate-100 bg-slate-50 p-4 text-left'>
          <div className='flex items-start gap-3'>
            <FiLock className='mt-0.5 shrink-0 text-lg text-blue-600' />
            <div>
              <p className='text-sm font-semibold text-slate-700'>
                Secure Payment Processing
              </p>
              <p className='mt-1 text-xs leading-5 text-slate-500'>
                Your transaction is being checked securely. Please do not refresh or close this page.
              </p>
            </div>
          </div>
        </div>

        <p className='mt-6 flex items-center justify-center gap-1.5 text-xs text-slate-400'>
          <FiShield className='text-sm' />
          Protected payment verification
        </p>

      </div>
    </div>
  )
}

export default Verify
