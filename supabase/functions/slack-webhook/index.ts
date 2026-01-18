import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createHmac } from "node:crypto";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-slack-signature, x-slack-request-timestamp',
};

const SLACK_WEBHOOK_URL = Deno.env.get('SLACK_WEBHOOK_URL');
const SLACK_SIGNING_SECRET = Deno.env.get('SLACK_SIGNING_SECRET');

function logStep(step: string, details?: Record<string, unknown>) {
  console.log(`[SLACK] ${step}`, details ? JSON.stringify(details) : '');
}

// Verify Slack request signature
function verifySlackSignature(
  signature: string | null,
  timestamp: string | null,
  body: string
): boolean {
  if (!signature || !timestamp || !SLACK_SIGNING_SECRET) {
    logStep('Signature verification skipped - missing params');
    return false;
  }

  // Check timestamp is within 5 minutes
  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - parseInt(timestamp)) > 300) {
    logStep('Request timestamp too old');
    return false;
  }

  const sigBaseString = `v0:${timestamp}:${body}`;
  const hmac = createHmac('sha256', SLACK_SIGNING_SECRET);
  hmac.update(sigBaseString);
  const computedSignature = `v0=${hmac.digest('hex')}`;

  return computedSignature === signature;
}

// Send message to Slack via webhook
async function sendToSlack(message: {
  text?: string;
  blocks?: unknown[];
  channel?: string;
  username?: string;
  icon_emoji?: string;
}): Promise<{ success: boolean; error?: string }> {
  if (!SLACK_WEBHOOK_URL) {
    return { success: false, error: 'Slack webhook URL not configured' };
  }

  try {
    const response = await fetch(SLACK_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(message),
    });

    if (!response.ok) {
      const errorText = await response.text();
      logStep('Slack API error', { status: response.status, error: errorText });
      return { success: false, error: `Slack API error: ${errorText}` };
    }

    logStep('Message sent to Slack successfully');
    return { success: true };
  } catch (error) {
    logStep('Failed to send to Slack', { error: String(error) });
    return { success: false, error: String(error) };
  }
}

// Authenticate user and check if admin
async function authenticateAdmin(authHeader: string | null): Promise<{ success: boolean; userId?: string; error?: string }> {
  if (!authHeader?.startsWith('Bearer ')) {
    return { success: false, error: 'Missing authentication' };
  }

  const supabaseClient = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    { global: { headers: { Authorization: authHeader } } }
  );

  const token = authHeader.replace('Bearer ', '');
  const { data: claimsData, error: claimsError } = await supabaseClient.auth.getClaims(token);

  if (claimsError || !claimsData?.claims) {
    return { success: false, error: 'Invalid token' };
  }

  const userId = claimsData.claims.sub;

  // Check if user is admin
  const { data: roleData, error: roleError } = await supabaseClient
    .from('user_roles')
    .select('role')
    .eq('user_id', userId)
    .single();

  if (roleError || roleData?.role !== 'admin') {
    return { success: false, error: 'Admin access required' };
  }

  return { success: true, userId };
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const action = url.searchParams.get('action');

    // SEND: App sending message to Slack (requires authentication)
    if (action === 'send') {
      logStep('Processing send request');
      
      // Require admin authentication for sending messages
      const authResult = await authenticateAdmin(req.headers.get('Authorization'));
      if (!authResult.success) {
        logStep('Authentication failed', { error: authResult.error });
        return new Response(
          JSON.stringify({ error: authResult.error }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      logStep('Admin authenticated', { userId: authResult.userId });
      
      const body = await req.json();
      const { text, blocks, channel, username, icon_emoji } = body;

      if (!text && !blocks) {
        return new Response(
          JSON.stringify({ error: 'Either text or blocks is required' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const result = await sendToSlack({ text, blocks, channel, username, icon_emoji });
      
      return new Response(
        JSON.stringify(result),
        { 
          status: result.success ? 200 : 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // RECEIVE: Slack sending event to our app (verified via Slack signature)
    if (action === 'receive') {
      logStep('Processing incoming Slack event');
      
      const rawBody = await req.text();
      const slackSignature = req.headers.get('x-slack-signature');
      const slackTimestamp = req.headers.get('x-slack-request-timestamp');

      // Verify signature if signing secret is configured
      if (SLACK_SIGNING_SECRET) {
        const isValid = verifySlackSignature(slackSignature, slackTimestamp, rawBody);
        if (!isValid) {
          logStep('Invalid Slack signature');
          return new Response(
            JSON.stringify({ error: 'Invalid signature' }),
            { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
      }

      const payload = JSON.parse(rawBody);

      // Handle URL verification challenge
      if (payload.type === 'url_verification') {
        logStep('Responding to URL verification challenge');
        return new Response(
          JSON.stringify({ challenge: payload.challenge }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Handle event callbacks
      if (payload.type === 'event_callback') {
        const event = payload.event;
        logStep('Received Slack event', { type: event?.type, subtype: event?.subtype });

        // Process the event (you can extend this based on your needs)
        // For now, we'll just acknowledge and log
        
        return new Response(
          JSON.stringify({ success: true, event_type: event?.type }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Handle interactive components (buttons, menus, etc.)
      if (payload.payload) {
        const interactivePayload = JSON.parse(payload.payload);
        logStep('Received interactive payload', { type: interactivePayload.type });
        
        return new Response(
          JSON.stringify({ success: true }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify({ success: true }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // TEST: Check if webhook is configured (requires authentication)
    if (action === 'test') {
      logStep('Testing Slack configuration');
      
      // Require admin authentication for testing
      const authResult = await authenticateAdmin(req.headers.get('Authorization'));
      if (!authResult.success) {
        logStep('Authentication failed for test', { error: authResult.error });
        return new Response(
          JSON.stringify({ error: authResult.error }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      logStep('Admin authenticated for test', { userId: authResult.userId });
      
      const hasWebhook = !!SLACK_WEBHOOK_URL;
      const hasSigningSecret = !!SLACK_SIGNING_SECRET;
      
      if (!hasWebhook) {
        return new Response(
          JSON.stringify({ configured: false, error: 'Webhook URL not configured' }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Send a test message
      const testResult = await sendToSlack({
        text: '✅ ProjectHub connected successfully!',
        username: 'ProjectHub Bot',
        icon_emoji: ':rocket:'
      });

      return new Response(
        JSON.stringify({ 
          configured: true, 
          hasSigningSecret,
          testResult 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Invalid action. Use ?action=send, ?action=receive, or ?action=test' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    logStep('Error processing request', { error: String(error) });
    return new Response(
      JSON.stringify({ error: String(error) }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
