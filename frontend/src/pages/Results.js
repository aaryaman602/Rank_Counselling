import React, { useState } from "react";
import { Link, useLocation, Navigate } from "react-router-dom";
import {
  ArrowLeft,
  Download,
  GraduationCap,
  TrendingUp
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { cn } from "../lib/utils";
import { exportResultsToPDF } from "../lib/pdfExport";

const riskStyles = {
  Safe: "bg-green-100 text-green-800",
  Moderate: "bg-yellow-100 text-yellow-800",
  Risky: "bg-orange-100 text-orange-800",
  Dream: "bg-red-100 text-red-800"
};

function formatFee(value) {
  if (value === undefined || value === null) return "Not available";

  return `₹${Number(value).toLocaleString("en-IN")}`;
}

function Results() {
  const location = useLocation();
  const [exporting, setExporting] = useState(false);

  let savedResult = null;

  try {
    const stored = sessionStorage.getItem("counsellingResults");
    savedResult = stored ? JSON.parse(stored) : null;
  } catch {
    savedResult = null;
  }

  const result = location.state?.result || savedResult;
  const exam = location.state?.exam || "VITEEE";

  if (!result || !Array.isArray(result.recommendations)) {
    return <Navigate to="/exams" replace />;
  }

  const recommendations = result.recommendations;
  const input = result.input_echo || {};

  function handleExport() {
    try {
      setExporting(true);
      exportResultsToPDF(result, exam);
    } catch (error) {
      window.alert("Unable to create the PDF. Please try again.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 dark:bg-gray-950">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10">
        <Link
          to={`/counselling/${exam}`}
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
        >
          <ArrowLeft size={17} />
          Back to preferences
        </Link>

        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <p className="font-semibold uppercase tracking-wide text-indigo-600">
              Your counselling results
            </p>

            <h1 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
              Recommended college options
            </h1>

            <p className="mt-2 text-gray-600 dark:text-gray-300">
              Exam: {exam} · Rank: {input.rank ?? "Not available"}
            </p>
          </div>

          <button
            type="button"
            onClick={handleExport}
            disabled={exporting || recommendations.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Download size={18} />
            {exporting ? "Preparing PDF..." : "Download PDF"}
          </button>
        </div>

        <section className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center gap-3">
              <GraduationCap className="text-indigo-600" size={28} />
              <div>
                <p className="text-sm text-gray-500">Options evaluated</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {result.total_options_evaluated ?? recommendations.length}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center gap-3">
              <TrendingUp className="text-indigo-600" size={28} />
              <div>
                <p className="text-sm text-gray-500">Recommendations shown</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {recommendations.length}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-9">
          <h2 className="mb-4 text-xl font-bold text-gray-900 dark:text-white">
            Your top recommendations
          </h2>

          {recommendations.length === 0 ? (
            <div className="rounded-xl border bg-white p-8 text-center dark:border-gray-800 dark:bg-gray-900">
              <p className="font-semibold text-gray-800 dark:text-white">
                No recommendations found.
              </p>
              <p className="mt-2 text-sm text-gray-500">
                Try changing your preferences or risk appetite.
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {recommendations.map((item, index) => (
                <article
                  key={`${item.campus}-${item.branch}-${item.category}-${index}`}
                  className="rounded-xl border bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
                >
                  <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-indigo-100 px-3 py-1 text-sm font-bold text-indigo-800">
                          #{item.rank_position ?? index + 1}
                        </span>

                        <span
                          className={cn(
                            "rounded-full px-3 py-1 text-xs font-semibold",
                            riskStyles[item.risk] ||
                              "bg-gray-100 text-gray-700"
                          )}
                        >
                          {item.risk || "Unclassified"}
                        </span>
                      </div>

                      <h3 className="mt-3 text-xl font-bold text-gray-900 dark:text-white">
                        {item.branch}
                      </h3>

                      <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                        {item.campus} Campus · Category {item.category}
                      </p>
                    </div>

                    <div className="rounded-lg bg-indigo-50 px-5 py-3 dark:bg-indigo-950">
                      <p className="text-xs text-indigo-700 dark:text-indigo-300">
                        Final score
                      </p>
                      <p className="text-2xl font-bold text-indigo-800 dark:text-indigo-200">
                        {item.final_score ?? "—"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-4 border-t pt-4 dark:border-gray-700 md:grid-cols-4">
                    <div>
                      <p className="text-xs text-gray-500">Average cutoff</p>
                      <p className="mt-1 font-semibold text-gray-900 dark:text-white">
                        {item.avg_cutoff?.toLocaleString("en-IN") ?? "—"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Cutoff range</p>
                      <p className="mt-1 font-semibold text-gray-900 dark:text-white">
                        {item.min_cutoff?.toLocaleString("en-IN") ?? "—"}
                        {" – "}
                        {item.max_cutoff?.toLocaleString("en-IN") ?? "—"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Annual fee</p>
                      <p className="mt-1 font-semibold text-gray-900 dark:text-white">
                        {formatFee(item.annual_fee)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Years available</p>
                      <p className="mt-1 font-semibold text-gray-900 dark:text-white">
                        {item.years_available?.join(", ") || "—"}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <p className="mt-8 rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
          These recommendations are indicative estimates based on the
          historical cutoff data available in this application. They do not
          guarantee admission. Verify current counselling rules, fees and
          cutoffs with the official institution.
        </p>
      </main>

      <Footer />
    </div>
  );
}

export default Results;
