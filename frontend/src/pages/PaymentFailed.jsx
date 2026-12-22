import React from 'react';
import { Link } from 'react-router-dom';
import {
  FiXCircle,
  FiRefreshCw,
  FiShoppingBag,
  FiArrowLeft,
  FiAlertCircle,
  FiShield
} from 'react-icons/fi';

const PaymentFailed = () => {
  return (
    <div className='min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-red-50 via-white to-blue-50 px-4 py-10'>
      <div className='w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xl shadow-red-100/50 sm:p-8'>

        {/* Failed Icon */}
        <div className='mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-red-50'>
          <div className='flex h-16 w-16 items-center justify-center rounded-full bg-red-100'>
            <FiXCircle className='text-5xl text-red-500' />
          </div>
        </div>

        {/* Status Badge */}
        <span className='mb-4 inline-flex items-center gap-2 rounded-full bg-red-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-red-600'>
          <span className='h-2 w-2 rounded-full bg-red-500'></span>
          Payment Failed
        </span>

        {/* Heading */}
        <h1 className='mb-3 text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl'>
          Payment Unsuccessful
        </h1>

        <p className='mx-auto max-w-sm text-sm leading-6 text-slate-500 sm:text-base'>
          We couldn't complete your payment. Don't worry, your order hasn't been confirmed. You can try again or choose another payment method.
        </p>

        {/* Error Information */}
        <div className='my-7 rounded-xl border border-red-100 bg-red-50/70 p-4 text-left'>
          <div className='flex items-start gap-3'>
            <FiAlertCircle className='mt-0.5 shrink-0 text-xl text-red-500' />
            <div>
              <p className='text-sm font-semibold text-slate-700'>
                Transaction Not Completed
              </p>
              <p className='mt-1 text-xs leading-5 text-slate-500'>
                Your payment could not be verified. If any amount was deducted, please contact your bank or payment provider.
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className='flex flex-col gap-3'>
          <Link
            to='/cart'
            className='flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-blue-700'
          >
            <FiRefreshCw className='text-lg' />
            Try Again
          </Link>

          <Link
            to='/products'
            className='flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-all duration-200 hover:bg-slate-50'
          >
            <FiShoppingBag className='text-lg' />
            Continue Shopping
          </Link>
        </div>

        {/* Security Note */}
        <p className='mt-6 flex items-center justify-center gap-1.5 text-xs text-slate-400'>
          <FiShield className='text-sm' />
          Your payment information remains secure.
        </p>

        <Link
          to='/'
          className='mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-blue-600'
        >
          <FiArrowLeft />
          Back to Home
        </Link>

      </div>
    </div>
  );
};

export default PaymentFailed;