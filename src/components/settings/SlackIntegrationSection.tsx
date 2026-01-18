import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { useSlack } from '@/hooks/useSlack';
import { MessageSquare, Send, CheckCircle2, XCircle, Loader2, ExternalLink } from 'lucide-react';

export function SlackIntegrationSection() {
  const { sendMessage, testConnection, isSending, isTesting } = useSlack();
  const [testStatus, setTestStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [testMessage, setTestMessage] = useState('');
  const [customMessage, setCustomMessage] = useState('');

  const handleTestConnection = async () => {
    setTestStatus('idle');
    const result = await testConnection();
    
    if (result.configured && result.testResult?.success) {
      setTestStatus('success');
      setTestMessage('Connected! Test message sent to your Slack channel.');
    } else {
      setTestStatus('error');
      setTestMessage(result.error || result.testResult?.error || 'Connection failed');
    }
  };

  const handleSendCustomMessage = async () => {
    if (!customMessage.trim()) return;
    
    const success = await sendMessage({
      text: customMessage,
      username: 'Lovable App',
      icon_emoji: ':rocket:'
    });

    if (success) {
      setCustomMessage('');
    }
  };

  const webhookUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/slack-webhook?action=receive`;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-primary" />
          <CardTitle>Slack Integration</CardTitle>
        </div>
        <CardDescription>
          Connect your app to Slack for sending and receiving messages
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Connection Test */}
        <div className="space-y-3">
          <Label>Connection Status</Label>
          <div className="flex items-center gap-3">
            <Button 
              onClick={handleTestConnection} 
              disabled={isTesting}
              variant="outline"
            >
              {isTesting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Testing...
                </>
              ) : (
                'Test Connection'
              )}
            </Button>
            {testStatus === 'success' && (
              <Badge variant="default" className="gap-1">
                <CheckCircle2 className="h-3 w-3" />
                Connected
              </Badge>
            )}
            {testStatus === 'error' && (
              <Badge variant="destructive" className="gap-1">
                <XCircle className="h-3 w-3" />
                Failed
              </Badge>
            )}
          </div>
          {testMessage && (
            <p className={`text-sm ${testStatus === 'success' ? 'text-green-600' : 'text-destructive'}`}>
              {testMessage}
            </p>
          )}
        </div>

        {/* Webhook URL for receiving */}
        <div className="space-y-2">
          <Label>Incoming Webhook URL (for Slack Events)</Label>
          <div className="flex gap-2">
            <Input 
              value={webhookUrl} 
              readOnly 
              className="font-mono text-xs"
            />
            <Button
              variant="outline"
              size="icon"
              onClick={() => {
                navigator.clipboard.writeText(webhookUrl);
              }}
            >
              <ExternalLink className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Use this URL in your Slack App's Event Subscriptions to receive events from Slack
          </p>
        </div>

        {/* Send Test Message */}
        <div className="space-y-2">
          <Label>Send Custom Message</Label>
          <Textarea
            placeholder="Type a message to send to Slack..."
            value={customMessage}
            onChange={(e) => setCustomMessage(e.target.value)}
            rows={3}
          />
          <Button 
            onClick={handleSendCustomMessage}
            disabled={isSending || !customMessage.trim()}
            className="gap-2"
          >
            {isSending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            Send to Slack
          </Button>
        </div>

        {/* Setup Instructions */}
        <div className="rounded-lg bg-muted/50 p-4 space-y-2">
          <h4 className="font-medium text-sm">Setup Instructions</h4>
          <ol className="text-xs text-muted-foreground space-y-1 list-decimal list-inside">
            <li>Create a Slack App at <a href="https://api.slack.com/apps" target="_blank" rel="noopener" className="text-primary underline">api.slack.com/apps</a></li>
            <li>Enable Incoming Webhooks and create a webhook for your channel</li>
            <li>Copy the Webhook URL to your secrets (SLACK_WEBHOOK_URL)</li>
            <li>For receiving events: Enable Event Subscriptions with the URL above</li>
            <li>Copy the Signing Secret to your secrets (SLACK_SIGNING_SECRET)</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  );
}
