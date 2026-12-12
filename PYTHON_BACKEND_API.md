# D5 Connect Frontend — Python / Django REST Framework API Contract

This Next.js project is strictly the **Frontend** application.
All REST API requests are routed via `src/services/*` (`src/lib/apiClient.ts` using Axios) and `src/lib/api.ts` to:

- `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1`
- `NEXT_PUBLIC_WS_BASE_URL=ws://localhost:8000/ws`

---

## 1. Django REST Framework & Channels Setup

1. Enable `django-cors-headers` for `http://localhost:3000` with `CORS_ALLOW_CREDENTIALS = True`.
2. Return `access_token` (JWT Bearer token) and `user` (`{ id, email, fullName, role }`) from `/auth/login/` and `/auth/register/`.
3. The Axios client (`src/lib/apiClient.ts`) attaches `Authorization: Bearer <token>` and `withCredentials: true` on every request.
4. Configure Django Channels WebSocket route at `ws/chat/<conversation_id>/` for real-time chat (`src/services/messagingService.ts`).
5. Serve uploaded media files (`resumes`, `credentials`, `news`, `events`, `attachments`) from your Django `MEDIA_URL` or cloud storage.

---

## 2. Endpoint Reference (Base: `/api/v1`)

### Authentication & File Upload (`authService.ts`, `verificationService.ts`)
- `POST /auth/register/` — Job Seeker (`JSON`) or Employer (`multipart/form-data` with `document`) -> `{ access_token, user, redirectPath }`
- `POST /auth/login/` — `{ email, password }` -> `{ access_token, user, redirectPath }`
- `POST /auth/logout/` -> `{ success: true }`
- `GET /auth/me/` -> `{ user, subscription, unreadNotifications, unreadMessages }`
- `POST /auth/forgot-password/` -> `{ message, resetUrl? }`
- `POST /auth/reset-password/` -> `{ message }`
- `POST /auth/change-password/` -> `{ message }`
- `POST /upload/` (`multipart/form-data`: `file`, `folder`) -> `{ fileUrl, fileName, fileSize, mimeType }`

### Job Seeker Profile, Portfolio & Verification (`jobSeekerService.ts`, `portfolioService.ts`, `verificationService.ts`, `reviewService.ts`)
- `GET /job-seeker/profile/` -> `{ user, profile, credentials, profileStrength: { percentage, checks } }`
- `PUT /job-seeker/profile/` -> `{ profile }`
- `POST /job-seeker/experience/` & `DELETE /job-seeker/experience/?id=...`
- `POST /job-seeker/education/` & `DELETE /job-seeker/education/?id=...`
- `GET /credentials/`, `POST /credentials/` (`multipart/form-data`), `DELETE /credentials/?id=...`
- `GET /professionals/` (filters: `q`, `specialty`, `qualification`, `location`, `availability`, `minExp`, `rating4plus`, `verifiedOnly`, `topRated`, `mode`) -> `{ professionals }`
- `GET /professionals/{id}/` -> `{ portfolio }`
- `POST /professionals/{id}/reviews/` -> `{ averageRating, reviewCount }`

### Employer & Talent Search (`employerService.ts`)
- `GET /employer/dashboard/` -> `{ employer, subscription, stats, recentApplicants, weeklyAnalytics }`
- `GET /employer/profile/` & `PUT /employer/profile/`
- `POST /employer/shortlist/` & `DELETE /employer/shortlist/?jobSeekerId=...`
- `POST /employer/invite/`
- `GET /employer/saved-searches/`, `POST /employer/saved-searches/`, `DELETE /employer/saved-searches/?id=...`

### Jobs & Applications (`jobService.ts`, `applicationService.ts`)
- `GET /jobs/` (filters: `mine`, `q`, `specialty`, `location`, `jobType`, `minExp`, `qualification`, `employer`, `verifiedOnly`, `featured`, `sort`, `page`, `limit`) -> `{ jobs, total, page, totalPages }`
- `POST /jobs/` -> `{ job }`
- `GET /jobs/{id}/` -> `{ job, isSaved, existingApplication, canApply, applyEligibilityReason }`
- `PUT /jobs/{id}/` & `DELETE /jobs/{id}/`
- `POST /jobs/{id}/apply/` (`multipart/form-data`: `fullName`, `email`, `coverNote`, `resume`, `licence`)
- `POST /jobs/{id}/save/` & `DELETE /jobs/{id}/save/`
- `GET /applications/` & `PATCH /applications/{id}/`

### Subscriptions & Payment Gateway (`subscriptionService.ts`, `paymentService.ts`)
- `GET /plans/` (optional `role`) -> `{ plans }`
- `GET /subscriptions/me/` -> `{ activeSubscription, history, transactions }`
- `POST /payments/initiate/` (`{ planId, paymentMethod }`) -> `{ transaction, orderSummary, checkoutUrl? }`
- `POST /payments/verify/` & `GET /payments/status/{paymentReference}/` -> `{ transaction, subscription, receiptNumber }`

### Real-Time Chat (`messagingService.ts`)
- `GET /messages/conversations/` & `POST /messages/conversations/`
- `GET /messages/{conversationId}/` & `POST /messages/{conversationId}/` (`multipart/form-data`)
- `WS /ws/chat/{conversationId}/?token=<jwt>` — Django Channels real-time frames (`{ message }`)
- `POST /users/{id}/block/`, `DELETE /users/{id}/block/`, `POST /users/{id}/report/`

### Network, News, Events, Notifications (`networkService.ts`, `newsService.ts`, `eventService.ts`, `notificationService.ts`)
- `GET /network/`, `POST /network/connect/`, `POST /network/posts/`, `POST /network/posts/{id}/interact/`, `POST /network/groups/`
- `GET /news/`, `POST /news/`, `GET /news/{id}/`, `POST /news/{id}/bookmark/`
- `GET /events/`, `POST /events/`, `POST /events/{id}/register/`
- `GET /notifications/`, `PATCH /notifications/`

### Admin & Analytics (`adminService.ts`, `analyticsService.ts`)
- `GET /admin/overview/` -> `{ kpis, analytics, monthlyRevenue, pendingApprovals, planStats, recentActivity }`
- `GET /admin/users/`, `PATCH /admin/users/`
- `GET /admin/employers/`, `PATCH /admin/employers/`
- `GET /admin/jobs/`, `PATCH /admin/jobs/`
- `GET /admin/verification/`, `PATCH /admin/verification/`
- `GET /admin/news-events/`, `PATCH /admin/news-events/`, `DELETE /admin/news-events/?kind=...&id=...`
- `GET /admin/subscriptions/`, `POST /admin/subscriptions/`, `PUT /admin/subscriptions/`
- `GET /admin/settings/`, `PUT /admin/settings/`
