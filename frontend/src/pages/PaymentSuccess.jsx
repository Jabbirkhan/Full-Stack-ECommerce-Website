import React from 'react';
import { Link } from 'react-router-dom';
import { FiCheckCircle, FiShoppingBag, FiArrowRight, FiShield } from 'react-icons/fi';

const PaymentSuccess = () => {
  return (
    <div className='min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-emerald-50 px-4 py-10'>
      <div className='w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xl shadow-emerald-100/50 text-center'>

        {/* Success Icon */}
        <div className='mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-emerald-50'>
          <div className='flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100'>
            <FiCheckCircle className='text-5xl text-emerald-500' />
          </div>
        </div>

        {/* Status Badge */}
        <span className='mb-4 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-600'>
          <span className='h-2 w-2 rounded-full bg-emerald-500'></span>
          Payment Successful
        </span>

        {/* Heading */}
        <h1 className='mb-3 text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl'>
          Thank You for Your Order!
        </h1>

        <p className='mx-auto max-w-sm text-sm leading-6 text-slate-500 sm:text-base'>
          Your payment has been successfully verified. Your order is now confirmed, and we will start processing it shortly.
        </p>

        {/* Confirmation Details */}
        <div className='my-7 rounded-xl border border-slate-100 bg-slate-50 p-4 text-left'>
          <div className='flex items-start gap-3'>
            <FiCheckCircle className='mt-0.5 shrink-0 text-xl text-emerald-500' />
            <div>
              <p className='text-sm font-semibold text-slate-700'>
                Payment Confirmed
              </p>
              <p className='mt-1 text-xs leading-5 text-slate-500'>
                Your transaction has been successfully processed. Thank you for shopping with us.
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className='flex flex-col gap-3 sm:flex-row'>
          <Link
            to='/products'
            className='flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-blue-700'
          >
            <FiShoppingBag className='text-lg' />
            Continue Shopping
          </Link>

          <Link
            to='/orders'
            className='flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-all duration-200 hover:bg-slate-50'
          >
            View Orders
            <FiArrowRight className='text-lg' />
          </Link>
        </div>

        {/* Security Note */}
        <p className='mt-6 flex items-center justify-center gap-1.5 text-xs text-slate-400'>
          <FiShield className='text-sm' />
          Your payment was processed securely.
        </p>

      </div>
    </div>
  );
};

export default PaymentSuccess;