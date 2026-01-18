import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface InvoiceEmailRequest {
  invoiceId: string;
  type: "new_invoice" | "payment_reminder" | "payment_received";
}

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[SEND-INVOICE-EMAIL] ${step}${detailsStr}`);
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    // Authentication check - require valid JWT
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(
        JSON.stringify({ error: "Unauthorized - missing authentication" }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } }
    );

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await supabaseClient.auth.getClaims(token);
    
    if (claimsError || !claimsData?.claims) {
      logStep("Authentication failed", { error: claimsError?.message });
      return new Response(
        JSON.stringify({ error: "Unauthorized - invalid token" }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const userId = claimsData.claims.sub;
    logStep("User authenticated", { userId });

    // Check if user is admin
    const { data: roleData, error: roleError } = await supabaseClient
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .single();

    if (roleError || roleData?.role !== "admin") {
      logStep("Authorization failed - not admin", { role: roleData?.role });
      return new Response(
        JSON.stringify({ error: "Forbidden - admin access required" }),
        { status: 403, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    logStep("Admin authorization confirmed");

    // Use service role client for database operations
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    const { invoiceId, type }: InvoiceEmailRequest = await req.json();
    logStep("Request received", { invoiceId, type });

    // Fetch invoice details
    const { data: invoice, error: invoiceError } = await supabaseAdmin
      .from("invoices")
      .select("*")
      .eq("id", invoiceId)
      .single();

    if (invoiceError || !invoice) {
      throw new Error(`Invoice not found: ${invoiceError?.message}`);
    }
    logStep("Invoice fetched", { invoiceNumber: invoice.invoice_number });

    // Fetch client profile
    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select("email, full_name")
      .eq("user_id", invoice.client_id)
      .single();

    if (profileError || !profile?.email) {
      throw new Error(`Client profile not found: ${profileError?.message}`);
    }
    logStep("Client profile fetched", { email: profile.email });

    let subject = "";
    let htmlContent = "";
    const formattedAmount = `PKR ${Number(invoice.amount).toLocaleString()}`;
    const dueDate = invoice.due_date ? new Date(invoice.due_date).toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    }) : "Not specified";

    switch (type) {
      case "new_invoice":
        subject = `New Invoice ${invoice.invoice_number} - ${formattedAmount}`;
        htmlContent = `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 24px;">New Invoice</h1>
            </div>
            <div style="background: #f8fafc; padding: 30px; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0;">
              <p style="font-size: 16px; color: #334155;">Hi ${profile.full_name || 'there'},</p>
              <p style="font-size: 16px; color: #334155;">A new invoice has been created for you.</p>
              
              <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #e2e8f0;">
                <table style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 10px 0; color: #64748b;">Invoice Number</td>
                    <td style="padding: 10px 0; text-align: right; font-weight: 600; color: #0f172a;">${invoice.invoice_number}</td>
                  </tr>
                  <tr>
                    <td style="padding: 10px 0; color: #64748b;">Amount</td>
                    <td style="padding: 10px 0; text-align: right; font-weight: 600; color: #0f172a;">${formattedAmount}</td>
                  </tr>
                  <tr>
                    <td style="padding: 10px 0; color: #64748b;">Due Date</td>
                    <td style="padding: 10px 0; text-align: right; font-weight: 600; color: #0f172a;">${dueDate}</td>
                  </tr>
                  ${invoice.description ? `
                  <tr>
                    <td style="padding: 10px 0; color: #64748b;">Description</td>
                    <td style="padding: 10px 0; text-align: right; color: #0f172a;">${invoice.description}</td>
                  </tr>
                  ` : ''}
                </table>
              </div>
              
              <p style="font-size: 14px; color: #64748b;">Please log in to your client portal to view and pay this invoice.</p>
              
              <p style="font-size: 14px; color: #64748b; margin-top: 30px;">
                Best regards,<br>
                <strong>Your Team</strong>
              </p>
            </div>
          </div>
        `;
        break;

      case "payment_reminder":
        subject = `Payment Reminder: Invoice ${invoice.invoice_number} - ${formattedAmount}`;
        htmlContent = `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 24px;">Payment Reminder</h1>
            </div>
            <div style="background: #f8fafc; padding: 30px; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0;">
              <p style="font-size: 16px; color: #334155;">Hi ${profile.full_name || 'there'},</p>
              <p style="font-size: 16px; color: #334155;">This is a friendly reminder that your invoice is pending payment.</p>
              
              <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #e2e8f0;">
                <table style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 10px 0; color: #64748b;">Invoice Number</td>
                    <td style="padding: 10px 0; text-align: right; font-weight: 600; color: #0f172a;">${invoice.invoice_number}</td>
                  </tr>
                  <tr>
                    <td style="padding: 10px 0; color: #64748b;">Amount Due</td>
                    <td style="padding: 10px 0; text-align: right; font-weight: 600; color: #0f172a;">${formattedAmount}</td>
                  </tr>
                  <tr>
                    <td style="padding: 10px 0; color: #64748b;">Due Date</td>
                    <td style="padding: 10px 0; text-align: right; font-weight: 600; color: ${invoice.due_date && new Date(invoice.due_date) < new Date() ? '#dc2626' : '#0f172a'};">${dueDate}</td>
                  </tr>
                </table>
              </div>
              
              <p style="font-size: 14px; color: #64748b;">Please log in to your client portal to complete the payment.</p>
              
              <p style="font-size: 14px; color: #64748b; margin-top: 30px;">
                Best regards,<br>
                <strong>Your Team</strong>
              </p>
            </div>
          </div>
        `;
        break;

      case "payment_received":
        subject = `Payment Received: Invoice ${invoice.invoice_number}`;
        htmlContent = `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 24px;">Payment Received</h1>
            </div>
            <div style="background: #f8fafc; padding: 30px; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0;">
              <p style="font-size: 16px; color: #334155;">Hi ${profile.full_name || 'there'},</p>
              <p style="font-size: 16px; color: #334155;">Thank you! We have received your payment.</p>
              
              <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #e2e8f0;">
                <table style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 10px 0; color: #64748b;">Invoice Number</td>
                    <td style="padding: 10px 0; text-align: right; font-weight: 600; color: #0f172a;">${invoice.invoice_number}</td>
                  </tr>
                  <tr>
                    <td style="padding: 10px 0; color: #64748b;">Amount Paid</td>
                    <td style="padding: 10px 0; text-align: right; font-weight: 600; color: #10b981;">${formattedAmount}</td>
                  </tr>
                  <tr>
                    <td style="padding: 10px 0; color: #64748b;">Status</td>
                    <td style="padding: 10px 0; text-align: right; font-weight: 600; color: #10b981;">✓ Paid</td>
                  </tr>
                </table>
              </div>
              
              <p style="font-size: 14px; color: #64748b;">A receipt has been saved to your client portal.</p>
              
              <p style="font-size: 14px; color: #64748b; margin-top: 30px;">
                Best regards,<br>
                <strong>Your Team</strong>
              </p>
            </div>
          </div>
        `;
        break;

      default:
        throw new Error(`Unknown email type: ${type}`);
    }

    const emailResponse = await resend.emails.send({
      from: "Invoices <onboarding@resend.dev>",
      to: [profile.email],
      subject: subject,
      html: htmlContent,
    });

    logStep("Email sent successfully", emailResponse);

    return new Response(JSON.stringify({ success: true, emailResponse }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    logStep("ERROR", { message: error.message });
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
});
