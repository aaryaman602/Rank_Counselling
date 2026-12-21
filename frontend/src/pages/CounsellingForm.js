import React, { useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const API_BASE = (
  process.env.REACT_APP_BACKEND_URL || "http://localhost:8001"
).replace(/\/$/, "");

function CounsellingForm() {
  const navigate = useNavigate();
  const { exam } = useParams();

  const [form, setForm] = useState({
    rank: "",
    interest_group: "CSE",
    branch_priority: 80,
    campus_priority: 60,
    fee_sensitivity: 50,
    risk_appetite: "Balanced",
    strict_branch: false
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]:
        type === "checkbox"
          ? checked
          : type === "range"
          ? Number(value)
          : value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const rankNumber = Number(form.rank);

    if (
      !Number.isInteger(rankNumber) ||
      rankNumber < 1 ||
      rankNumber > 10000000
    ) {
      setError("Please enter a valid rank between 1 and 10,000,000.");
      return;
    }

    const payload = {
      ...form,
      rank: rankNumber
    };

    setLoading(true);

    try {
      const response = await axios.post(
        `${API_BASE}/api/recommend`,
        payload
      );

      sessionStorage.setItem(
        "counsellingResults",
        JSON.stringify(response.data)
      );

      navigate("/results", {
        state: {
          result: response.data,
          exam
        }
      });
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to generate recommendations. Please check that the backend is running."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 dark:bg-gray-950">
      <Navbar />

      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-12">
        <p className="mb-2 font-semibold uppercase tracking-wide text-indigo-600">
          Step 2 · {exam}
        </p>

        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Tell us your preferences
        </h1>

        <p className="mt-3 text-gray-600 dark:text-gray-300">
          Enter your rank and choose what matters most to you.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-7 rounded-xl border bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900"
        >
          <div>
            <label
              htmlFor="rank"
              className="mb-2 block font-semibold text-gray-800 dark:text-gray-200"
            >
              Your entrance exam rank
            </label>

            <input
              id="rank"
              name="rank"
              type="number"
              min="1"
              max="10000000"
              step="1"
              required
              value={form.rank}
              onChange={handleChange}
              placeholder="Enter your rank"
              className="w-full rounded-lg border px-4 py-3 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="interest_group"
              className="mb-2 block font-semibold text-gray-800 dark:text-gray-200"
            >
              Preferred area of study
            </label>

            <select
              id="interest_group"
              name="interest_group"
              value={form.interest_group}
              onChange={handleChange}
              className="w-full rounded-lg border px-4 py-3 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              <option value="CSE">Computer Science (CSE)</option>
              <option value="Circuital">Circuital branches</option>
              <option value="Core">Core engineering</option>
              <option value="Biotech">Biotechnology</option>
            </select>
          </div>

          <div className="space-y-6">
            <h2 className="font-semibold text-gray-900 dark:text-white">
              Set your priorities
            </h2>

            {[
              {
                name: "branch_priority",
                label: "Branch preference",
                description: "How important is your preferred branch?"
              },
              {
                name: "campus_priority",
                label: "Campus preference",
                description: "How important is your preferred campus?"
              },
              {
                name: "fee_sensitivity",
                label: "Fee sensitivity",
                description: "How important is keeping annual fees lower?"
              }
            ].map((item) => (
              <div key={item.name}>
                <div className="mb-2 flex justify-between gap-3">
                  <label
                    htmlFor={item.name}
                    className="font-medium text-gray-800 dark:text-gray-200"
                  >
                    {item.label}
                  </label>
                  <span className="font-semibold text-indigo-600">
                    {form[item.name]}/100
                  </span>
                </div>

                <input
                  id={item.name}
                  name={item.name}
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={form[item.name]}
                  onChange={handleChange}
                  className="w-full accent-indigo-600"
                />

                <p className="mt-1 text-xs text-gray-500">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          <div>
            <label
              htmlFor="risk_appetite"
              className="mb-2 block font-semibold text-gray-800 dark:text-gray-200"
            >
              Admission risk preference
            </label>

            <select
              id="risk_appetite"
              name="risk_appetite"
              value={form.risk_appetite}
              onChange={handleChange}
              className="w-full rounded-lg border px-4 py-3 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              <option value="Conservative">
                Conservative – focus on safer options
              </option>
              <option value="Balanced">
                Balanced – mix of risk levels
              </option>
              <option value="Aggressive">
                Aggressive – include ambitious options
              </option>
            </select>
          </div>

          <label className="flex items-start gap-3 text-sm text-gray-700 dark:text-gray-300">
            <input
              type="checkbox"
              name="strict_branch"
              checked={form.strict_branch}
              onChange={handleChange}
              className="mt-1 accent-indigo-600"
            />
            <span>
              Apply strict branch preference. Reduce the score of options with
              low affinity to my selected study area.
            </span>
          </label>

          {error && (
            <p className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-gray-400"
          >
            {loading ? "Generating recommendations..." : "Generate recommendations"}
          </button>
        </form>
      </main>

      <Footer />
    </div>
  );
}

export default CounsellingForm;
