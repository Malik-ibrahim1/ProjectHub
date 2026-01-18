import { useCallback, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface SlackMessage {
  text?: string;
  blocks?: unknown[];
  channel?: string;
  username?: string;
  icon_emoji?: string;
}

interface SlackTestResult {
  configured: boolean;
  hasSigningSecret?: boolean;
  testResult?: {
    success: boolean;
    error?: string;
  };
  error?: string;
}

export function useSlack() {
  const [isSending, setIsSending] = useState(false);
  const [isTesting, setIsTesting] = useState(false);

  const sendMessage = useCallback(async (message: SlackMessage): Promise<boolean> => {
    if (!message.text && !message.blocks) {
      toast.error('Message text or blocks required');
      return false;
    }

    setIsSending(true);
    try {
      const { data: result, error: invokeError } = await supabase.functions.invoke(
        'slack-webhook?action=send',
        { body: message }
      );

      if (invokeError) {
        toast.error(`Failed to send: ${invokeError.message}`);
        return false;
      }

      if (!result?.success) {
        toast.error(result?.error || 'Failed to send message');
        return false;
      }

      toast.success('Message sent to Slack!');
      return true;
    } catch (error) {
      toast.error(`Error: ${String(error)}`);
      return false;
    } finally {
      setIsSending(false);
    }
  }, []);

  const testConnection = useCallback(async (): Promise<SlackTestResult> => {
    setIsTesting(true);
    try {
      const { data, error } = await supabase.functions.invoke(
        'slack-webhook?action=test',
        { body: {} }
      );

      if (error) {
        return { configured: false, error: error.message };
      }

      return data as SlackTestResult;
    } catch (error) {
      return { configured: false, error: String(error) };
    } finally {
      setIsTesting(false);
    }
  }, []);

  const sendNotification = useCallback(async (
    title: string,
    message: string,
    type: 'info' | 'success' | 'warning' | 'error' = 'info'
  ): Promise<boolean> => {
    const emoji = {
      info: ':information_source:',
      success: ':white_check_mark:',
      warning: ':warning:',
      error: ':x:'
    };

    return sendMessage({
      text: `${emoji[type]} *${title}*\n${message}`,
      username: 'Lovable Notifications',
      icon_emoji: ':bell:'
    });
  }, [sendMessage]);

  return {
    sendMessage,
    sendNotification,
    testConnection,
    isSending,
    isTesting
  };
}
