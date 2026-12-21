import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, GraduationCap, Target, BarChart3 } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function Home() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />

      <main>
        <section className="mx-auto max-w-7xl px-6 py-20 text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-200">
            <GraduationCap size={34} />
          </div>

          <p className="mb-4 font-semibold uppercase tracking-wider text-indigo-600">
            Smart College Counselling
          </p>

          <h1 className="mx-auto max-w-4xl text-4xl font-extrabold leading-tight text-gray-900 dark:text-white md:text-6xl">
            Make your college choices with
            <span className="text-indigo-600"> confidence.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600 dark:text-gray-300">
            Explore college and branch options using your entrance exam rank,
            preferences, historical cutoff trends and risk appetite.
          </p>

          <Link
            to="/exams"
            className="mt-9 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-7 py-3 font-semibold text-white shadow transition hover:bg-indigo-700"
          >
            Start Counselling <ArrowRight size={19} />
          </Link>
        </section>

        <section className="mx-auto grid max-w-6xl gap-6 px-6 pb-20 md:grid-cols-3">
          <div className="rounded-xl border bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <Target className="mb-4 text-indigo-600" size={30} />
            <h2 className="mb-2 text-lg font-bold dark:text-white">
              Personalised choices
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Set your priorities for branch, campus and fees.
            </p>
          </div>

          <div className="rounded-xl border bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <BarChart3 className="mb-4 text-indigo-600" size={30} />
            <h2 className="mb-2 text-lg font-bold dark:text-white">
              Cutoff-based analysis
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Compare your rank with historical cutoff information.
            </p>
          </div>

          <div className="rounded-xl border bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <GraduationCap className="mb-4 text-indigo-600" size={30} />
            <h2 className="mb-2 text-lg font-bold dark:text-white">
              Ranked recommendations
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Review options classified by admission risk.
            </p>
          </div>
        </section>

        <p className="mx-auto max-w-4xl px-6 pb-10 text-center text-xs text-gray-500">
          Recommendations are indicative and based on the historical dataset
          available in this application. They do not guarantee admission.
        </p>
      </main>

      <Footer />
    </div>
  );
}

export default Home;
