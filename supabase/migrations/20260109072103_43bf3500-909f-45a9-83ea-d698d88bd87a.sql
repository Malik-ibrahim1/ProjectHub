-- Create a function to send Slack notifications via HTTP
CREATE OR REPLACE FUNCTION public.notify_slack_on_project_status_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  webhook_url TEXT;
  payload JSONB;
BEGIN
  -- Only trigger on status changes (not on insert)
  IF TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status THEN
    -- Get webhook URL from vault (we'll use pg_net for async HTTP)
    payload := jsonb_build_object(
      'text', format(':arrows_counterclockwise: *Project Status Changed*
*%s* status changed from `%s` → `%s`', NEW.name, OLD.status, NEW.status),
      'username', 'Lovable Notifications',
      'icon_emoji', ':bell:'
    );
    
    -- Use pg_net extension for async HTTP calls
    PERFORM net.http_post(
      url := current_setting('app.slack_webhook_url', true),
      body := payload,
      headers := '{"Content-Type": "application/json"}'::jsonb
    );
  END IF;
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Don't fail the transaction if notification fails
    RAISE WARNING 'Slack notification failed: %', SQLERRM;
    RETURN NEW;
END;
$$;