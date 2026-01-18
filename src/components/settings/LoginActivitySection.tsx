import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Monitor, Smartphone, Tablet, Globe, Clock, Loader2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface LoginRecord {
  id: string;
  logged_in_at: string;
  ip_address: string | null;
  user_agent: string | null;
  device_type: string | null;
  browser: string | null;
  os: string | null;
  location: string | null;
}

const LoginActivitySection = () => {
  const { user } = useAuth();
  const [loginHistory, setLoginHistory] = useState<LoginRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLoginHistory = async () => {
      if (!user) return;

      const { data, error } = await supabase
        .from('login_history')
        .select('*')
        .eq('user_id', user.id)
        .order('logged_in_at', { ascending: false })
        .limit(10);

      if (!error && data) {
        setLoginHistory(data);
      }
      setLoading(false);
    };

    fetchLoginHistory();
  }, [user]);

  const getDeviceIcon = (deviceType: string | null) => {
    switch (deviceType?.toLowerCase()) {
      case 'mobile':
        return <Smartphone className="w-5 h-5" />;
      case 'tablet':
        return <Tablet className="w-5 h-5" />;
      default:
        return <Monitor className="w-5 h-5" />;
    }
  };

  const formatTime = (timestamp: string) => {
    return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
  };

  const formatFullDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="glass-card p-6">
      <div className="flex items-center gap-2 mb-4">
        <Clock className="w-5 h-5 text-primary" />
        <h3 className="font-medium">Recent Login Activity</h3>
      </div>
      <p className="text-sm text-muted-foreground mb-6">
        Monitor your recent sign-in activity for security
      </p>

      {loginHistory.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <Globe className="w-10 h-10 mx-auto mb-3 opacity-50" />
          <p>No login activity recorded yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {loginHistory.map((record, index) => (
            <div
              key={record.id}
              className="flex items-start gap-4 p-4 rounded-lg bg-secondary/50 border border-border"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                {getDeviceIcon(record.device_type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium">
                    {record.browser || 'Unknown Browser'}
                  </span>
                  {record.os && (
                    <span className="text-sm text-muted-foreground">
                      on {record.os}
                    </span>
                  )}
                  {index === 0 && (
                    <span className="px-2 py-0.5 text-xs font-medium bg-status-success/10 text-status-success rounded-full">
                      Current session
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                  <span title={formatFullDate(record.logged_in_at)}>
                    {formatTime(record.logged_in_at)}
                  </span>
                  {record.ip_address && (
                    <>
                      <span>•</span>
                      <span>IP: {record.ip_address}</span>
                    </>
                  )}
                  {record.location && (
                    <>
                      <span>•</span>
                      <span>{record.location}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LoginActivitySection;
