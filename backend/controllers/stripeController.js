
import Stripe from "stripe";
import User from "../models/User.js";
import Order from "../models/Order.js";
import mongoose from "mongoose";

let stripe;

const getStripe = () => {
    if (!process.env.STRIPE_SECRET_KEY) {
        throw new Error("STRIPE_SECRET_KEY is not configured in environment variables");
    }

    if (!stripe) {
        stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
            apiVersion: "2022-11-15",
        });
    }

    return stripe;
};

export const createCheckoutSession = async (req, res) => {
    try {
        const stripeClient = getStripe();

        const { lineItems } = req.body;
        const userId = req.user.id;

        if (!lineItems || !Array.isArray(lineItems) || lineItems.length === 0) {
            return res.status(400).json({
                message: "Cart is empty",
            });
        }

        // Validate checkout items
        for (const item of lineItems) {
            if (
                !item.productId ||
                !mongoose.Types.ObjectId.isValid(item.productId) ||
                !item.name ||
                !Number.isInteger(item.amount) ||
                item.amount <= 0 ||
                !Number.isInteger(item.quantity) ||
                item.quantity <= 0
            ) {
                return res.status(400).json({
                    message: "Invalid cart item",
                });
            }
        }

        // Convert cart items into Stripe line items
        const stripeLineItems = lineItems.map(item => ({
            price_data: {
                currency: item.currency || "usd",
                product_data: {
                    name: item.name,
                    description: item.description || "",
                },
                unit_amount: item.amount,
            },
            quantity: item.quantity,
        }));

        // Calculate total
        const totalAmount = lineItems.reduce(
            (total, item) => total + item.amount * item.quantity,
            0
        );

        // Create Stripe Checkout Session
        const session = await stripeClient.checkout.sessions.create({
            payment_method_types: ["card"],
            line_items: stripeLineItems,
            mode: "payment",
            success_url: "https://thetimeless.vercel.app/checkout/success?session_id={CHECKOUT_SESSION_ID}",
            cancel_url: "https://thetimeless.vercel.app/checkout",
            metadata: {
                userId: userId.toString(),
            },
        });

        // Create pending order
        const orderItems = lineItems.map(item => ({
            product: new mongoose.Types.ObjectId(item.productId),
            quantity: item.quantity,
            price: item.amount / 100,
        }));

        const order = new Order({
            user: new mongoose.Types.ObjectId(userId),
            items: orderItems,
            totalAmount: totalAmount / 100,
            status: "pending",
            paymentIntentId: session.payment_intent,
        });

        await order.save();

        // Do not clear the cart here.
        // Clear it only after Stripe confirms successful payment.

        return res.status(200).json({
            url: session.url,
        });

    } catch (err) {
        console.error("Stripe Checkout Error:", err);

        return res.status(500).json({
            message: "Checkout failed",
            error: err.message,
        });
    }
};
