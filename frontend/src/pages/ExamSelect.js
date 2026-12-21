import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { ArrowRight, BookOpen } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const API_BASE = (
  process.env.REACT_APP_BACKEND_URL || "http://localhost:8001"
).replace(/\/$/, "");

function ExamSelect() {
  const navigate = useNavigate();
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchExams() {
      try {
        const response = await axios.get(`${API_BASE}/api/exams`);
        setExams(response.data);
      } catch (err) {
        setError(
          "The exam service is not connected yet. Please check the backend setup."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchExams();
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 dark:bg-gray-950">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
        <p className="mb-2 font-semibold uppercase tracking-wide text-indigo-600">
          Step 1
        </p>

        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Select your entrance exam
        </h1>

        <p className="mt-3 text-gray-600 dark:text-gray-300">
          Choose an exam to see the counselling options currently supported
          by the engine.
        </p>

        {loading && (
          <p className="mt-8 text-gray-600 dark:text-gray-300">
            Loading available exams...
          </p>
        )}

        {error && (
          <p className="mt-8 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800">
            {error}
          </p>
        )}

        {!loading && !error && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {exams.map((exam) => (
              <div
                key={exam.code}
                className="rounded-xl border bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900"
              >
                <div className="mb-4 flex items-center justify-between">
                  <BookOpen className="text-indigo-600" size={28} />
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      exam.enabled
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {exam.enabled ? "Available" : "Coming later"}
                  </span>
                </div>

                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  {exam.name}
                </h2>

                <p className="mt-2 min-h-12 text-sm text-gray-600 dark:text-gray-300">
                  {exam.description}
                </p>

                <button
                  type="button"
                  disabled={!exam.enabled}
                  onClick={() => navigate(`/counselling/${exam.code}`)}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-gray-400"
                >
                  {exam.enabled ? "Select exam" : "Not available"}
                  {exam.enabled && <ArrowRight size={17} />}
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default ExamSelect;
