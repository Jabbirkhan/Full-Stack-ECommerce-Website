import { Order } from "../models/orderModel.js";
import { Product } from "../models/productModel.js";
import { User } from "../models/userModel.js";
// Import the Stripe library
import Stripe from "stripe";

// Stripe initialization
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173"; // Replace with your frontend URL

// global variables
const currency = "USD";
const deliveryCharge = 10;

const placeOrder = async (req, res) => {
    try {
        const id = req.user._id;
        const { items, address, amount, paymentMethod } = req.body;

        if (!items || !address || !amount || !paymentMethod) {
            return res
                .status(400)
                .json({ success: false, message: "All fields are required" });
        }

        const orderData = {
            userId: id,
            items,
            address,
            amount,
            paymentMethod,
            payment: false,
            status: "Order Placed",
            date: Date.now(),
        };

        const order = await Order.create(orderData);
        await order.save();

        await User.findByIdAndUpdate(id, { cartData: {} }); // After successfull order, we empty the user cart

        return res
            .status(200)
            .json({ success: true, message: "Order Placed successfully" });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const createStripeSession = async (order) => {
    const line_items = order.items.map((item) => ({
        price_data: {
            currency: currency,
            product_data: {
                name: item.name,
            },
            unit_amount: Math.round(item.price * 100), // Stripe requires amount in cents
        },
        quantity: item.quantity,
    }));

    line_items.push({
        price_data: {
            currency: currency,
            product_data: {
                name: "Delivery Charges",
            },
            unit_amount: deliveryCharge * 100, // Stripe requires amount in cents
        },
        quantity: 1,
    });

    return stripe.checkout.sessions.create(
        {
            mode: "payment",
            line_items,
            success_url: `${frontendUrl}/verify?success=true&orderId=${order._id}`,
            cancel_url: `${frontendUrl}/verify?canceled=true&orderId=${order._id}`,
            // Metadata for the Checkout Session.
            metadata: {
                orderId: order._id.toString(),
                userId: order.userId.toString(),
            },
            // Metadata for the PaymentIntent used by our webhook.
            payment_intent_data: {
                metadata: {
                    orderId: order._id.toString(),
                    userId: order.userId.toString(),
                },
            },
        },
        {
            idempotencyKey: `checkout-session-${order._id}`,
        },
    );
};

const placeStripeOrder = async (req, res) => {
    try {
        const userId = req.user._id;
        const { items, address, amount, paymentMethod, idempotencyKey } = req.body;

        if (
            !Array.isArray(items) ||
            !items.length ||
            !address ||
            !amount ||
            !paymentMethod
        ) {
            return res
                .status(400)
                .json({ success: false, message: "All fields are required" });
        }

        const isValidUUID =
            typeof idempotencyKey === "string" &&
            /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
                idempotencyKey,
            );

        if (!isValidUUID) {
            return res
                .status(400)
                .json({
                    success: false,
                    message: "A valid idempotency UUID is required",
                });
        }

        const existingOrder = await Order.findOne({
            userId,
            idempotencyKey,
        });

        if (existingOrder) {
            const session = await createStripeSession(existingOrder);
            return res.status(200).json({ success: true, session_url: session.url });
        }

        let TotalAmount = 0;
        const productData = [];
        for (const item of items) {
            const product = await Product.findById(item._id);
            if (!product) {
                return res
                    .status(404)
                    .json({ success: false, message: "Product not found" });
            }
            const quantity = Number(item.quantity);
            if (!Number.isSafeInteger(quantity) || quantity < 1) {
                return res
                    .status(400)
                    .json({ success: false, message: "Invalid product quantity" });
            }

            const price = product.price;
            if (!Number.isFinite(price) || price < 0) {
                return res
                    .status(400)
                    .json({ success: false, message: "Invalid product price" });
            }

            TotalAmount += price * quantity;

            productData.push({
                productId: product._id,
                name: product.name,
                size: item.size,
                quantity,
                price,
            });
        }
        // Add delivery charges on the backend.
        TotalAmount += deliveryCharge;

        const orderData = {
            userId,
            items: productData,
            address,
            amount: TotalAmount,
            paymentMethod,
            idempotencyKey,
            date: Date.now(),
        };

        const order = await Order.create(orderData);
        await order.save();

        const session = await createStripeSession(order);

        return res.status(200).json({ success: true, session_url: session.url });
    } catch (error) {
        if (error.code === 11000 && idempotencyKey) {
            const userId = req.user._id;
            const existingOrder = await Order.findOne({
                userId,
                idempotencyKey,
            });

            if (existingOrder) {
                try {
                    const session = await createStripeSession(existingOrder);
                    return res
                        .status(200)
                        .json({ success: true, session_url: session.url });
                } catch (sessionError) {
                    console.error("Stripe session retry failed:", sessionError);
                }
            }
        }

        return res.status(500).json({ success: false, message: error.message });
    }
};

const handlePaymentIntent = async (paymentIntentId, payment) => {
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    const { orderId, userId } = paymentIntent.metadata;

    if (!orderId || !userId) {
        throw new Error("Payment metadata is missing");
    }

    const order = await Order.findOne({
        _id: orderId,
        userId,
    });

    if (!order) {
        throw new Error("Order not found");
    }

    if (payment) {
        if (paymentIntent.status !== "succeeded") {
            throw new Error("Payment is not successful");
        }

        if (
            paymentIntent.currency !== currency.toLowerCase() ||
            paymentIntent.amount_received !== Math.round(order.amount * 100)
        ) {
            throw new Error("Payment amount or currency mismatch");
        }

        // Already paid: safely ignore duplicate success events.
        if (order.payment) {
            return;
        }

        order.payment = true;
        await order.save();

        console.log("Order payment successfully updated:", order._id);
    } else {
        // Never downgrade a successfully paid order.
        if (order.payment) {
            return;
        }

        order.payment = false;
        await order.save();

        console.log("Order payment failed:", order._id);
    }
};

const stripeWebhook = async (req, res) => {
    const signature = req.headers["stripe-signature"];

    let event;

    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET
        );
    } catch (error) {
        console.error("Stripe webhook signature error:", error.message);
        return res.status(400).send("Invalid webhook signature");
    }

    console.log("Stripe webhook received:", event.type);
    console.log("Stripe event ID:", event.id);

    try {
        switch (event.type) {
            case "payment_intent.succeeded":
                await handlePaymentIntent(event.data.object.id, true);
                break;

            case "payment_intent.payment_failed":
            case "payment_intent.canceled":
                await handlePaymentIntent(event.data.object.id, false);
                break;

            default:
                console.log("Unhandled Stripe event:", event.type);
                break;
        }

        return res.status(200).json({ received: true });

    } catch (error) {
        console.error("Stripe webhook processing error:", error);

        return res.status(500).json({
            received: false,
            message: error.message,
        });
    }
};

const verifyStripeOrder = async (req, res) => {
    try {
        const { orderId } = req.query;
        const userId = req.user._id;

        console.log("Order ID from query:", orderId); // Debugging line to check the orderId

        const order = await Order.findOne({
            _id: orderId,
            userId,
        });

        console.log('Order found:', order); // Debugging line to check if the order is found

        if (!order) {
            return res
                .status(404)
                .json({ success: false, message: "Order not found" });
        }

        if (!order.payment) {
            return res.status(200).json({
                success: false,
                payment: false,
                message: "Payment is pending confirmation. Please check again shortly.",
            });
        }
        // Clear the cart only after confirmed payment.
        await User.findByIdAndUpdate(userId, {
            cartData: {},
        });

        return res.status(200).json({
            success: true,
            payment: true,
            message: "Order is placed",
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const userOrder = async (req, res) => {
    try {
        const id = req.user._id;
        const userOrder = await Order.find({ userId: id });
        return res.status(200).json({ success: true, userOrder });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const ordersList = async (req, res) => {
    try {
        const orders = await Order.find();
        if (!orders) {
            return res
                .status(404)
                .json({ success: false, message: "No order found" });
        }
        return res.status(200).json({ success: true, orders });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const updateStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        await Order.findByIdAndUpdate(id, { status });
        return res.status(200).json({ success: true, message: "Status Updated" });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export {
    placeOrder,
    placeStripeOrder,
    verifyStripeOrder,
    userOrder,
    ordersList,
    updateStatus,
    stripeWebhook,
};
