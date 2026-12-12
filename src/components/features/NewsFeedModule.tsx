"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Newspaper,
  Bookmark,
  Eye,
  Share2,
  Pin,
  Plus,
  Search,
  X,
  Upload,
  Calendar,
} from "lucide-react";
import { NEWS_CATEGORIES, formatNewsCategory, formatDate } from "@/lib/constants";
import { useAuth } from "@/contexts/AuthContext";
import { newsService } from "@/services/newsService";
import { verificationService } from "@/services/verificationService";
import { extractApiError, getMediaUrl } from "@/lib/apiClient";
import type { NewsArticle } from "@/types";

export function NewsFeedModule({
  allowPublish = true,
}: {
  allowPublish?: boolean;
}) {
  const { user, subscription } = useAuth();
  const canPublishNews =
    allowPublish &&
    Boolean(user?.role === "ADMIN" || subscription?.plan?.canPostNews);
  const [category, setCategory] = useState("ALL");
  const [q, setQ] = useState("");
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [posts, setPosts] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeArticle, setActiveArticle] = useState<NewsArticle | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [feedback, setFeedback] = useState("");

  // Create form
  const [title, setTitle] = useState("");
  const [newCategory, setNewCategory] = useState("HOSPITAL_NEWS");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [scheduledFor, setScheduledFor] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadNews = useCallback(async () => {
    setLoading(true);
    try {
      const data = await newsService.list({
        category: category !== "ALL" ? category : undefined,
        q: q || undefined,
        bookmarked: bookmarkedOnly || undefined,
      });
      setPosts(data.posts || []);
    } catch {
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }, [category, q, bookmarkedOnly]);

  useEffect(() => {
    loadNews();
  }, [loadNews]);

  async function openArticle(post: NewsArticle) {
    try {
      const data = await newsService.getById(post.id);
      if (data.post) {
        setActiveArticle(data.post);
        setPosts((prev) =>
          prev.map((p) =>
            p.id === post.id ? { ...p, viewsCount: data.post.viewsCount } : p
          )
        );
      }
    } catch (err) {
      setFeedback(extractApiError(err, "Unable to open article."));
    }
  }

  async function toggleBookmark(postId: string) {
    try {
      const data = await newsService.toggleBookmark(postId);
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, isBookmarked: data.bookmarked } : p
        )
      );
      if (activeArticle?.id === postId) {
        setActiveArticle((a) => (a ? { ...a, isBookmarked: data.bookmarked } : a));
      }
    } catch (err) {
      setFeedback(extractApiError(err, "Please log in to bookmark articles."));
    }
  }

  async function handleImageUpload(file: File) {
    try {
      const data = await verificationService.uploadFile(file, "news");
      setImageUrl(data.fileUrl);
    } catch (err) {
      setFeedback(extractApiError(err, "Image upload failed"));
    }
  }

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    setFeedback("");
    setSubmitting(true);
    try {
      const data = await newsService.create({
        title,
        category: newCategory,
        summary,
        content,
        imageUrl: imageUrl || null,
        scheduledFor: scheduledFor || null,
      });
      setShowCreate(false);
      setTitle("");
      setSummary("");
      setContent("");
      setScheduledFor("");
      setImageUrl("");
      setFeedback(
        data.post.status === "PENDING_APPROVAL"
          ? "News submitted for Admin moderation! It will appear once approved."
          : "News post published successfully."
      );
      loadNews();
    } catch (err) {
      setFeedback(extractApiError(err, "Unable to submit news post."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#103C2E] flex items-center gap-2">
            <Newspaper className="h-6 w-6 text-[#126B46]" />
            Healthcare News &amp; Updates
          </h1>
          <p className="mt-1 text-sm text-[#77827C]">
            Medical policy updates, research breakthroughs, hospital news, and career insights.
          </p>
        </div>
        {canPublishNews && (
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#126B46] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#103C2E] shrink-0"
          >
            <Plus className="h-4 w-4" />
            Create Post
          </button>
        )}
      </div>

      {feedback && (
        <div className="rounded-xl border border-[#198754]/30 bg-[#E8F4EE] px-4 py-3 text-xs font-semibold text-[#126B46] flex items-center justify-between">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback("")}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Categories & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategory("ALL")}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              category === "ALL"
                ? "bg-[#126B46] text-white"
                : "bg-white border border-[#E1E9E4] text-[#24352D]"
            }`}
          >
            All
          </button>
          {NEWS_CATEGORIES.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setCategory(c.value)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                category === c.value
                  ? "bg-[#126B46] text-white"
                  : "bg-white border border-[#E1E9E4] text-[#24352D]"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-[#E1E9E4] bg-white px-3 py-1.5">
            <Search className="h-3.5 w-3.5 text-[#77827C]" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search news..."
              className="text-xs outline-none w-36 sm:w-48"
            />
          </div>
          <button
            type="button"
            onClick={() => setBookmarkedOnly(!bookmarkedOnly)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold ${
              bookmarkedOnly
                ? "border-[#126B46] bg-[#E8F4EE] text-[#126B46]"
                : "border-[#E1E9E4] bg-white text-[#24352D]"
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            Saved
          </button>
        </div>
      </div>

      {/* Articles Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-56 rounded-2xl bg-white border border-[#E1E9E4] animate-pulse" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-2xl border border-[#E1E9E4] bg-white p-12 text-center text-sm text-[#77827C]">
          No news articles found for this selection.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {posts.map((post) => (
            <article
              key={post.id}
              className="rounded-2xl border border-[#E1E9E4] bg-white overflow-hidden shadow-xs flex flex-col justify-between transition hover:border-[#198754] hover:shadow-md"
            >
              <div>
                {post.imageUrl && (
                  <img
                    src={getMediaUrl(post.imageUrl)}
                    alt={post.title}
                    className="h-40 w-full object-cover"
                  />
                )}
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full bg-[#E8F4EE] px-2.5 py-0.5 text-[11px] font-bold text-[#126B46]">
                        {formatNewsCategory(post.category)}
                      </span>
                      {post.isPinned && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-[#F2A900]">
                          <Pin className="h-3 w-3" /> Pinned
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-[#77827C]">
                      {formatDate(post.publishedAt || post.createdAt)}
                    </span>
                  </div>

                  <h2
                    onClick={() => openArticle(post)}
                    className="text-base font-bold text-[#24352D] hover:text-[#126B46] cursor-pointer leading-snug"
                  >
                    {post.title}
                  </h2>
                  <p className="mt-2 text-xs text-[#77827C] line-clamp-3 leading-relaxed">
                    {post.summary}
                  </p>
                </div>
              </div>

              <div className="px-5 py-3.5 border-t border-[#E1E9E4] bg-[#F5F8F6]/50 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3 text-[#77827C]">
                  <span className="inline-flex items-center gap-1">
                    <Eye className="h-3.5 w-3.5" /> {post.viewsCount}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleBookmark(post.id)}
                    className={`inline-flex items-center gap-1 font-semibold ${
                      post.isBookmarked ? "text-[#126B46]" : "hover:text-[#126B46]"
                    }`}
                  >
                    <Bookmark
                      className={`h-3.5 w-3.5 ${
                        post.isBookmarked ? "fill-current" : ""
                      }`}
                    />
                    {post.isBookmarked ? "Saved" : "Bookmark"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(
                        `${window.location.origin}/news?article=${post.id}`
                      );
                      setFeedback("Article link copied to clipboard.");
                    }}
                    className="inline-flex items-center gap-1 hover:text-[#126B46]"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => openArticle(post)}
                  className="font-bold text-[#126B46] hover:underline"
                >
                  Read more →
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Read More Modal */}
      {activeArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-w-2xl w-full max-h-[85vh] overflow-y-auto rounded-3xl bg-white p-6 sm:p-8 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="rounded-full bg-[#E8F4EE] px-3 py-1 text-xs font-bold text-[#126B46]">
                  {formatNewsCategory(activeArticle.category)}
                </span>
                <h2 className="mt-3 text-xl sm:text-2xl font-extrabold text-[#103C2E]">
                  {activeArticle.title}
                </h2>
                <p className="mt-1 text-xs text-[#77827C]">
                  By {activeArticle.author.fullName} •{" "}
                  {formatDate(activeArticle.publishedAt || activeArticle.createdAt)} •{" "}
                  {activeArticle.viewsCount} views
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                className="rounded-xl p-2 hover:bg-[#F5F8F6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {activeArticle.imageUrl && (
              <img
                src={getMediaUrl(activeArticle.imageUrl)}
                alt={activeArticle.title}
                className="mt-4 w-full max-h-64 object-cover rounded-2xl"
              />
            )}
            <div className="mt-5 text-sm text-[#24352D] leading-relaxed whitespace-pre-line">
              {activeArticle.content}
            </div>
          </div>
        </div>
      )}

      {/* Create News Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-w-lg w-full max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-extrabold text-[#103C2E]">
                Publish Healthcare News
              </h2>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-xl p-1.5 hover:bg-[#F5F8F6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-[#77827C] mb-4">
              Active subscription required. Subscriber posts undergo Admin moderation
              before appearing in the public feed.
            </p>
            <form onSubmit={handlePublish} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#24352D] mb-1">
                  Article Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3.5 py-2 text-sm outline-none focus:border-[#198754]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#24352D] mb-1">
                    Category
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-xs outline-none"
                  >
                    {NEWS_CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#24352D] mb-1">
                    Schedule Publication (Optional)
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#77827C]" />
                    <input
                      type="datetime-local"
                      value={scheduledFor}
                      onChange={(e) => setScheduledFor(e.target.value)}
                      className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] pl-8 pr-2 py-2 text-xs outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#24352D] mb-1">
                  Cover Image (Optional)
                </label>
                <label className="flex items-center justify-between rounded-xl border border-dashed border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-xs cursor-pointer">
                  <span className="flex items-center gap-2">
                    <Upload className="h-4 w-4 text-[#126B46]" />
                    {imageUrl ? "Image uploaded ✓" : "Upload PNG / JPG"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleImageUpload(f);
                    }}
                  />
                </label>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#24352D] mb-1">
                  Short Summary
                </label>
                <input
                  type="text"
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Brief 1-2 line overview..."
                  className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3.5 py-2 text-xs outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#24352D] mb-1">
                  Full Article Content *
                </label>
                <textarea
                  rows={5}
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] p-3 text-xs outline-none focus:border-[#198754]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[#126B46] py-2.5 text-sm font-bold text-white hover:bg-[#103C2E] disabled:opacity-60"
              >
                {submitting ? "Submitting..." : "Submit for Publication"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

