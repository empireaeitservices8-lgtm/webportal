"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Users,
  UserPlus,
  Check,
  X,
  Heart,
  MessageCircle,
  Share2,
  Send,
  ShieldCheck,
} from "lucide-react";
import { SPECIALTIES } from "@/lib/constants";
import { apiFetch } from "@/lib/api";

interface NetworkData {
  incomingRequests: Array<{
    id: string;
    requester: {
      id: string;
      fullName: string;
      jobSeekerProfile?: { id: string; professionalTitle: string } | null;
    };
  }>;
  acceptedConnections: Array<{
    connectionId: string;
    peer: {
      id: string;
      fullName: string;
      role: string;
      jobSeekerProfile?: { id: string; professionalTitle: string } | null;
      employerProfile?: { organisationName: string } | null;
    };
  }>;
  suggestions: Array<{
    id: string;
    fullName: string;
    role: string;
    jobSeekerProfile?: {
      id: string;
      professionalTitle: string;
      specialty: string;
      verificationStatus: string;
    } | null;
    employerProfile?: { organisationName: string } | null;
  }>;
  posts: Array<{
    id: string;
    content: string;
    specialtyTag: string | null;
    shareCount: number;
    createdAt: string;
    likesCount: number;
    likedByMe: boolean;
    author: {
      id: string;
      fullName: string;
      jobSeekerProfile?: {
        id: string;
        professionalTitle: string;
        verificationStatus: string;
      } | null;
      employerProfile?: { organisationName: string } | null;
    };
    comments: Array<{
      id: string;
      content: string;
      author: { fullName: string };
    }>;
  }>;
  groups: Array<{
    id: string;
    name: string;
    specialty: string;
    description: string;
    membersCount: number;
    joined: boolean;
  }>;
}

export function NetworkModule() {
  const router = useRouter();
  const [data, setData] = useState<NetworkData | null>(null);
  const [postText, setPostText] = useState("");
  const [postTag, setPostTag] = useState("Doctors");
  const [commentText, setCommentText] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  const loadNetwork = useCallback(async () => {
    const res = await apiFetch("/api/network", { cache: "no-store" });
    if (res.ok) {
      setData(await res.json());
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadNetwork();
  }, [loadNetwork]);

  async function publishUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!postText.trim()) return;
    const res = await apiFetch("/api/network/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: postText, specialtyTag: postTag }),
    });
    if (res.ok) {
      setPostText("");
      loadNetwork();
    }
  }

  async function handleConnectAction(
    action: "SEND" | "ACCEPT" | "IGNORE",
    payload: { targetUserId?: string; connectionId?: string }
  ) {
    await apiFetch("/api/network/connect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, ...payload }),
    });
    loadNetwork();
  }

  async function interactPost(
    postId: string,
    action: "LIKE" | "COMMENT" | "SHARE",
    content?: string
  ) {
    await apiFetch(`/api/network/posts/${postId}/interact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, content }),
    });
    if (action === "COMMENT") {
      setCommentText((prev) => ({ ...prev, [postId]: "" }));
    }
    loadNetwork();
  }

  async function toggleGroup(groupId: string) {
    await apiFetch("/api/network/groups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ groupId }),
    });
    loadNetwork();
  }

  async function chatPeer(recipientId: string) {
    const res = await apiFetch("/api/messages/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recipientId }),
    });
    const d = await res.json();
    if (res.ok && d.conversationId) {
      router.push(`/dashboard/job-seeker/messages?c=${d.conversationId}`);
    }
  }

  if (loading || !data) {
    return (
      <div className="rounded-3xl bg-white p-10 border border-[#E1E9E4] text-center text-sm text-[#77827C]">
        Loading your healthcare network...
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left/Center Feed */}
      <div className="lg:col-span-8 space-y-6">
        {/* Share an update */}
        <form
          onSubmit={publishUpdate}
          className="rounded-3xl border border-[#E1E9E4] bg-white p-5 shadow-xs space-y-3"
        >
          <h2 className="text-sm font-extrabold text-[#103C2E]">
            Share a Clinical or Career Update
          </h2>
          <textarea
            rows={3}
            value={postText}
            onChange={(e) => setPostText(e.target.value)}
            placeholder="Share a medical case insight, research milestone, or career update..."
            className="w-full rounded-2xl border border-[#E1E9E4] bg-[#F5F8F6] p-3.5 text-sm outline-none focus:border-[#198754] focus:bg-white"
          />
          <div className="flex items-center justify-between">
            <select
              value={postTag}
              onChange={(e) => setPostTag(e.target.value)}
              className="rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-1.5 text-xs font-semibold"
            >
              {SPECIALTIES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#126B46] px-5 py-2 text-xs font-bold text-white hover:bg-[#103C2E]"
            >
              <Send className="h-3.5 w-3.5" />
              Post
            </button>
          </div>
        </form>

        {/* Network Feed */}
        <div className="space-y-4">
          {data.posts.map((post) => (
            <div
              key={post.id}
              className="rounded-3xl border border-[#E1E9E4] bg-white p-5 shadow-xs space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-[#24352D]">
                      {post.author.fullName}
                    </span>
                    {post.author.jobSeekerProfile?.verificationStatus === "VERIFIED" && (
                      <ShieldCheck className="h-4 w-4 text-[#198754]" />
                    )}
                  </div>
                  <p className="text-xs text-[#77827C]">
                    {post.author.jobSeekerProfile?.professionalTitle ||
                      post.author.employerProfile?.organisationName ||
                      "Healthcare Member"}
                  </p>
                </div>
                {post.specialtyTag && (
                  <span className="rounded-full bg-[#E8F4EE] px-2.5 py-0.5 text-[11px] font-bold text-[#126B46]">
                    {post.specialtyTag}
                  </span>
                )}
              </div>

              <p className="text-sm text-[#24352D] leading-relaxed">{post.content}</p>

              <div className="flex items-center gap-5 pt-2 border-t border-[#E1E9E4] text-xs font-semibold text-[#77827C]">
                <button
                  type="button"
                  onClick={() => interactPost(post.id, "LIKE")}
                  className={`inline-flex items-center gap-1.5 ${
                    post.likedByMe ? "text-[#126B46] font-bold" : "hover:text-[#126B46]"
                  }`}
                >
                  <Heart
                    className={`h-4 w-4 ${post.likedByMe ? "fill-current" : ""}`}
                  />
                  {post.likesCount} Likes
                </button>
                <span className="inline-flex items-center gap-1.5">
                  <MessageCircle className="h-4 w-4" />
                  {post.comments.length} Comments
                </span>
                <button
                  type="button"
                  onClick={() => interactPost(post.id, "SHARE")}
                  className="inline-flex items-center gap-1.5 hover:text-[#126B46]"
                >
                  <Share2 className="h-4 w-4" />
                  {post.shareCount} Shares
                </button>
              </div>

              {/* Comments */}
              {post.comments.length > 0 && (
                <div className="space-y-2 rounded-2xl bg-[#F5F8F6] p-3">
                  {post.comments.map((c) => (
                    <div key={c.id} className="text-xs">
                      <strong className="text-[#24352D]">{c.author.fullName}:</strong>{" "}
                      <span className="text-[#77827C]">{c.content}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  value={commentText[post.id] || ""}
                  onChange={(e) =>
                    setCommentText((prev) => ({ ...prev, [post.id]: e.target.value }))
                  }
                  placeholder="Write a comment..."
                  className="flex-1 rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-1.5 text-xs outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    interactPost(post.id, "COMMENT", commentText[post.id])
                  }
                  className="rounded-xl bg-[#E8F4EE] px-3 py-1.5 text-xs font-bold text-[#126B46]"
                >
                  Comment
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Column: Requests, Connections, Suggestions, Specialty Groups */}
      <div className="lg:col-span-4 space-y-5">
        {/* Connection Requests */}
        <div className="rounded-3xl border border-[#E1E9E4] bg-white p-5 shadow-xs space-y-3">
          <h3 className="text-sm font-extrabold text-[#103C2E]">
            Connection Requests ({data.incomingRequests.length})
          </h3>
          {data.incomingRequests.length === 0 ? (
            <p className="text-xs text-[#77827C]">No pending connection requests.</p>
          ) : (
            <div className="space-y-3">
              {data.incomingRequests.map((req) => (
                <div
                  key={req.id}
                  className="flex items-center justify-between gap-2 rounded-2xl bg-[#F5F8F6] p-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#24352D] truncate">
                      {req.requester.fullName}
                    </p>
                    <p className="text-[11px] text-[#77827C] truncate">
                      {req.requester.jobSeekerProfile?.professionalTitle ||
                        "Healthcare Professional"}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        handleConnectAction("ACCEPT", { connectionId: req.id })
                      }
                      className="rounded-lg bg-[#126B46] p-1.5 text-white"
                      title="Accept"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleConnectAction("IGNORE", { connectionId: req.id })
                      }
                      className="rounded-lg border border-[#E1E9E4] bg-white p-1.5 text-[#77827C]"
                      title="Ignore"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* My Connections */}
        <div className="rounded-3xl border border-[#E1E9E4] bg-white p-5 shadow-xs space-y-3">
          <h3 className="text-sm font-extrabold text-[#103C2E] flex items-center gap-1.5">
            <Users className="h-4 w-4 text-[#126B46]" />
            Connected Professionals ({data.acceptedConnections.length})
          </h3>
          <div className="space-y-2.5">
            {data.acceptedConnections.map((c) => (
              <div
                key={c.connectionId}
                className="flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <Link
                    href={
                      c.peer.jobSeekerProfile
                        ? `/professionals/${c.peer.jobSeekerProfile.id}`
                        : "#"
                    }
                    className="font-bold text-[#24352D] hover:text-[#126B46] truncate block"
                  >
                    {c.peer.fullName}
                  </Link>
                  <p className="text-[11px] text-[#77827C] truncate">
                    {c.peer.jobSeekerProfile?.professionalTitle ||
                      c.peer.employerProfile?.organisationName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => chatPeer(c.peer.id)}
                  className="rounded-lg bg-[#E8F4EE] px-2.5 py-1 font-bold text-[#126B46]"
                >
                  Chat
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* People You May Know */}
        <div className="rounded-3xl border border-[#E1E9E4] bg-white p-5 shadow-xs space-y-3">
          <h3 className="text-sm font-extrabold text-[#103C2E]">
            People You May Know
          </h3>
          {data.suggestions.length === 0 ? (
            <p className="text-xs text-[#77827C]">You are connected with everyone!</p>
          ) : (
            <div className="space-y-3">
              {data.suggestions.slice(0, 5).map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-[#24352D] truncate">
                      {u.fullName}
                    </p>
                    <p className="text-[11px] text-[#77827C] truncate">
                      {u.jobSeekerProfile?.professionalTitle ||
                        u.employerProfile?.organisationName ||
                        u.role}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleConnectAction("SEND", { targetUserId: u.id })
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-[#198754]/40 bg-[#E8F4EE] px-2.5 py-1 font-bold text-[#126B46] shrink-0"
                  >
                    <UserPlus className="h-3 w-3" />
                    Connect
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Specialty Groups */}
        <div className="rounded-3xl border border-[#E1E9E4] bg-white p-5 shadow-xs space-y-3">
          <h3 className="text-sm font-extrabold text-[#103C2E]">
            Specialty Groups
          </h3>
          <div className="space-y-3">
            {data.groups.map((g) => (
              <div
                key={g.id}
                className="rounded-2xl border border-[#E1E9E4] bg-[#F5F8F6]/60 p-3 text-xs space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-[#24352D]">{g.name}</p>
                    <p className="text-[11px] text-[#77827C]">
                      {g.specialty} • {g.membersCount} members
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleGroup(g.id)}
                    className={`rounded-lg px-2.5 py-1 font-bold ${
                      g.joined
                        ? "bg-[#126B46] text-white"
                        : "border border-[#126B46] text-[#126B46]"
                    }`}
                  >
                    {g.joined ? "Joined" : "Join"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

