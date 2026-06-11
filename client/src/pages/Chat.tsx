import { useContext, useEffect, useState, useRef, useCallback } from "react";
import { MessageSquare, Send, User as UserIcon, Loader2 } from "lucide-react";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/Input";
import { AuthContext } from "@/context/AuthContext";
import axiosInstance from "@/utils/axiosInstance";
import { getSocket } from "@/services/socketService";

// Type definitions
interface User {
  _id: string;
  name: string;
  email: string;
}

interface Message {
  _id: string;
  chat: string;
  sender: string | User;
  content: string;
  type: string;
  readBy: string[];
  createdAt: string;
  updatedAt: string;
}

interface Chat {
  _id: string;
  participants: (string | User)[];
  isGroup: boolean;
  groupName?: string;
  lastMessage?: string;
  createdAt: string;
  updatedAt: string;
}

interface TypingUser {
  userId: string;
  userName: string;
}

const Chat = () => {
  const auth = useContext(AuthContext);

  // State management
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingMessages, setLoadingMessages] = useState<boolean>(false);
  const [activeChat, setActiveChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [message, setMessage] = useState<string>("");
  const [socket, setSocket] = useState<any>(null);
  const [isSending, setIsSending] = useState<boolean>(false);
  const [typingUsers, setTypingUsers] = useState<Map<string, TypingUser>>(
    new Map(),
  );

  // Refs
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const messageIdsRef = useRef<Set<string>>(new Set());
  const pendingMessageRef = useRef<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  // ---------------- SOCKET INITIALIZATION ----------------
  useEffect(() => {
    if (auth?.user?._id) {
      setSocket(getSocket());
    }

    return () => {
      if (socket) {
        socket.off("newMessage");
        socket.off("user typing");
        socket.off("user stop typing");
      }
    };
  }, [auth?.user?._id]);

  // ---------------- AUTO-SCROLL TO BOTTOM ----------------
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // ---------------- FETCH USERS ----------------
  useEffect(() => {
    const fetchUsers = async () => {
      if (!auth?.user?._id) return;

      try {
        setLoading(true);
        const res = await axiosInstance.get("/users");
        const filteredUsers = res.data.filter(
          (u: User) => u._id !== auth.user?._id,
        );
        setAllUsers(filteredUsers);
      } catch (error) {
        console.error("Error fetching users:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [auth?.user?._id]);

  // ---------------- FETCH MESSAGES ----------------
  useEffect(() => {
    const fetchMessages = async () => {
      if (!activeChat?._id) return;

      try {
        setLoadingMessages(true);
        const res = await axiosInstance.get(
          `/chats/messages/${activeChat._id}`,
        );

        messageIdsRef.current.clear();
        res.data.forEach((msg: Message) => {
          messageIdsRef.current.add(msg._id);
        });

        setMessages(res.data);
      } catch (error) {
        console.error("Error fetching messages:", error);
      } finally {
        setLoadingMessages(false);
      }
    };

    fetchMessages();
  }, [activeChat]);

  // ---------------- JOIN CHAT ROOM ----------------
  useEffect(() => {
    if (!activeChat?._id || !socket) return;

    socket.emit("join chat", activeChat._id);

    return () => {
      if (socket && activeChat?._id) {
        socket.emit("leave chat", activeChat._id);
      }
    };
  }, [activeChat?._id, socket]);

  // ---------------- REAL-TIME MESSAGE LISTENER ----------------
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (newMessage: Message) => {
      if (messageIdsRef.current.has(newMessage._id)) {
        console.log("Duplicate message prevented:", newMessage._id);
        return;
      }

      if (pendingMessageRef.current === newMessage._id) {
        console.log("Preventing own message from socket:", newMessage._id);
        pendingMessageRef.current = null;
        return;
      }

      if (newMessage.chat === activeChat?._id) {
        console.log("Adding new message from socket:", newMessage._id);
        messageIdsRef.current.add(newMessage._id);
        setMessages((prev) => [...prev, newMessage]);

        // Clear typing indicator for this user when they send a message
        setTypingUsers((prev) => {
          const newMap = new Map(prev);
          const senderId =
            typeof newMessage.sender === "object"
              ? newMessage.sender._id
              : newMessage.sender;
          newMap.delete(senderId);
          return newMap;
        });
      }
    };

    socket.on("newMessage", handleNewMessage);

    return () => {
      socket.off("newMessage", handleNewMessage);
    };
  }, [activeChat?._id, socket]);

  // ---------------- TYPING INDICATOR LISTENERS ----------------
  useEffect(() => {
    if (!socket) return;

    const handleUserTyping = ({ userId, userName }: TypingUser) => {
      // Don't show typing indicator for the current user
      if (userId === auth?.user?._id) return;

      // Only show for current chat
      if (
        activeChat?.participants.some(
          (p) => (typeof p === "string" ? p : p._id) === userId,
        )
      ) {
        setTypingUsers((prev) => {
          const newMap = new Map(prev);
          newMap.set(userId, { userId, userName });
          return newMap;
        });
      }
    };

    const handleUserStopTyping = ({ userId }: { userId: string }) => {
      setTypingUsers((prev) => {
        const newMap = new Map(prev);
        newMap.delete(userId);
        return newMap;
      });
    };

    socket.on("user typing", handleUserTyping);
    socket.on("user stop typing", handleUserStopTyping);

    return () => {
      socket.off("user typing", handleUserTyping);
      socket.off("user stop typing", handleUserStopTyping);
    };
  }, [socket, auth?.user?._id, activeChat?.participants]);

  // ---------------- HANDLE INPUT CHANGE WITH TYPING INDICATOR ----------------
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setMessage(newValue);

    if (!socket || !activeChat || !auth?.user) return;

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Emit typing event
    if (newValue.length > 0) {
      socket.emit("typing", {
        chatId: activeChat._id,
        userId: auth.user._id,
        userName: auth.user.name,
      });
    } else {
      // Emit stop typing if message is empty
      socket.emit("stop typing", {
        chatId: activeChat._id,
        userId: auth.user._id,
      });
    }

    // Set timeout to emit stop typing after 2 seconds of no typing
    typingTimeoutRef.current = setTimeout(() => {
      if (socket && activeChat && auth?.user) {
        socket.emit("stop typing", {
          chatId: activeChat._id,
          userId: auth.user._id,
        });
      }
    }, 2000);
  };

  // ---------------- CREATE / GET CHAT ----------------
  const handleUserClick = async (user: User) => {
    if (user._id === auth?.user?._id) {
      console.warn("Cannot chat with yourself");
      return;
    }

    try {
      const res = await axiosInstance.post("/chats", {
        userId: user._id,
      });
      setActiveChat(res.data);
      setMessages([]);
      setTypingUsers(new Map()); // Clear typing indicators when switching chats
      messageIdsRef.current.clear();
      pendingMessageRef.current = null;

      // Clear typing timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    } catch (error) {
      console.error("Chat error:", error);
    }
  };

  // ---------------- SEND MESSAGE ----------------
  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!message.trim() || !activeChat?._id || isSending) return;

    // Stop typing indicator before sending
    if (socket && activeChat && auth?.user) {
      socket.emit("stop typing", {
        chatId: activeChat._id,
        userId: auth.user._id,
      });
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    setIsSending(true);
    const messageToSend = message.trim();
    setMessage("");

    try {
      const res = await axiosInstance.post("/chats/messages", {
        chatId: activeChat._id,
        content: messageToSend,
      });

      const newMessage = res.data;
      messageIdsRef.current.add(newMessage._id);
      pendingMessageRef.current = newMessage._id;
      setMessages((prev) => [...prev, newMessage]);

      setTimeout(() => {
        if (pendingMessageRef.current === newMessage._id) {
          pendingMessageRef.current = null;
        }
      }, 1000);
    } catch (error) {
      console.error("Error sending message:", error);
      setMessage(messageToSend);
    } finally {
      setIsSending(false);
    }
  };

  // ---------------- GET OTHER USER IN CHAT ----------------
  const getOtherUser = useCallback((): User | null => {
    if (!activeChat?.participants || !auth?.user?._id) return null;

    const other = activeChat.participants.find((participant) => {
      const id =
        typeof participant === "string" ? participant : participant._id;
      return id !== auth.user?._id;
    });

    if (!other) return null;

    if (typeof other === "string") {
      return allUsers.find((u) => u._id === other) || null;
    }

    return other;
  }, [activeChat?.participants, auth?.user?._id, allUsers]);

  const otherUser = getOtherUser();

  // ---------------- FORMAT TIME ----------------
  const formatTime = (timestamp: string): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    } else if (diffInHours < 48) {
      return "Yesterday";
    } else {
      return date.toLocaleDateString();
    }
  };

  // ---------------- GET MESSAGE SENDER NAME ----------------
  const getSenderName = (msg: Message): string => {
    if (typeof msg.sender === "object" && msg.sender !== null) {
      return msg.sender.name;
    }
    return "Unknown";
  };

  // ---------------- GET TYPING INDICATOR TEXT ----------------
  const getTypingText = (): string => {
    const typingList = Array.from(typingUsers.values());
    if (typingList.length === 0) return "";

    if (typingList.length === 1) {
      return `${typingList[0].userName} is typing...`;
    } else if (typingList.length === 2) {
      return `${typingList[0].userName} and ${typingList[1].userName} are typing...`;
    } else {
      return `Several people are typing...`;
    }
  };

  // ---------------- RENDER ----------------
  return (
    <div className="grid gap-6 xl:grid-cols-[320px_1fr] h-[calc(100vh-120px)]">
      {/* LEFT PANEL - USERS LIST */}
      <Card className="flex flex-col h-full overflow-hidden">
        <div className="p-4 border-b">
          <div className="flex items-center gap-3">
            <MessageSquare className="h-5 w-5 text-violet-600" />
            <div>
              <p className="text-sm font-semibold">Live Chat</p>
              <p className="text-xs text-slate-500">Real-time conversations</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          <p className="text-xs uppercase text-slate-500 mb-3 px-2">
            All Users ({allUsers.length})
          </p>

          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-violet-600" />
            </div>
          ) : allUsers.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <UserIcon className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No users found</p>
            </div>
          ) : (
            <div className="space-y-1">
              {allUsers.map((user) => {
                const isTyping = typingUsers.has(user._id);

                return (
                  <button
                    key={user._id}
                    onClick={() => handleUserClick(user)}
                    className={`w-full flex items-center gap-3 p-3 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl text-left transition-colors ${
                      activeChat?.participants?.some(
                        (p) => (typeof p === "string" ? p : p._id) === user._id,
                      )
                        ? "bg-violet-50 dark:bg-violet-950/20 border-l-4 border-violet-500"
                        : ""
                    }`}
                  >
                    <div className="relative">
                      <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold shadow-sm">
                        {user.name?.charAt(0).toUpperCase()}
                      </div>
                      {isTyping && (
                        <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {user.email}
                      </p>
                    </div>
                    {isTyping && (
                      <div className="flex gap-0.5">
                        <span
                          className="w-1 h-1 bg-green-500 rounded-full animate-bounce"
                          style={{ animationDelay: "0ms" }}
                        />
                        <span
                          className="w-1 h-1 bg-green-500 rounded-full animate-bounce"
                          style={{ animationDelay: "150ms" }}
                        />
                        <span
                          className="w-1 h-1 bg-green-500 rounded-full animate-bounce"
                          style={{ animationDelay: "300ms" }}
                        />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </Card>

      {/* RIGHT PANEL - CHAT AREA */}
      <Card className="flex flex-col h-full overflow-hidden">
        {/* CHAT HEADER */}
        <div className="p-4 border-b bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-950/20 dark:to-purple-950/20">
          {activeChat && otherUser ? (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold shadow-sm">
                {otherUser.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-lg font-semibold">{otherUser.name}</p>
                <p className="text-sm text-slate-500">{otherUser.email}</p>
              </div>
            </div>
          ) : (
            <div className="text-center py-2">
              <MessageSquare className="h-10 w-10 mx-auto text-slate-400 mb-2" />
              <p className="text-lg font-semibold text-slate-500">
                Select a user to start chatting
              </p>
            </div>
          )}
        </div>

        {/* MESSAGES AREA */}
        <div
          ref={messagesContainerRef}
          className="flex-1 overflow-y-auto p-4 space-y-3 bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-slate-900"
        >
          {!activeChat ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                <MessageSquare className="h-16 w-16 mx-auto text-slate-300 dark:text-slate-700 mb-4" />
                <p className="text-slate-500">No chat selected</p>
                <p className="text-sm text-slate-400">
                  Click on a user to start conversation
                </p>
              </div>
            </div>
          ) : loadingMessages ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-violet-600" />
            </div>
          ) : messages.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                <MessageSquare className="h-16 w-16 mx-auto text-slate-300 dark:text-slate-700 mb-4" />
                <p className="text-slate-500">Start a conversation</p>
                <p className="text-sm text-slate-400">
                  Send your first message to {otherUser?.name}
                </p>
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg, index) => {
                const senderId =
                  typeof msg.sender === "object" ? msg.sender._id : msg.sender;
                const isMe = String(senderId) === String(auth?.user?._id);
                let prevSenderId: string | null = null;
                if (index > 0 && messages[index - 1]) {
                  const prev = messages[index - 1];
                  prevSenderId =
                    typeof prev.sender === "object"
                      ? prev.sender._id
                      : prev.sender;
                }
                const showAvatar =
                  !isMe && (index === 0 || prevSenderId !== senderId);

                return (
                  <div
                    key={msg._id}
                    className={`flex ${isMe ? "justify-end" : "justify-start"} items-end gap-2`}
                  >
                    {!isMe && showAvatar && (
                      <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xs font-semibold flex-shrink-0 shadow-sm">
                        {getSenderName(msg).charAt(0).toUpperCase()}
                      </div>
                    )}
                    {!isMe && !showAvatar && (
                      <div className="w-8 flex-shrink-0" />
                    )}

                    <div
                      className={`flex flex-col ${isMe ? "items-end" : "items-start"} max-w-[70%]`}
                    >
                      {!isMe && showAvatar && (
                        <p className="text-xs text-slate-500 mb-1 ml-2">
                          {getSenderName(msg)}
                        </p>
                      )}
                      <div
                        className={`px-4 py-2.5 rounded-2xl shadow-sm ${
                          isMe
                            ? "bg-gradient-to-r from-violet-600 to-purple-600 text-white"
                            : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                        }`}
                      >
                        <p className="text-sm break-words">{msg.content}</p>
                      </div>
                      <p
                        className={`text-xs text-slate-400 mt-1 ${isMe ? "mr-2" : "ml-2"}`}
                      >
                        {formatTime(msg.createdAt)}
                      </p>
                    </div>

                    {isMe && <div className="w-8 flex-shrink-0" />}
                  </div>
                );
              })}

              {/* Typing Indicator */}
              {getTypingText() && (
                <div className="flex justify-start items-end gap-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xs font-semibold flex-shrink-0 shadow-sm">
                    {getTypingText().charAt(0).toUpperCase()}
                  </div>
                  <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-2.5 shadow-sm">
                    <div className="flex gap-1 items-center">
                      <span className="text-sm text-slate-500">
                        {getTypingText()}
                      </span>
                      <div className="flex gap-0.5 ml-2">
                        <span
                          className="w-1.5 h-1.5 bg-violet-500 rounded-full animate-bounce"
                          style={{ animationDelay: "0ms" }}
                        />
                        <span
                          className="w-1.5 h-1.5 bg-violet-500 rounded-full animate-bounce"
                          style={{ animationDelay: "150ms" }}
                        />
                        <span
                          className="w-1.5 h-1.5 bg-violet-500 rounded-full animate-bounce"
                          style={{ animationDelay: "300ms" }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* INPUT AREA */}
        {activeChat ? (
          <form
            onSubmit={handleSend}
            className="p-4 border-t bg-white dark:bg-slate-900"
          >
            <div className="flex gap-3">
              <Input
                value={message}
                onChange={handleInputChange}
                placeholder={`Message ${otherUser?.name || "user"}...`}
                className="flex-1"
                disabled={isSending}
              />
              <Button
                type="submit"
                disabled={!message.trim() || isSending}
                className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700"
              >
                {isSending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send size={16} />
                )}
              </Button>
            </div>
          </form>
        ) : (
          <div className="p-4 border-t bg-white dark:bg-slate-900">
            <p className="text-xs text-slate-500 text-center">
              Select a user from the list to start chatting
            </p>
          </div>
        )}
      </Card>
    </div>
  );
};

export default Chat;
