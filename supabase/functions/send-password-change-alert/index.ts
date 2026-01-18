import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface PasswordChangeAlertRequest {
  email: string;
  userName?: string;
}

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[SEND-PASSWORD-CHANGE-ALERT] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const { email, userName }: PasswordChangeAlertRequest = await req.json();
    logStep("Request received", { email });

    if (!email) {
      throw new Error("Email is required");
    }

    const changeTime = new Date().toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short'
    });

    const htmlContent = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 24px;">🔐 Security Alert</h1>
        </div>
        <div style="background: #f8fafc; padding: 30px; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0;">
          <p style="font-size: 16px; color: #334155;">Hi ${userName || 'there'},</p>
          <p style="font-size: 16px; color: #334155;">Your password was successfully changed.</p>
          
          <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #e2e8f0;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 10px 0; color: #64748b;">Event</td>
                <td style="padding: 10px 0; text-align: right; font-weight: 600; color: #0f172a;">Password Changed</td>
              </tr>
              <tr>
                <td style="padding: 10px 0; color: #64748b;">Time</td>
                <td style="padding: 10px 0; text-align: right; font-weight: 600; color: #0f172a;">${changeTime}</td>
              </tr>
              <tr>
                <td style="padding: 10px 0; color: #64748b;">Account</td>
                <td style="padding: 10px 0; text-align: right; font-weight: 600; color: #0f172a;">${email}</td>
              </tr>
            </table>
          </div>
          
          <div style="background: #fef2f2; padding: 16px; border-radius: 8px; border: 1px solid #fecaca; margin: 20px 0;">
            <p style="font-size: 14px; color: #991b1b; margin: 0;">
              <strong>Didn't make this change?</strong><br>
              If you didn't change your password, please contact support immediately and secure your account.
            </p>
          </div>
          
          <p style="font-size: 14px; color: #64748b; margin-top: 30px;">
            Best regards,<br>
            <strong>Security Team</strong>
          </p>
        </div>
      </div>
    `;

    const emailResponse = await resend.emails.send({
      from: "Security <onboarding@resend.dev>",
      to: [email],
      subject: "🔐 Your password was changed",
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
