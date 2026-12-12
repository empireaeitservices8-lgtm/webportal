"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Calendar,
  MapPin,
  Users,
  Plus,
  Sparkles,
  CheckCircle2,
  X,
  Archive,
} from "lucide-react";
import { EVENT_CATEGORIES, formatEventCategory, formatDate } from "@/lib/constants";
import { apiFetch } from "@/lib/api";

interface EventItem {
  id: string;
  title: string;
  category: string;
  description: string;
  venue: string;
  isOnline: boolean;
  meetingLink: string | null;
  eventDate: string;
  isFeatured: boolean;
  status: string;
  registrationsCount: number;
  myRegistration: { id: string; status: string } | null;
  organiser: {
    fullName: string;
    employerProfile?: { organisationName: string } | null;
  };
}

interface OrganisedEvent {
  id: string;
  title: string;
  category: string;
  eventDate: string;
  venue: string;
  status: string;
  registrations: Array<{
    id: string;
    status: string;
    user: { id: string; fullName: string; email: string; role: string };
  }>;
}

export function EventsModule({
  allowCreate = true,
}: {
  allowCreate?: boolean;
}) {
  const [category, setCategory] = useState("ALL");
  const [showArchived, setShowArchived] = useState(false);
  const [viewMine, setViewMine] = useState(false);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [myEvents, setMyEvents] = useState<OrganisedEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  // Create Event form
  const [title, setTitle] = useState("");
  const [newCategory, setNewCategory] = useState("WEBINAR");
  const [venue, setVenue] = useState("");
  const [isOnline, setIsOnline] = useState(false);
  const [eventDate, setEventDate] = useState("");
  const [maxAttendees, setMaxAttendees] = useState("100");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      if (viewMine) {
        const res = await apiFetch("/api/events?mine=true", { cache: "no-store" });
        const data = await res.json();
        setMyEvents(data.events || []);
      } else {
        const params = new URLSearchParams();
        if (category !== "ALL") params.set("category", category);
        if (showArchived) params.set("archived", "true");
        const res = await apiFetch(`/api/events?${params.toString()}`, {
          cache: "no-store",
        });
        const data = await res.json();
        setEvents(data.events || []);
      }
    } finally {
      setLoading(false);
    }
  }, [category, showArchived, viewMine]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  async function registerToggle(ev: EventItem) {
    setFeedback("");
    const res = await apiFetch(`/api/events/${ev.id}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: ev.myRegistration ? "CANCEL" : "REGISTER",
      }),
    });
    if (res.status === 401) {
      setFeedback("Please log in to register for healthcare events.");
      return;
    }
    if (res.ok) {
      setFeedback(
        ev.myRegistration
          ? "Event registration cancelled."
          : `Successfully registered for "${ev.title}".`
      );
      loadEvents();
    }
  }

  async function markAttended(eventId: string, userId: string) {
    await apiFetch(`/api/events/${eventId}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "MARK_ATTENDED", userId }),
    });
    loadEvents();
  }

  async function archiveEvent(eventId: string) {
    await apiFetch(`/api/events/${eventId}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "ARCHIVE" }),
    });
    loadEvents();
  }

  async function createEvent(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback("");
    try {
      const res = await apiFetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category: newCategory,
          venue,
          isOnline,
          eventDate,
          maxAttendees: Number(maxAttendees) || null,
          description,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Unable to create event.");
      } else {
        setShowCreate(false);
        setTitle("");
        setVenue("");
        setEventDate("");
        setDescription("");
        setFeedback(
          data.event.status === "PENDING_APPROVAL"
            ? "Event submitted for Admin approval!"
            : "Event published."
        );
        loadEvents();
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#103C2E] flex items-center gap-2">
            <Calendar className="h-6 w-6 text-[#126B46]" />
            Events &amp; Educational Courses
          </h1>
          <p className="mt-1 text-sm text-[#77827C]">
            Healthcare fairs, job fairs, CME short courses, and clinical webinars.
          </p>
        </div>

        {allowCreate && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setViewMine(!viewMine)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                viewMine
                  ? "border-[#2865A5] bg-blue-50 text-[#2865A5]"
                  : "border-[#E1E9E4] bg-white text-[#24352D]"
              }`}
            >
              {viewMine ? "Browse All Events" : "My Organised Events"}
            </button>
            <button
              type="button"
              onClick={() => setShowCreate(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#126B46] px-4 py-2 text-xs font-bold text-white hover:bg-[#103C2E]"
            >
              <Plus className="h-4 w-4" />
              Add Event / Course
            </button>
          </div>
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

      {!viewMine ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setCategory("ALL")}
                className={`rounded-full px-4 py-1.5 text-xs font-bold ${
                  category === "ALL"
                    ? "bg-[#126B46] text-white"
                    : "bg-white border border-[#E1E9E4] text-[#24352D]"
                }`}
              >
                All
              </button>
              {EVENT_CATEGORIES.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setCategory(c.value)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold ${
                    category === c.value
                      ? "bg-[#126B46] text-white"
                      : "bg-white border border-[#E1E9E4] text-[#24352D]"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowArchived(!showArchived)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold ${
                showArchived
                  ? "border-[#103C2E] bg-[#103C2E] text-white"
                  : "border-[#E1E9E4] bg-white text-[#24352D]"
              }`}
            >
              <Archive className="h-3.5 w-3.5" />
              {showArchived ? "Viewing Archived" : "Show Archived"}
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[1, 2].map((i) => (
                <div key={i} className="h-52 rounded-2xl bg-white border border-[#E1E9E4] animate-pulse" />
              ))}
            </div>
          ) : events.length === 0 ? (
            <div className="rounded-2xl border border-[#E1E9E4] bg-white p-12 text-center text-sm text-[#77827C]">
              No {showArchived ? "archived" : "upcoming"} events in this category.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {events.map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-2xl border border-[#E1E9E4] bg-white p-6 shadow-xs flex flex-col justify-between transition hover:border-[#198754]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-[#E8F4EE] px-2.5 py-0.5 text-[11px] font-bold text-[#126B46]">
                          {formatEventCategory(ev.category)}
                        </span>
                        {ev.isFeatured && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#F2A900]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#103C2E]">
                            <Sparkles className="h-3 w-3 text-[#F2A900]" />
                            Featured
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-bold text-[#2865A5]">
                        {formatDate(ev.eventDate)}
                      </span>
                    </div>

                    <h2 className="text-lg font-bold text-[#24352D]">{ev.title}</h2>
                    <p className="mt-2 text-xs text-[#77827C] leading-relaxed">
                      {ev.description}
                    </p>

                    <div className="mt-4 space-y-1.5 text-xs text-[#24352D]">
                      <p className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 text-[#126B46]" />
                        <span>{ev.venue}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Users className="h-3.5 w-3.5 text-[#2865A5]" />
                        <span>{ev.registrationsCount} registered</span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#E1E9E4] flex items-center justify-between">
                    <span className="text-[11px] text-[#77827C]">
                      By{" "}
                      {ev.organiser.employerProfile?.organisationName ||
                        ev.organiser.fullName}
                    </span>
                    {ev.status === "ARCHIVED" ? (
                      <span className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600">
                        Completed / Archived
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => registerToggle(ev)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                          ev.myRegistration
                            ? "bg-[#E8F4EE] text-[#126B46]"
                            : "bg-[#126B46] text-white hover:bg-[#103C2E]"
                        }`}
                      >
                        {ev.myRegistration ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Registered (Cancel)
                          </>
                        ) : (
                          "Register Now"
                        )}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        /* My Organised Events & Attendance Management */
        <div className="space-y-4">
          {myEvents.length === 0 ? (
            <div className="rounded-2xl border border-[#E1E9E4] bg-white p-10 text-center text-sm text-[#77827C]">
              You haven&apos;t organised any events yet. Click &ldquo;Add Event /
              Course&rdquo; to create one.
            </div>
          ) : (
            myEvents.map((ev) => (
              <div
                key={ev.id}
                className="rounded-2xl border border-[#E1E9E4] bg-white p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-[#24352D]">
                      {ev.title}
                    </h3>
                    <p className="text-xs text-[#77827C]">
                      {formatEventCategory(ev.category)} • {formatDate(ev.eventDate)}{" "}
                      • {ev.venue}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#E8F4EE] px-3 py-1 text-xs font-bold text-[#126B46]">
                      {ev.status}
                    </span>
                    {ev.status === "PUBLISHED" && (
                      <button
                        type="button"
                        onClick={() => archiveEvent(ev.id)}
                        className="rounded-xl border border-[#E1E9E4] px-3 py-1.5 text-xs font-bold text-[#24352D] hover:bg-slate-50"
                      >
                        Archive Event
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold text-[#24352D] mb-2">
                    Registrations &amp; Attendance ({ev.registrations.length})
                  </p>
                  {ev.registrations.length === 0 ? (
                    <p className="text-xs text-[#77827C]">No attendees registered yet.</p>
                  ) : (
                    <div className="divide-y divide-[#E1E9E4] rounded-xl border border-[#E1E9E4]">
                      {ev.registrations.map((reg) => (
                        <div
                          key={reg.id}
                          className="flex items-center justify-between px-4 py-2.5 text-xs"
                        >
                          <div>
                            <span className="font-bold text-[#24352D]">
                              {reg.user.fullName}
                            </span>{" "}
                            <span className="text-[#77827C]">({reg.user.email})</span>
                          </div>
                          {reg.status === "ATTENDED" ? (
                            <span className="font-bold text-[#126B46]">Attended ✓</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => markAttended(ev.id, reg.user.id)}
                              className="rounded-lg bg-[#E8F4EE] px-2.5 py-1 font-bold text-[#126B46]"
                            >
                              Mark Attended
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Create Event Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-w-lg w-full rounded-3xl bg-white p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-extrabold text-[#103C2E]">
                Add Healthcare Event or Course
              </h2>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-xl p-1.5 hover:bg-[#F5F8F6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={createEvent} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold mb-1">Event Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3.5 py-2 text-sm outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-xs outline-none"
                  >
                    {EVENT_CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Event Date *</label>
                  <input
                    type="datetime-local"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-xs outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Venue / Platform *</label>
                  <input
                    type="text"
                    required
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder="Auditorium or Online"
                    className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Max Capacity</label>
                  <input
                    type="number"
                    value={maxAttendees}
                    onChange={(e) => setMaxAttendees(e.target.value)}
                    className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-xs outline-none"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={isOnline}
                  onChange={(e) => setIsOnline(e.target.checked)}
                />
                Online Event / Webinar
              </label>
              <div>
                <label className="block text-xs font-bold mb-1">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] p-3 text-xs outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[#126B46] py-2.5 text-sm font-bold text-white hover:bg-[#103C2E]"
              >
                {submitting ? "Submitting..." : "Submit Event for Admin Approval"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

