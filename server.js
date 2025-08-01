const express = require("express");
const app = express();
const cors = require("cors");
const stripe = require("stripe")(process.env.secret_key);
const port = process.env.PORT || 8080;

app.use(express.static("."));
app.use(cors());
app.use(express.json());

app.post("/customers", async (req, res) => {
  const { customerId, fullName, email } = req.body
  const customer = await stripe.customers.create({
    description: customerId,
    name: fullName,
    email: email,
  });

  res.status(200).json({
    customer: customer.id,
  });
});

app.post("/checkout", async (req, res) => {
  const { customerId, totalAmount } = req.body
  let customer = await stripe.customers.retrieve(customerId);
  
  const ephemeralKey = await stripe.ephemeralKeys.create(
    {customer: customer.id},
    {apiVersion: '2022-11-15'}
  );
  
  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round((totalAmount + Number.EPSILON) * 100),
    currency: "usd",
    customer: customer.id,
    payment_method_types: ['card'],
  });
  
  res.status(200).json({
    publishableKey: process.env.publishable_key,
    paymentIntent: paymentIntent.client_secret,
    customer: customer.id,
    ephemeralKey: ephemeralKey.secret
  });
});

app.listen(port, () => console.log(`Listening on port ${port}`));