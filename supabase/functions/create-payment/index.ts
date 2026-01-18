import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CREATE-PAYMENT] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");
    logStep("Stripe key verified");

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    );

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await supabaseClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      throw new Error("User not authenticated");
    }
    
    const userId = claimsData.claims.sub;
    const userEmail = claimsData.claims.email;
    if (!userEmail) throw new Error("User email not available");
    logStep("User authenticated", { userId, email: userEmail });

    const { invoiceId } = await req.json();
    if (!invoiceId) throw new Error("Invoice ID is required");
    logStep("Invoice ID received", { invoiceId });

    // Create a service role client to fetch invoice (bypasses RLS for server-side validation)
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // Fetch invoice from database to get the actual amount
    const { data: invoice, error: invoiceError } = await supabaseAdmin
      .from("invoices")
      .select("amount, status, client_id, invoice_number, currency")
      .eq("invoice_number", invoiceId)
      .single();

    if (invoiceError || !invoice) {
      logStep("Invoice fetch error", { error: invoiceError?.message });
      throw new Error("Invoice not found");
    }

    logStep("Invoice fetched from database", { 
      invoiceNumber: invoice.invoice_number, 
      amount: invoice.amount,
      status: invoice.status 
    });

    // Verify the invoice belongs to the authenticated user
    if (invoice.client_id !== userId) {
      logStep("Authorization failed - user does not own invoice", { 
        clientId: invoice.client_id, 
        userId 
      });
      throw new Error("Unauthorized - invoice does not belong to this user");
    }

    // Check if invoice is already paid
    if (invoice.status === "paid") {
      throw new Error("Invoice is already paid");
    }

    // Use the validated amount from the database
    const amount = Number(invoice.amount);
    const currency = invoice.currency || "pkr";
    logStep("Using validated amount from database", { amount, currency });

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    // Check if customer exists
    const customers = await stripe.customers.list({ email: userEmail, limit: 1 });
    let customerId;
    if (customers.data.length > 0) {
      customerId = customers.data[0].id;
      logStep("Found existing customer", { customerId });
    }

    // Create checkout session with validated price from database
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      customer_email: customerId ? undefined : userEmail,
      line_items: [
        {
          price_data: {
            currency: currency.toLowerCase(),
            product_data: {
              name: `Invoice Payment - ${invoiceId}`,
              description: "Payment for services rendered",
            },
            unit_amount: Math.round(amount * 100), // Convert to minor units
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${req.headers.get("origin")}/dashboard/invoices?payment=success&invoice=${invoiceId}`,
      cancel_url: `${req.headers.get("origin")}/dashboard/invoices?payment=cancelled`,
      metadata: {
        invoiceId,
        userId,
        expectedAmount: String(amount), // For webhook verification
      },
    });

    logStep("Checkout session created", { sessionId: session.id });

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
