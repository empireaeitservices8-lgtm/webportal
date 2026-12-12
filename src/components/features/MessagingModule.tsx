"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import Link from "next/link";
import {
  Search,
  Send,
  Paperclip,
  Ban,
  Flag,
  CheckCheck,
  MessageSquare,
  FileText,
  X,
  Wifi,
  WifiOff,
} from "lucide-react";
import { messagingService } from "@/services/messagingService";
import { extractApiError, getMediaUrl } from "@/lib/apiClient";
import { useAuth } from "@/contexts/AuthContext";

interface PeerUser {
  id: string;
  fullName: string;
  role: string;
  lastSeenAt?: string;
  jobSeekerProfile?: { professionalTitle: string } | null;
  employerProfile?: { organisationName: string } | null;
}

interface ConvoItem {
  id: string;
  lastMessageAt: string;
  peer: PeerUser | null;
  lastMessage: { content: string; createdAt: string } | null;
  unreadCount: number;
  isBlocked: boolean;
}

interface ChatMsg {
  id: string;
  senderId: string;
  content: string;
  attachmentUrl: string | null;
  attachmentName: string | null;
  isRead: boolean;
  createdAt: string;
  sender: { id: string; fullName: string };
}

export function MessagingModule({ initialConvoId }: { initialConvoId?: string }) {
  const { user, subscription } = useAuth();
  const [canChat, setCanChat] = useState(true);
  const [convos, setConvos] = useState<ConvoItem[]>([]);
  const [activeId, setActiveId] = useState(initialConvoId || "");
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [loadingConvos, setLoadingConvos] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [wsStatus, setWsStatus] = useState<
    "connecting" | "connected" | "disconnected"
  >("disconnected");
  const [search, setSearch] = useState("");
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [reportModal, setReportModal] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const wsRef = useRef<WebSocket | null>(null);

  const loadConversations = useCallback(async () => {
    setLoadingConvos(true);
    try {
      const convRes = await messagingService.listConversations();
      setCanChat(
        Boolean(
          convRes.canChat ??
            (user?.role === "ADMIN" || subscription?.plan?.canChat)
        )
      );
      const list = (convRes.conversations || []) as ConvoItem[];
      setConvos(list);
      setActiveId((prev) => prev || list[0]?.id || "");
    } catch (err) {
      setError(extractApiError(err, "Unable to load conversations."));
    } finally {
      setLoadingConvos(false);
    }
  }, [user?.role, subscription?.plan?.canChat]);

  const loadMessages = useCallback(async (cid: string) => {
    if (!cid) return;
    setLoadingMsgs(true);
    try {
      const data = await messagingService.getMessages(cid);
      setMessages(data.messages || []);
    } catch (err) {
      setError(extractApiError(err, "Unable to load message history."));
    } finally {
      setLoadingMsgs(false);
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // Connect to Django Channels WebSocket for active conversation
  useEffect(() => {
    if (!activeId) return;
    loadMessages(activeId);

    setWsStatus("connecting");
    const ws = messagingService.createChatWebSocket(activeId);
    wsRef.current = ws;

    if (!ws) {
      setWsStatus("disconnected");
      return;
    }

    ws.onopen = () => {
      setWsStatus("connected");
    };

    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.message) {
          setMessages((prev) => {
            if (prev.some((m) => m.id === payload.message.id)) return prev;
            return [...prev, payload.message];
          });
        }
      } catch {
        // ignore non-JSON frame
      }
    };

    ws.onerror = () => {
      setWsStatus("disconnected");
    };

    ws.onclose = () => {
      setWsStatus("disconnected");
    };

    return () => {
      ws.close();
      wsRef.current = null;
    };
  }, [activeId, loadMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const activeConvo = convos.find((c) => c.id === activeId) || null;
  const filteredConvos = convos.filter((c) =>
    (c.peer?.fullName || "").toLowerCase().includes(search.toLowerCase())
  );

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!activeId || (!text.trim() && !file)) return;
    setError("");

    try {
      // If pure text and WebSocket is open, send via Django Channels WebSocket + fallback REST if needed
      if (!file && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ content: text.trim() }));
        setText("");
        return;
      }

      const fd = new FormData();
      fd.append("content", text.trim());
      if (file) fd.append("file", file);

      const res = await messagingService.sendMessage(activeId, fd);
      if (res.message) {
        setMessages((prev) =>
          prev.some((m) => m.id === res.message.id)
            ? prev
            : [...prev, res.message]
        );
      }
      setText("");
      setFile(null);
      await loadConversations();
    } catch (err) {
      setError(extractApiError(err, "Failed to send message."));
    }
  }

  async function toggleBlock() {
    if (!activeConvo?.peer) return;
    try {
      if (activeConvo.isBlocked) {
        await messagingService.unblockUser(activeConvo.peer.id);
      } else {
        await messagingService.blockUser(activeConvo.peer.id);
      }
      loadConversations();
    } catch (err) {
      setError(extractApiError(err));
    }
  }

  async function submitReport(e: React.FormEvent) {
    e.preventDefault();
    if (!activeConvo?.peer || !reportReason.trim()) return;
    try {
      await messagingService.reportUser(activeConvo.peer.id, reportReason);
      setReportReason("");
      setReportModal(false);
      setError("Report submitted to Admin moderation team.");
    } catch (err) {
      setError(extractApiError(err));
    }
  }

  return (
    <div className="space-y-4">
      {!canChat && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs font-semibold text-amber-800 flex items-center justify-between">
          <span>
            Your current subscription plan does not include real-time Messaging.
          </span>
          <Link href="/plans" className="underline font-bold">
            Upgrade Plan →
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl border border-[#E1E9E4] bg-white shadow-xs overflow-hidden min-h-[560px]">
        {/* Left Panel */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#E1E9E4] flex flex-col">
          <div className="p-4 border-b border-[#E1E9E4]">
            <h2 className="text-base font-extrabold text-[#103C2E] mb-3">
              Messages
            </h2>
            <div className="flex items-center gap-2 rounded-xl bg-[#F5F8F6] px-3 py-2">
              <Search className="h-4 w-4 text-[#77827C]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search conversations..."
                className="w-full bg-transparent text-xs outline-none"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#E1E9E4]">
            {loadingConvos ? (
              <div className="p-6 text-center text-xs text-[#77827C]">
                Loading conversations...
              </div>
            ) : filteredConvos.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#77827C]">
                No conversations yet. Start a chat from a candidate or professional profile.
              </div>
            ) : (
              filteredConvos.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveId(c.id)}
                  className={`w-full px-4 py-3.5 text-left flex items-start justify-between gap-2 transition ${
                    c.id === activeId ? "bg-[#E8F4EE]" : "hover:bg-[#F5F8F6]"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#24352D] truncate">
                      {c.peer?.fullName || "Healthcare Contact"}
                    </p>
                    <p className="text-[11px] text-[#126B46] truncate">
                      {c.peer?.employerProfile?.organisationName ||
                        c.peer?.jobSeekerProfile?.professionalTitle ||
                        c.peer?.role}
                    </p>
                    <p className="mt-1 text-xs text-[#77827C] truncate">
                      {c.lastMessage?.content || "No messages yet"}
                    </p>
                  </div>
                  <div className="flex flex-col items-end shrink-0 gap-1">
                    <span className="text-[10px] text-[#77827C]">
                      {c.lastMessage
                        ? new Date(c.lastMessage.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : ""}
                    </span>
                    {c.unreadCount > 0 && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#126B46] px-1.5 text-[10px] font-bold text-white">
                        {c.unreadCount}
                      </span>
                    )}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right Panel */}
        <div className="lg:col-span-8 flex flex-col h-[560px]">
          {activeConvo ? (
            <>
              <div className="flex items-center justify-between border-b border-[#E1E9E4] px-5 py-3.5 bg-[#F5F8F6]/50">
                <div>
                  <p className="text-sm font-extrabold text-[#103C2E]">
                    {activeConvo.peer?.fullName}
                  </p>
                  <p className="text-[11px] font-semibold flex items-center gap-1.5 mt-0.5">
                    {wsStatus === "connected" ? (
                      <span className="text-[#198754] inline-flex items-center gap-1">
                        <Wifi className="h-3 w-3" /> Real-time WebSocket Connected
                      </span>
                    ) : wsStatus === "connecting" ? (
                      <span className="text-amber-700">Connecting WebSocket...</span>
                    ) : (
                      <span className="text-[#77827C] inline-flex items-center gap-1">
                        <WifiOff className="h-3 w-3" /> WebSocket Disconnected (REST fallback)
                      </span>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleBlock}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E1E9E4] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#24352D] hover:bg-red-50 hover:text-red-700"
                  >
                    <Ban className="h-3.5 w-3.5" />
                    {activeConvo.isBlocked ? "Unblock" : "Block"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportModal(true)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E1E9E4] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#24352D] hover:bg-amber-50"
                  >
                    <Flag className="h-3.5 w-3.5" />
                    Report
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#F5F8F6]/30">
                {loadingMsgs ? (
                  <div className="text-center text-xs text-[#77827C]">
                    Loading message history...
                  </div>
                ) : (
                  messages.map((m) => {
                    const mine = m.senderId === user?.id;
                    return (
                      <div
                        key={m.id}
                        className={`flex ${mine ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-xs shadow-xs ${
                            mine
                              ? "bg-[#126B46] text-white"
                              : "bg-white border border-[#E1E9E4] text-[#24352D]"
                          }`}
                        >
                          {m.content && <p className="leading-relaxed">{m.content}</p>}
                          {m.attachmentUrl && (
                            <a
                              href={getMediaUrl(m.attachmentUrl)}
                              target="_blank"
                              rel="noreferrer"
                              className={`mt-2 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                                mine
                                  ? "bg-white/15 text-white"
                                  : "bg-[#E8F4EE] text-[#126B46]"
                              }`}
                            >
                              <FileText className="h-3.5 w-3.5" />
                              {m.attachmentName || "Download Attachment"}
                            </a>
                          )}
                          <div
                            className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                              mine ? "text-emerald-100" : "text-[#77827C]"
                            }`}
                          >
                            <span>
                              {new Date(m.createdAt).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                            {mine && (
                              <CheckCheck
                                className={`h-3 w-3 ${
                                  m.isRead ? "text-[#F2A900]" : "opacity-60"
                                }`}
                              />
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={bottomRef} />
              </div>

              {error && (
                <div className="bg-red-50 px-4 py-2 text-xs font-semibold text-red-700">
                  {error}
                </div>
              )}

              <form
                onSubmit={sendMessage}
                className="border-t border-[#E1E9E4] bg-white p-3 flex items-center gap-2"
              >
                <label className="rounded-xl border border-[#E1E9E4] p-2.5 text-[#77827C] hover:text-[#126B46] cursor-pointer">
                  <Paperclip className="h-4 w-4" />
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                  />
                </label>
                {file && (
                  <span className="rounded-lg bg-[#E8F4EE] px-2 py-1 text-[11px] font-bold text-[#126B46] flex items-center gap-1">
                    {file.name.slice(0, 14)}
                    <button type="button" onClick={() => setFile(null)}>
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                <input
                  type="text"
                  disabled={!canChat || activeConvo.isBlocked}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={
                    activeConvo.isBlocked
                      ? "User is blocked"
                      : "Type a message..."
                  }
                  className="flex-1 rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-4 py-2.5 text-xs outline-none focus:border-[#198754]"
                />
                <button
                  type="submit"
                  disabled={!canChat || activeConvo.isBlocked}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#126B46] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#103C2E] disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  Send
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-[#77827C]">
              <MessageSquare className="h-10 w-10 mb-2 opacity-40" />
              <p className="text-sm font-semibold">
                Select a conversation to start messaging
              </p>
            </div>
          )}
        </div>
      </div>

      {reportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-w-md w-full rounded-3xl bg-white p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-extrabold text-[#103C2E]">
              Report User to Admin
            </h3>
            <form onSubmit={submitReport} className="space-y-3">
              <textarea
                rows={3}
                required
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                placeholder="Describe spam, harassment, or unprofessional conduct..."
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] p-3 text-xs outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReportModal(false)}
                  className="rounded-xl border border-[#E1E9E4] px-4 py-2 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white"
                >
                  Submit Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
