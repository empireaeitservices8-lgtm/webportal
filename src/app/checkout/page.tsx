"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CreditCard,
  Landmark,
  Wallet,
  Smartphone,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Printer,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { formatINR, formatDate } from "@/lib/constants";
import { subscriptionService } from "@/services/subscriptionService";
import { paymentService } from "@/services/paymentService";
import { extractApiError } from "@/lib/apiClient";
import { useAuth } from "@/contexts/AuthContext";
import type { PaymentTransaction, SubscriptionPlan } from "@/types";

type Method = "UPI" | "CARD" | "NET_BANKING" | "WALLET";

function CheckoutContent() {
  const sp = useSearchParams();
  const planId = sp.get("planId") || "";
  const refFromUrl = sp.get("payment_ref") || "";
  const { user, refreshSession } = useAuth();

  const [plan, setPlan] = useState<SubscriptionPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [method, setMethod] = useState<Method>("UPI");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  const [pendingTx, setPendingTx] = useState<PaymentTransaction | null>(null);
  const [confirmedReceipt, setConfirmedReceipt] = useState<{
    receiptNumber: string;
    paymentReference: string;
    amount: number;
    planName: string;
    endDate: string;
  } | null>(null);

  useEffect(() => {
    subscriptionService
      .getPublicPlans()
      .then((d) => {
        const list = d.plans || [];
        setPlan(list.find((p) => p.id === planId) || list[0] || null);
      })
      .catch(() => setPlan(null))
      .finally(() => setLoading(false));
  }, [planId]);

  // If redirected back from gateway callback with ?payment_ref=..., verify status with backend
  useEffect(() => {
    if (!refFromUrl) return;
    setProcessing(true);
    paymentService
      .checkStatus(refFromUrl)
      .then(async (res) => {
        if (res.transaction.status === "SUCCESS" && res.subscription) {
          await refreshSession();
          setConfirmedReceipt({
            receiptNumber:
              res.transaction.receiptNumber || res.transaction.paymentReference,
            paymentReference: res.transaction.paymentReference,
            amount: res.transaction.amount,
            planName: res.transaction.plan.name,
            endDate: res.subscription.endDate,
          });
        } else if (res.transaction.status === "FAILED") {
          setError(
            res.transaction.failureReason ||
              "Payment failed or was cancelled at the payment gateway."
          );
        } else {
          setPendingTx(res.transaction);
        }
      })
      .catch((err) => setError(extractApiError(err, "Could not confirm payment status.")))
      .finally(() => setProcessing(false));
  }, [refFromUrl, refreshSession]);

  async function initiateGatewayCheckout() {
    if (!plan) return;
    setError("");
    setProcessing(true);
    try {
      const res = await paymentService.initiateOrder({
        planId: plan.id,
        paymentMethod: method,
      });

      // If the Django backend provides a hosted payment gateway checkout URL, redirect to it
      if (res.checkoutUrl || res.transaction.checkoutUrl) {
        window.location.href = (res.checkoutUrl || res.transaction.checkoutUrl)!;
        return;
      }

      // Otherwise store backend-generated order reference and let user confirm/check gateway status
      setPendingTx(res.transaction);
    } catch (err) {
      setError(extractApiError(err, "Unable to initiate payment order."));
    } finally {
      setProcessing(false);
    }
  }

  async function confirmStatusWithBackend() {
    if (!pendingTx) return;
    setError("");
    setProcessing(true);
    try {
      const res = await paymentService.checkStatus(pendingTx.paymentReference);
      if (res.transaction.status === "SUCCESS" && res.subscription) {
        await refreshSession();
        setConfirmedReceipt({
          receiptNumber:
            res.transaction.receiptNumber || res.transaction.paymentReference,
          paymentReference: res.transaction.paymentReference,
          amount: res.transaction.amount,
          planName: res.transaction.plan.name,
          endDate: res.subscription.endDate,
        });
        setPendingTx(null);
      } else if (res.transaction.status === "FAILED") {
        setError(res.transaction.failureReason || "Gateway reported payment failure.");
        setPendingTx(null);
      } else {
        setPendingTx(res.transaction);
      }
    } catch (err) {
      setError(extractApiError(err, "Unable to verify payment status with backend."));
    } finally {
      setProcessing(false);
    }
  }

  if (loading) {
    return <div className="p-12 text-center text-sm text-[#77827C]">Loading checkout...</div>;
  }

  if (!plan) {
    return (
      <div className="p-12 text-center">
        <p className="text-sm text-[#77827C]">Plan not found.</p>
        <Link href="/plans" className="mt-3 inline-block font-bold text-[#126B46]">
          Return to Plans →
        </Link>
      </div>
    );
  }

  if (confirmedReceipt) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <div className="rounded-3xl border border-[#198754]/30 bg-white p-8 shadow-sm">
          <div className="text-center mb-6">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8F4EE] text-[#126B46]">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h1 className="text-2xl font-extrabold text-[#103C2E]">
              Payment Confirmed &amp; Plan Active
            </h1>
            <p className="mt-1 text-xs text-[#77827C]">
              Receipt #{confirmedReceipt.receiptNumber}
            </p>
          </div>

          <div className="rounded-2xl bg-[#F5F8F6] p-5 space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-[#77827C]">Plan Activated</span>
              <strong className="text-[#24352D]">{confirmedReceipt.planName}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[#77827C]">Amount Paid</span>
              <strong className="text-[#126B46]">
                {formatINR(confirmedReceipt.amount)}
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[#77827C]">Payment Reference</span>
              <span className="font-mono text-[#24352D]">
                {confirmedReceipt.paymentReference}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#77827C]">Active Until</span>
              <strong className="text-[#24352D]">
                {formatDate(confirmedReceipt.endDate)}
              </strong>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E1E9E4] px-4 py-2.5 text-xs font-bold text-[#24352D] hover:bg-[#F5F8F6]"
            >
              <Printer className="h-4 w-4" />
              Print Receipt
            </button>
            <Link
              href={
                user?.role === "EMPLOYER"
                  ? "/dashboard/employer/plan"
                  : "/dashboard/job-seeker/plan"
              }
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#126B46] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#103C2E]"
            >
              Go to My Plan
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#103C2E]">
          Subscription Checkout
        </h1>
        <p className="mt-1 text-sm text-[#77827C]">
          Card and payment details are handled exclusively by the backend payment gateway.
        </p>
      </div>

      {!user ? (
        <div className="rounded-3xl border border-[#E1E9E4] bg-white p-8 text-center space-y-4">
          <p className="text-sm font-semibold text-[#24352D]">
            Please log in or register before purchasing{" "}
            <strong>{plan.name}</strong>.
          </p>
          <div className="flex justify-center gap-3">
            <Link
              href={`/login?redirect=/checkout?planId=${plan.id}`}
              className="rounded-xl bg-[#126B46] px-5 py-2.5 text-sm font-bold text-white"
            >
              Login to Continue
            </Link>
            <Link
              href={`/register?role=${plan.targetRole}`}
              className="rounded-xl border border-[#E1E9E4] px-5 py-2.5 text-sm font-bold text-[#24352D]"
            >
              Register
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Payment Gateway Initiation */}
          <div className="lg:col-span-7 rounded-3xl border border-[#E1E9E4] bg-white p-6 sm:p-8 shadow-xs space-y-6">
            <h2 className="text-lg font-extrabold text-[#103C2E]">
              Select Payment Method
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(
                [
                  { key: "UPI", label: "UPI", icon: Smartphone },
                  { key: "CARD", label: "Card", icon: CreditCard },
                  { key: "NET_BANKING", label: "Net Banking", icon: Landmark },
                  { key: "WALLET", label: "Wallet", icon: Wallet },
                ] as const
              ).map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => {
                      setMethod(m.key);
                      setError("");
                    }}
                    className={`flex flex-col items-center gap-2 rounded-2xl border p-3.5 text-xs font-bold transition ${
                      method === m.key
                        ? "border-[#126B46] bg-[#E8F4EE] text-[#126B46]"
                        : "border-[#E1E9E4] bg-[#F5F8F6]/50 text-[#24352D] hover:bg-white"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    {m.label}
                  </button>
                );
              })}
            </div>

            {pendingTx ? (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 space-y-3 text-xs">
                <div className="flex items-center gap-2 font-bold text-amber-900">
                  <Clock className="h-4 w-4" />
                  <span>Payment Order Created — Awaiting Gateway Confirmation</span>
                </div>
                <p className="text-amber-800">
                  Order ID: <strong className="font-mono">{pendingTx.gatewayOrderId}</strong> • Reference:{" "}
                  <strong className="font-mono">{pendingTx.paymentReference}</strong>
                </p>
                <p className="text-amber-800">
                  Status: <strong>{pendingTx.status}</strong>. Plans activate only
                  once the backend confirms payment completion.
                </p>
                <button
                  type="button"
                  disabled={processing}
                  onClick={confirmStatusWithBackend}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#126B46] px-4 py-2 font-bold text-white"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  {processing ? "Checking Status..." : "Refresh Payment Status"}
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={processing}
                onClick={initiateGatewayCheckout}
                className="w-full rounded-xl bg-[#126B46] py-3.5 text-sm font-bold text-white shadow-sm hover:bg-[#103C2E] disabled:opacity-60"
              >
                {processing
                  ? "Creating Payment Order..."
                  : `Continue to Payment (${formatINR(plan.price)})`}
              </button>
            )}

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
                <XCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex items-center gap-2 text-xs text-[#77827C]">
              <ShieldCheck className="h-4 w-4 text-[#198754] shrink-0" />
              <span>
                No card or banking credentials are stored or processed in the
                frontend. Subscriptions activate only after backend verification.
              </span>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs space-y-5">
              <h2 className="text-lg font-extrabold text-[#103C2E]">
                Order Summary
              </h2>
              <div className="space-y-2.5 text-sm border-b border-[#E1E9E4] pb-4">
                <div className="flex justify-between">
                  <span className="text-[#77827C]">Selected Plan</span>
                  <strong className="text-[#24352D]">{plan.name}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#77827C]">User Type</span>
                  <strong className="text-[#24352D]">
                    {plan.targetRole === "EMPLOYER" ? "Employer" : "Job Seeker"}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#77827C]">Duration</span>
                  <strong className="text-[#24352D]">{plan.durationLabel}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#77827C]">Price</span>
                  <strong className="text-[#24352D]">{formatINR(plan.price)}</strong>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#77827C] mb-2.5">
                  Plan Benefits
                </p>
                <ul className="space-y-2">
                  {plan.features.map((f) => (
                    <li
                      key={f}
                      className="flex items-center gap-2 text-xs font-semibold text-[#24352D]"
                    >
                      <CheckCircle2 className="h-4 w-4 text-[#198754]" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-[#E1E9E4] pt-4 flex items-center justify-between">
                <span className="text-sm font-bold text-[#24352D]">
                  Total Amount
                </span>
                <span className="text-2xl font-extrabold text-[#126B46]">
                  {formatINR(plan.price)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8F6]">
      <PublicNavbar />
      <main className="flex-1">
        <Suspense fallback={<div className="p-10 text-center text-sm">Loading...</div>}>
          <CheckoutContent />
        </Suspense>
      </main>
      <PublicFooter />
    </div>
  );
}
