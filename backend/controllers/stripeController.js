
import Stripe from "stripe";
import User from "../models/User.js";
import Order from "../models/Order.js";
import mongoose from "mongoose";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: "2022-11-15",
});

export const createCheckoutSession = async (req, res) => {
    try {
        const { lineItems } = req.body;
        const userId = req.user.id;

        if (!lineItems || !lineItems.length) {
            return res.status(400).json({ message: "Cart is empty" });
        }

        if (!process.env.STRIPE_SECRET_KEY) {
            throw new Error("STRIPE_SECRET_KEY is not configured");
        }

        // Validate and map items to Stripe format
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

        // Calculate total amount in cents
        const totalAmount = lineItems.reduce(
            (acc, item) => acc + item.amount * item.quantity,
            0
        );

        // Create Stripe checkout session
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ["card"],
            line_items: stripeLineItems,
            mode: "payment",
            success_url: "https://thetimeless.vercel.app/checkout/success",
            cancel_url: "https://thetimeless.vercel.app/checkout",
            metadata: {
                userId: userId.toString(),
            },
        });

        // Prepare order items
        const orderItems = lineItems.map(item => ({
            product: new mongoose.Types.ObjectId(item.productId),
            quantity: item.quantity,
            price: item.amount / 100,
        }));

        // Create pending order
        const order = new Order({
            user: new mongoose.Types.ObjectId(userId),
            items: orderItems,
            totalAmount: totalAmount / 100,
            status: "pending",
            paymentIntentId: session.payment_intent,
        });

        await order.save();

        // Clear cart
        await User.findByIdAndUpdate(userId, { cart: [] });

        return res.status(200).json({ url: session.url });

    } catch (err) {
        console.error("Stripe Checkout Error:", err);

        return res.status(500).json({
            message: "Checkout failed",
            error: err.message,
        });
    }
};
