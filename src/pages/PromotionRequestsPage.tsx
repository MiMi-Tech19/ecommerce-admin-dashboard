import { useState } from "react";
import {
  Send,
  Clock,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  RefreshCw,
  UserRound,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  useMyPromotionRequests,
  usePromotionRequests,
  useSubmitPromotionRequest,
  useReviewPromotionRequest,
} from "../hooks/usePromotionRequests";
import type {
  PromotionRequest,
  PromotionRequestStatus,
} from "../services/promotionRequests";

function formatDate(date: string): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

function StatusBadge({ status }: { status: PromotionRequestStatus }) {
  const styles: Record<PromotionRequestStatus, string> = {
    PENDING: "bg-amber-100 text-amber-700",
    APPROVED: "bg-emerald-100 text-emerald-700",
    REJECTED: "bg-red-100 text-red-700",
  };

  const labels: Record<PromotionRequestStatus, string> = {
    PENDING: "Pending review",
    APPROVED: "Approved",
    REJECTED: "Rejected",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

function ErrorMessage({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
    >
      {message}
    </div>
  );
}

function LoadingMessage() {
  return (
    <div className="p-8 text-center text-sm text-slate-500">
      Loading promotion requests...
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="p-8 text-center">
      <ShieldCheck className="mx-auto mb-3 text-slate-300" size={36} />
      <p className="text-sm text-slate-500">{message}</p>
    </div>
  );
}

function RequestHistoryCard({ request }: { request: PromotionRequest }) {
  return (
    <article className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <StatusBadge status={request.status} />
        <span className="text-xs text-slate-500">
          {formatDate(request.createdAt)}
        </span>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-slate-900">
          Promotion to Administrator
        </h3>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
          {request.reason}
        </p>
      </div>

      {request.reviewedAt && (
        <div className="border-t border-slate-100 pt-3">
          <p className="text-xs text-slate-500">
            Reviewed on {formatDate(request.reviewedAt)}
          </p>

          {request.reviewer && (
            <p className="mt-1 text-sm text-slate-600">
              Reviewed by {request.reviewer.name}
            </p>
          )}

          {request.reviewNote && (
            <p className="mt-2 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
              <span className="font-semibold">Admin feedback:</span>{" "}
              {request.reviewNote}
            </p>
          )}
        </div>
      )}
    </article>
  );
}

function StaffPromotionView() {
  const [reason, setReason] = useState("");

  const {
    data: requests = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useMyPromotionRequests();

  const submitRequest = useSubmitPromotionRequest();

  const hasPendingRequest = requests.some(
    (request) => request.status === "PENDING",
  );

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (reason.trim().length < 10 || hasPendingRequest) {
      return;
    }

    submitRequest.reset();

    submitRequest.mutate(reason.trim(), {
      onSuccess: () => {
        setReason("");
      },
    });
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-blue-200 bg-blue-50 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-blue-100 p-2 text-blue-700">
            <ShieldCheck size={22} />
          </div>

          <div>
            <h2 className="font-semibold text-blue-900">
              Request Administrator Promotion
            </h2>
            <p className="mt-1 text-sm leading-6 text-blue-800">
              Submit a request explaining why you would like to become an
              administrator. An existing administrator will review your request.
            </p>
          </div>
        </div>

        {hasPendingRequest ? (
          <div className="mt-5 rounded-lg border border-amber-200 bg-white p-4">
            <div className="flex items-center gap-2 text-amber-700">
              <Clock size={18} />
              <span className="text-sm font-semibold">
                Your request is awaiting review.
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              You can submit another request once the existing request has been
              approved or rejected.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-3">
            <label
              htmlFor="promotion-reason"
              className="block text-sm font-medium text-blue-900"
            >
              Why should you be promoted?
            </label>

            <textarea
              id="promotion-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Explain your experience, responsibilities and reasons for requesting administrator access..."
              maxLength={1000}
              minLength={10}
              required
              rows={5}
              className="w-full resize-y rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                {reason.length}/1000 characters
              </span>

              <button
                type="submit"
                disabled={reason.trim().length < 10 || submitRequest.isPending}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send size={15} />
                {submitRequest.isPending ? "Submitting..." : "Submit Request"}
              </button>
            </div>
          </form>
        )}
      </section>

      {submitRequest.isSuccess && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          Your promotion request has been submitted successfully.
        </div>
      )}

      {submitRequest.isError && (
        <ErrorMessage
          message={
            submitRequest.error instanceof Error
              ? submitRequest.error.message
              : "Unable to submit your request. Please try again."
          }
        />
      )}

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            My Request History
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Track the progress of your promotion requests.
          </p>
        </div>

        {isLoading && <LoadingMessage />}

        {isError && (
          <div className="space-y-3">
            <ErrorMessage
              message={
                error instanceof Error
                  ? error.message
                  : "Unable to load your request history."
              }
            />
            <button
              type="button"
              onClick={() => void refetch()}
              disabled={isFetching}
              className="text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              {isFetching ? "Retrying..." : "Try again"}
            </button>
          </div>
        )}

        {!isLoading && !isError && requests.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-white">
            <EmptyState message="You haven't submitted any promotion requests yet." />
          </div>
        )}

        {!isLoading && !isError && requests.length > 0 && (
          <div className="space-y-4">
            {requests.map((request) => (
              <RequestHistoryCard key={request.id} request={request} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function AdminPromotionView() {
  const {
    data: requests = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = usePromotionRequests();

  const reviewRequest = useReviewPromotionRequest();
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});

  const pendingRequests = requests.filter(
    (request) => request.status === "PENDING",
  );

  const reviewedRequests = requests.filter(
    (request) => request.status !== "PENDING",
  );

  const sortedRequests = [...pendingRequests, ...reviewedRequests];

  const handleReview = (
    request: PromotionRequest,
    status: "APPROVED" | "REJECTED",
  ) => {
    reviewRequest.reset();

    reviewRequest.mutate({
      id: request.id,
      input: {
        status,
        reviewNote: reviewNotes[request.id]?.trim() || undefined,
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Total Requests</p>
            <UserRound size={20} className="text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {requests.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Pending</p>
            <Clock size={20} className="text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {pendingRequests.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Reviewed</p>
            <CheckCircle2 size={20} className="text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {reviewedRequests.length}
          </p>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5">
          <div>
            <h2 className="font-semibold text-slate-900">Promotion Requests</h2>
            <p className="mt-1 text-sm text-slate-500">
              Review staff requests and manage administrator promotions.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            aria-label="Refresh promotion requests"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={15} className={isFetching ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {isLoading && <LoadingMessage />}

        {isError && (
          <div className="space-y-3 p-5">
            <ErrorMessage
              message={
                error instanceof Error
                  ? error.message
                  : "Unable to load promotion requests."
              }
            />
            <button
              type="button"
              onClick={() => void refetch()}
              disabled={isFetching}
              className="text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              Try again
            </button>
          </div>
        )}

        {reviewRequest.isError && (
          <div className="p-5 pb-0">
            <ErrorMessage
              message={
                reviewRequest.error instanceof Error
                  ? reviewRequest.error.message
                  : "Unable to review this request."
              }
            />
          </div>
        )}

        {!isLoading && !isError && requests.length === 0 && (
          <EmptyState message="There are no promotion requests at the moment." />
        )}

        {!isLoading && !isError && requests.length > 0 && (
          <div className="divide-y divide-slate-100">
            {sortedRequests.map((request) => {
              const isPending = request.status === "PENDING";

              const isReviewingThisRequest =
                reviewRequest.isPending &&
                reviewRequest.variables?.id === request.id;

              return (
                <article key={request.id} className="space-y-4 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-slate-900">
                        {request.requester?.name ?? "Unknown user"}
                      </h3>
                      <p className="mt-1 break-all text-sm text-slate-500">
                        {request.requester?.email}
                      </p>
                    </div>

                    <StatusBadge status={request.status} />
                  </div>

                  <div className="rounded-lg bg-slate-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Reason for promotion
                    </p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                      {request.reason}
                    </p>
                  </div>

                  <p className="text-xs text-slate-500">
                    Submitted {formatDate(request.createdAt)}
                  </p>

                  {isPending ? (
                    <div className="space-y-3 border-t border-slate-100 pt-4">
                      <div>
                        <label
                          htmlFor={`review-note-${request.id}`}
                          className="mb-2 block text-sm font-medium text-slate-700"
                        >
                          Review note (optional)
                        </label>

                        <textarea
                          id={`review-note-${request.id}`}
                          rows={2}
                          maxLength={1000}
                          value={reviewNotes[request.id] ?? ""}
                          onChange={(event) =>
                            setReviewNotes((previous) => ({
                              ...previous,
                              [request.id]: event.target.value,
                            }))
                          }
                          placeholder="Add feedback for the staff member..."
                          className="w-full resize-y rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          disabled={reviewRequest.isPending}
                          onClick={() => handleReview(request, "APPROVED")}
                          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <CheckCircle2 size={16} />
                          {isReviewingThisRequest &&
                          reviewRequest.variables?.input.status === "APPROVED"
                            ? "Approving..."
                            : "Approve"}
                        </button>

                        <button
                          type="button"
                          disabled={reviewRequest.isPending}
                          onClick={() => handleReview(request, "REJECTED")}
                          className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <XCircle size={16} />
                          {isReviewingThisRequest &&
                          reviewRequest.variables?.input.status === "REJECTED"
                            ? "Rejecting..."
                            : "Reject"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="border-t border-slate-100 pt-3">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        {request.status === "APPROVED" ? (
                          <CheckCircle2
                            size={16}
                            className="text-emerald-600"
                          />
                        ) : (
                          <XCircle size={16} className="text-red-600" />
                        )}

                        <span>
                          {request.status === "APPROVED"
                            ? "Promotion approved"
                            : "Promotion rejected"}
                        </span>
                      </div>

                      {request.reviewer && (
                        <p className="mt-1 text-xs text-slate-500">
                          Reviewed by {request.reviewer.name}
                        </p>
                      )}

                      {request.reviewNote && (
                        <p className="mt-2 text-sm text-slate-600">
                          <span className="font-semibold">Review note:</span>{" "}
                          {request.reviewNote}
                        </p>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export function PromotionRequestsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Promotion Requests
        </h1>
        <p className="mt-2 text-slate-600">
          {isAdmin
            ? "Review staff promotion requests and manage administrator approvals."
            : "Request administrator access and track your promotion history."}
        </p>
      </div>

      {isAdmin ? <AdminPromotionView /> : <StaffPromotionView />}
    </section>
  );
}
