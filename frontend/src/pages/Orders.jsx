import { useContext, useEffect } from 'react';
import { Context } from '../context/Context.jsx';
import { Link } from 'react-router-dom';

const Orders = () => {
  const { currency, orders, products, getUserOrders } = useContext(Context);

  useEffect(() => {
    getUserOrders();
  }, []);

  const handleOrderTrack = async () => {
    await getUserOrders();
  };

  if (orders.length === 0) {
    return (
      <div className='w-full min-h-screen flex justify-center items-center bg-blue-50 px-4'>
        <div className='flex flex-col bg-white p-8 rounded-xl shadow-md border border-slate-200'>
          <h2 className='mb-5 text-slate-800 text-center font-semibold'>
            No orders exist yet
          </h2>

          <Link
            to='/products'
            className='px-4 py-2 bg-blue-500 text-white text-center rounded-md hover:bg-blue-600 transition-all duration-200'
          >
            View Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className='max-w-6xl w-full mx-auto px-4 py-10 space-y-6'>

      {orders.map((order) => (
        <div
          key={order._id}
          className='border border-slate-200 rounded-lg shadow-sm p-5 flex flex-col gap-5 bg-white'
        >

          {/* HEADER */}
          <div className='flex flex-col md:flex-row md:justify-between md:items-center gap-3 border-b border-slate-200 pb-3'>

            <div className='text-sm text-slate-600'>
              <p>
                Total Payment:{' '}
                <span className='font-semibold text-slate-800'>
                  {currency}{order.amount}
                </span>
              </p>

              <p>
                Payment Method:{' '}
                <span className='text-slate-500 capitalize'>
                  {order.paymentMethod}
                </span>
              </p>
              <p>
                Payment Status:{' '}
                <span className='text-slate-500 capitalize'>
                  {order.payment ? 'Paid' : 'Pending'}
                </span>
              </p>
            </div>

            <div className='flex items-center gap-2'>
              <span className='w-2 h-2 rounded-full bg-green-500'></span>
              <p className='text-sm md:text-base font-medium text-slate-700'>
                {order.status}
              </p>
            </div>

          </div>

          {/* ITEMS */}
          <div className='flex flex-col gap-4'>

            {order.items.map((item, i) => {

              const product = products.find(
                (product) =>
                  String(product._id) === String(item.productId)
              );

              const productImage = product?.images?.[0];

              return (
                <div
                  key={i}
                  className='flex items-start gap-4 text-sm'
                >

                  <img
                    className='w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-md border border-slate-200'
                    src={productImage || '/placeholder.png'}
                    alt={item.name}
                  />

                  <div className='flex-1'>
                    <p className='sm:text-base font-medium text-slate-800'>
                      {item.name}
                    </p>

                    <div className='flex flex-wrap items-center gap-3 mt-1 text-slate-600'>
                      <p>Qty: {item.quantity}</p>

                      <p>
                        Price: {currency}{item.price}
                      </p>

                      {item.size && (
                        <p className='px-2 py-1 bg-slate-100 text-slate-700 rounded text-xs'>
                          {item.size}
                        </p>
                      )}
                    </div>
                  </div>

                </div>
              );
            })}

          </div>

          {/* TRACK ORDER */}
          <div className='flex justify-end'>
            <button
              onClick={handleOrderTrack}
              className='border border-slate-300 px-4 py-2 text-sm font-medium rounded-md text-slate-700 hover:bg-slate-900 hover:text-white transition-all duration-200'
            >
              Track Order
            </button>
          </div>

        </div>
      ))}

    </div>
  );
};

export default Orders;