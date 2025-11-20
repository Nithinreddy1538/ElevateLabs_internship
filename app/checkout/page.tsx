"use client";

import { useState, useEffect } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";

import { useCart } from "@/components/providers/CartProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Header } from "@/components/layout/Header";
import { ShoppingBag, CreditCard, Lock } from "lucide-react";
import toast from "react-hot-toast";

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);

function PaymentForm({ clientSecret, formData }: any) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);

  const handlePayment = async (e: any) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setLoading(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: "https://https://vercel.com/new/import?framework=nextjs&hasTrialAvailable=1&id=1100363775&name=Elevate-Labs-Internship&owner=Nithinreddy1538&project-name=elevate-labs-internship&provider=github&remainingProjects=1&s=https%3A%2F%2Fgithub.com%2FNithinreddy1538%2FElevate-Labs-Internship&teamSlug=nithinreddy1538s-projects&totalProjects=1&deploymentIds=dpl_3Udf8VGdF4s3V9etKg38nz6HKXEW.vercel.app/success", // << CHANGE THIS
      },
    });

    if (error) {
      toast.error(error.message || "Payment failed");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handlePayment} className="space-y-4">
      <PaymentElement />

      <Button disabled={!stripe || loading} className="w-full" type="submit">
        {loading ? "Processing…" : "Pay Securely"}
      </Button>
    </form>
  );
}

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart();
  const [clientSecret, setClientSecret] = useState("");
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    email: "",
    firstName: "",
    lastName: "",
    address: "",
    city: "",
    postalCode: "",
    country: "",
  });

  const handleInputChange = (e: any) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  useEffect(() => {
    async function createIntent() {
      const response = await fetch("/api/create-payment-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: total * 100, // Convert to cents/paise
          items,
          customerInfo: formData,
        }),
      });

      const data = await response.json();
      setClientSecret(data.clientSecret);
      setLoading(false);
    }

    createIntent();
  }, []);

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <ShoppingBag className="mx-auto h-16 w-16 text-gray-400 mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Your cart is empty
          </h2>
          <p className="text-gray-600">
            Add some items to your cart to proceed with checkout.
          </p>
        </div>
      </div>
    );
  }

  const appearance = {
    theme: "stripe",
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="max-w-4xl mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* ORDER SUMMARY */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5" />
              Order Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 object-cover rounded-lg"
                  />

                  <div className="flex-1">
                    <h3 className="font-medium">{item.name}</h3>
                    <p className="text-sm text-gray-600">
                      Qty: {item.quantity}
                    </p>
                  </div>

                  <p className="font-medium">
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </p>
                </div>
              ))}

              <div className="border-t pt-4">
                <div className="flex justify-between items-center font-bold text-lg">
                  <span>Total</span>
                  <span>₹{total.toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* PAYMENT + ADDRESS FORM */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Checkout
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* SHIPPING FORM */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>First Name</Label>
                  <Input
                    name="firstName"
                    required
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <Label>Last Name</Label>
                  <Input
                    name="lastName"
                    required
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div>
                <Label>Email</Label>
                <Input
                  type="email"
                  name="email"
                  required
                  onChange={handleInputChange}
                />
              </div>

              <div>
                <Label>Address</Label>
                <Input name="address" required onChange={handleInputChange} />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>City</Label>
                  <Input name="city" required onChange={handleInputChange} />
                </div>
                <div>
                  <Label>Postal Code</Label>
                  <Input
                    name="postalCode"
                    required
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <Label>Country</Label>
                  <Input name="country" required onChange={handleInputChange} />
                </div>
              </div>
            </div>

            {/* SECURE PAYMENT BOX */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center gap-2 text-blue-700 mb-2">
                <Lock className="h-4 w-4" />
                <span className="font-medium">Secure Payment</span>
              </div>
              <p className="text-sm text-blue-600">
                Your payment information is encrypted using Stripe.
              </p>
            </div>

            {/* PAYMENT ELEMENT */}
            {clientSecret && (
              <Elements
                options={{ clientSecret, appearance }}
                stripe={stripePromise}
              >
                <PaymentForm clientSecret={clientSecret} formData={formData} />
              </Elements>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
