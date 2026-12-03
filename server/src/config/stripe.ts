import Stripe from "stripe";

const stripeKey = process.env.STRIPE_SECRET_KEY || "sk_test_mock_key_offline";
const stripe = new Stripe(stripeKey);

export default stripe;