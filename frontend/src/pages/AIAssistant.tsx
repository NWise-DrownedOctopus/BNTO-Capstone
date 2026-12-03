import { useEffect, useRef, useState } from "react";
import {
  generateBudget,
  type BudgetResponse,
} from "../api/budget";
type GenerationStatus = "idle" | "loading" | "complete" | "error";

const mockRecommendations = [
  {
    title: "Reduce dining expenses",
    description:
      "Reducing restaurant spending by approximately $100 per month could help increase your savings.",
  },
  {
    title: "Build an emergency fund",
    description:
      "Consider setting aside at least $500 each month toward an emergency fund.",
  },
  {
    title: "Review recurring subscriptions",
    description:
      "Look for subscriptions you rarely use and consider canceling them.",
  },
];

export default function AIAssistant() {
  
  const [status, setStatus] = useState<GenerationStatus>("idle");
  const [budgetResponse, setBudgetResponse] =
    useState<BudgetResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const reportHeadingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (status === "complete") {
      reportHeadingRef.current?.focus();
    }
  }, [status]);

  async function handleGenerateBudget() {
    if (status === "loading") return;

    setStatus("loading");
    setBudgetResponse(null);
    setErrorMessage(null);

    try {
      const result = await generateBudget();

      setBudgetResponse(result);
      setStatus("complete");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred.",
      );
      setStatus("error");
    }
}


  return (
    <div className="space-y-6">
      <header className="mb-7">
        <p className="text-sm font-semibold text-slate-500">
          Intelligent budgeting
        </p>

        <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
          AI Budget Planner
        </h1>

        <p className="mt-2 text-slate-600">
          Generate a personalized budget based on your financial activity
          and discover opportunities to improve your spending habits.
        </p>
      </header>

      {/* Budget generator */}
      <section
        aria-labelledby="budget-generator-heading"
        className="rounded-2xl border border-slate-300 bg-white p-6 sm:p-8"
      >
        <h2
          id="budget-generator-heading"
          className="text-xl font-bold text-slate-900"
        >
          Create Your AI Budget
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-600">
          Our AI budgeting assistant will analyze your financial activity
          and suggest a personalized monthly budget.
        </p>

        <button
          type="button"
          onClick={handleGenerateBudget}
          disabled={status === "loading"}
          aria-busy={status === "loading"}
          className="mt-6 rounded-lg bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {status === "loading"
            ? "Generating your budget..."
            : status === "complete"
              ? "Regenerate AI Budget"
              : "Generate AI Budget"}
        </button>

        <p className="mt-3 text-xs text-slate-500">
          Your budget is generated using transactions from the last 30 days.
        </p>
      </section>

      {/* Loading indicator */}
      {status === "loading" && (
        <section
          className="mt-6 rounded-2xl border border-slate-300 bg-white p-6"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          <div className="flex items-center gap-3">
            <div
              className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900 motion-reduce:animate-none"
              aria-hidden="true"
            />

            <p className="text-sm font-semibold text-slate-700">
              Analyzing your spending and preparing recommendations...
            </p>
          </div>
        </section>
      )}
      {status === "error" && errorMessage && (
        <section
          className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6"
          role="alert"
        >
          <h2 className="font-semibold text-red-800">
            Unable to generate your budget
          </h2>

          <p className="mt-2 text-sm text-red-700">
            {errorMessage}
          </p>
        </section>
      )}
      {/* Generated budget */}
      {status === "complete" && budgetResponse && (
        <section
          aria-labelledby="generated-budget-heading"
          className="mt-6 space-y-6"
        >
          {/* Report heading */}
          <div className="rounded-2xl border border-slate-300 bg-white p-6">
            <div className="flex flex-wrap items-center gap-3">
              <h2
                id="generated-budget-heading"
                ref={reportHeadingRef}
                tabIndex={-1}
                className="text-2xl font-bold text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-900"
              >
                Your AI-Generated Budget
              </h2>

                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                  Last {budgetResponse.periodDays} days
                </span>
            </div>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              This analysis is based on your recorded financial activity
              over the last {budgetResponse.periodDays} days.
            </p>
          </div>

          {/* Financial overview */}
          <section
            aria-label="Financial overview"
            className="grid gap-4 sm:grid-cols-3"
          >
            {([
              ["Income", budgetResponse.totalIncome],
              ["Expenses", budgetResponse.totalExpenses],
              ["Remaining income", budgetResponse.remainingIncome],
            ] as [string, number][]).map(([label, amount]) => (
              <article
                key={label}
                className="rounded-2xl border border-slate-300 bg-white p-5"
              >
                <h3 className="text-sm font-semibold text-slate-500">
                  {label}
                </h3>

                <p className="mt-3 text-2xl font-bold text-slate-900">
                    {amount.toLocaleString("en-US", {
                      style: "currency",
                      currency: "USD",
                    })}                
                          </p>
                </article>
            ))}
            </section>

            {/* Budget categories */}
          <section
            aria-labelledby="spending-by-category-heading"
            className="rounded-2xl border border-slate-300 bg-white p-6"
          >
            <h3
              id="spending-by-category-heading"
              className="text-lg font-bold text-slate-900"
            >
              Spending by Category
            </h3>

            <p className="mt-1 text-sm text-slate-500">
                Your recorded expenses over the last {budgetResponse.periodDays} days.
            </p>

            <ul className="mt-6 space-y-5">
              {Object.entries(budgetResponse.expensesByCategory).map(
                ([name, amount]) => {
                  const percentage =
                    budgetResponse.totalExpenses > 0
                      ? (amount / budgetResponse.totalExpenses) * 100
                      : 0;

                  return (
                    <li key={name}>
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-semibold text-slate-800">
                            {name}
                        </span>
                      </div>

                    <span className="text-sm font-bold text-slate-900">
                      {amount.toLocaleString("en-US", {
                        style: "currency",
                        currency: "USD",
                      })}
                    </span>
                  </div>

                  <div
                    className="h-2 overflow-hidden rounded-full bg-slate-100"
                    role="meter"
                    aria-label={`${name} as a percentage of total expenses`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Number(Math.max(0, Math.min(100, percentage)).toFixed(1))}
                    aria-valuetext={`${percentage.toFixed(1)} percent of total expenses`}
                  >
                    <div
                      className="h-full rounded-full bg-slate-800"
                      style={{ width: `${Math.max(0, Math.min(100, percentage))}%` }}
                      aria-hidden="true"
                    />
                  
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* AI recommendations */}
          <section
            aria-labelledby="ai-recommendations-heading"
            className="rounded-2xl border border-slate-300 bg-white p-6"
          >
            <h3
              id="ai-recommendations-heading"
              className="text-lg font-bold text-slate-900"
            >
              AI Recommendations
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Suggested ways to improve your financial habits.
            </p>

            <ol className="mt-6 grid gap-4">
              {mockRecommendations.map((recommendation, index) => (
                <li key={recommendation.title}>
                  <article className="flex gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5">
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-sm font-bold text-white"
                      aria-hidden="true"
                    >
                      {index + 1}
                    </div>

                    <div>
                      <h4 className="font-semibold text-slate-900">
                        {recommendation.title}
                      </h4>

                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        {recommendation.description}
                      </p>
                    </div>
                  </article>
                </li>
              ))}
            </ol>
          </section>
        </section>
      )}
    </div>
  );
}