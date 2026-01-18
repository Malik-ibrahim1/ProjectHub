import MobileSidebar from "@/components/dashboard/MobileSidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import SendMessageDialog from "@/components/dashboard/SendMessageDialog";
import { Button } from "@/components/ui/button";
import { Search, Send, Paperclip, MoreVertical, Check, CheckCheck, Loader2 } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
interface Profile {
  id: string;
  user_id: string;
  full_name: string | null;
  email: string | null;
  avatar_url: string | null;
  company: string | null;
}

interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  created_at: string;
  is_read: boolean;
}

interface Conversation {
  user: Profile;
  lastMessage: Message | null;
  unreadCount: number;
}

const Messages = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedConvo, setSelectedConvo] = useState<Profile | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (user) {
      fetchConversations();
      
      // Subscribe to new messages
      const channel = supabase
        .channel('messages-channel')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'messages',
          },
          (payload) => {
            const newMsg = payload.new as Message;
            if (newMsg.sender_id === user.id || newMsg.receiver_id === user.id) {
              fetchConversations();
              if (selectedConvo && (newMsg.sender_id === selectedConvo.user_id || newMsg.receiver_id === selectedConvo.user_id)) {
                setMessages(prev => [...prev, newMsg]);
              }
            }
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [user]);

  useEffect(() => {
    if (selectedConvo && user) {
      fetchMessages(selectedConvo.user_id);
      markMessagesAsRead(selectedConvo.user_id);
    }
  }, [selectedConvo, user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchConversations = async () => {
    if (!user) return;

    try {
      // Get all users except current user
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .neq('user_id', user.id);

      if (profilesError) throw profilesError;

      const conversationsData: Conversation[] = [];

      for (const profile of profiles || []) {
        // Get last message with this user
        const { data: lastMsgData } = await supabase
          .from('messages')
          .select('*')
          .or(`and(sender_id.eq.${user.id},receiver_id.eq.${profile.user_id}),and(sender_id.eq.${profile.user_id},receiver_id.eq.${user.id})`)
          .order('created_at', { ascending: false })
          .limit(1);

        // Get unread count
        const { count } = await supabase
          .from('messages')
          .select('*', { count: 'exact', head: true })
          .eq('sender_id', profile.user_id)
          .eq('receiver_id', user.id)
          .eq('is_read', false);

        if (lastMsgData && lastMsgData.length > 0) {
          conversationsData.push({
            user: profile as Profile,
            lastMessage: lastMsgData[0] as Message,
            unreadCount: count || 0,
          });
        }
      }

      // Sort by last message time
      conversationsData.sort((a, b) => {
        if (!a.lastMessage) return 1;
        if (!b.lastMessage) return -1;
        return new Date(b.lastMessage.created_at).getTime() - new Date(a.lastMessage.created_at).getTime();
      });

      setConversations(conversationsData);
      
      // Select first conversation if none selected
      if (conversationsData.length > 0 && !selectedConvo) {
        setSelectedConvo(conversationsData[0].user);
      }
    } catch (error: any) {
      console.error('Error fetching conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (otherUserId: string) => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .or(`and(sender_id.eq.${user.id},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${user.id})`)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setMessages(data as Message[]);
    } catch (error: any) {
      console.error('Error fetching messages:', error);
    }
  };

  const markMessagesAsRead = async (senderId: string) => {
    if (!user) return;

    try {
      await supabase
        .from('messages')
        .update({ is_read: true })
        .eq('sender_id', senderId)
        .eq('receiver_id', user.id)
        .eq('is_read', false);

      fetchConversations();
    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConvo || !user) return;

    setSending(true);
    try {
      const { error } = await supabase
        .from('messages')
        .insert({
          sender_id: user.id,
          receiver_id: selectedConvo.user_id,
          content: newMessage.trim(),
        });

      if (error) throw error;
      setNewMessage("");
      fetchMessages(selectedConvo.user_id);
      fetchConversations();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Failed to send message",
        description: error.message,
      });
    } finally {
      setSending(false);
    }
  };

  const getInitials = (name: string | null) => {
    if (!name) return "?";
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const formatMessageTime = (dateString: string) => {
    return format(new Date(dateString), 'h:mm a');
  };

  const formatConvoTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return format(date, 'h:mm a');
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return format(date, 'EEEE');
    return format(date, 'MMM d');
  };

  const filteredConversations = conversations.filter(convo =>
    convo.user.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    convo.user.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <MobileSidebar />
      
      <main className="lg:ml-64 pt-16 lg:pt-0 h-screen flex flex-col">
        <DashboardHeader 
          title="Messages" 
          subtitle="Communicate with your project team"
        >
          <SendMessageDialog onMessageSent={fetchConversations} />
        </DashboardHeader>
        
        <div className="flex-1 flex overflow-hidden">
          {/* Conversations list */}
          <div className="w-80 border-r border-border flex flex-col max-lg:hidden">
            {/* Search */}
            <div className="p-4 border-b border-border">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input 
                  type="text"
                  placeholder="Search conversations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-10 pl-10 pr-4 rounded-lg bg-secondary border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>
            
            {/* Conversations */}
            <div className="flex-1 overflow-y-auto">
              {filteredConversations.length === 0 ? (
                <div className="p-4 text-center text-muted-foreground">
                  No conversations yet
                </div>
              ) : (
                filteredConversations.map((convo) => (
                  <button
                    key={convo.user.id}
                    onClick={() => setSelectedConvo(convo.user)}
                    className={cn(
                      "w-full p-4 flex items-start gap-3 hover:bg-secondary/50 transition-colors text-left",
                      selectedConvo?.id === convo.user.id && "bg-secondary"
                    )}
                  >
                    <div className="relative">
                      <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                        <span className="text-sm font-medium text-primary">
                          {getInitials(convo.user.full_name)}
                        </span>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-medium truncate">{convo.user.full_name || convo.user.email}</p>
                        {convo.lastMessage && (
                          <span className="text-xs text-muted-foreground">
                            {formatConvoTime(convo.lastMessage.created_at)}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground truncate">
                        {convo.lastMessage?.content || "No messages yet"}
                      </p>
                    </div>
                    {convo.unreadCount > 0 && (
                      <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                        {convo.unreadCount}
                      </span>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
          
          {/* Chat area */}
          <div className="flex-1 flex flex-col">
            {selectedConvo ? (
              <>
                {/* Chat header */}
                <div className="h-16 px-6 border-b border-border flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                      <span className="text-sm font-medium text-primary">
                        {getInitials(selectedConvo.full_name)}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium">{selectedConvo.full_name || selectedConvo.email}</p>
                      <p className="text-sm text-muted-foreground">{selectedConvo.company || 'Team Member'}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon">
                    <MoreVertical className="w-5 h-5" />
                  </Button>
                </div>
                
                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {messages.length === 0 ? (
                    <div className="text-center text-muted-foreground py-8">
                      No messages yet. Start the conversation!
                    </div>
                  ) : (
                    messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={cn(
                          "flex",
                          msg.sender_id === user?.id ? "justify-end" : "justify-start"
                        )}
                      >
                        <div className={cn(
                          "max-w-md px-4 py-3 rounded-2xl",
                          msg.sender_id === user?.id
                            ? "bg-primary text-primary-foreground rounded-br-sm" 
                            : "bg-secondary rounded-bl-sm"
                        )}>
                          <p className="whitespace-pre-wrap">{msg.content}</p>
                          <div className={cn(
                            "flex items-center justify-end gap-1 mt-1",
                            msg.sender_id === user?.id ? "text-primary-foreground/70" : "text-muted-foreground"
                          )}>
                            <span className="text-xs">{formatMessageTime(msg.created_at)}</span>
                            {msg.sender_id === user?.id && (
                              msg.is_read ? <CheckCheck className="w-4 h-4" /> : <Check className="w-4 h-4" />
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                  <div ref={messagesEndRef} />
                </div>
                
                {/* Message input */}
                <div className="p-4 border-t border-border">
                  <div className="flex items-end gap-3">
                    <Button variant="ghost" size="icon" className="flex-shrink-0">
                      <Paperclip className="w-5 h-5" />
                    </Button>
                    <div className="flex-1">
                      <textarea
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type a message..."
                        rows={1}
                        className="w-full px-4 py-3 rounded-xl bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            sendMessage();
                          }
                        }}
                      />
                    </div>
                    <Button 
                      variant="hero" 
                      size="icon" 
                      className="flex-shrink-0"
                      onClick={sendMessage}
                      disabled={sending || !newMessage.trim()}
                    >
                      {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                Select a conversation to start messaging
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Messages;
