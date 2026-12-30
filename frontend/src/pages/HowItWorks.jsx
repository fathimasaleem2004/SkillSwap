
import { FaUserPlus, FaUsers, FaChartLine } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

export default function HowItWorks() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 p-4 pb-24">

      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => navigate(-1)}
          className="text-xl"
        >
          ←
        </button>

        <h1 className="font-semibold text-lg">
          How It Works
        </h1>
      </div>

      {/* Title */}
      <div className="text-center">
        <div className="bg-blue-100 w-14 h-14 mx-auto rounded-xl flex items-center justify-center text-blue-600 text-xl">
          💡
        </div>

        <h2 className="text-2xl font-bold mt-4">
          Master new skills through exchange
        </h2>

        <p className="text-gray-500 mt-2 text-sm">
          Connect with a global community to swap knowledge and grow your career together.
        </p>
      </div>

      {/* Steps */}
      <div className="mt-6 space-y-5">

        {/* Step 1 */}
        <div className="bg-white p-5 rounded-2xl shadow flex gap-4">
          <div className="bg-blue-500 text-white w-10 h-10 rounded-full flex items-center justify-center">
            <FaUserPlus />
          </div>

          <div>
            <p className="text-xs text-blue-500 font-semibold">
              STEP 01
            </p>

            <h3 className="font-bold">
              Create Your Profile
            </h3>

            <p className="text-sm text-gray-500 mt-1">
              Set up your digital portfolio. List skills you teach and what you want to learn.
            </p>
          </div>
        </div>

        {/* Step 2 */}
        <div className="bg-white p-5 rounded-2xl shadow flex gap-4">
          <div className="bg-blue-500 text-white w-10 h-10 rounded-full flex items-center justify-center">
            <FaUsers />
          </div>

          <div>
            <p className="text-xs text-blue-500 font-semibold">
              STEP 02
            </p>

            <h3 className="font-bold">
              Connect with Members
            </h3>

            <p className="text-sm text-gray-500 mt-1">
              Browse mentors, filter by skills and send swap requests.
            </p>
          </div>
        </div>

        {/* Step 3 */}
        <div className="bg-white p-5 rounded-2xl shadow flex gap-4">
          <div className="bg-blue-500 text-white w-10 h-10 rounded-full flex items-center justify-center">
            <FaChartLine />
          </div>

          <div>
            <p className="text-xs text-blue-500 font-semibold">
              STEP 03
            </p>

            <h3 className="font-bold">
              Exchange & Grow
            </h3>

            <p className="text-sm text-gray-500 mt-1">
              Schedule sessions and track your learning progress.
            </p>
          </div>
        </div>
      </div>

      {/* CTA Card */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-700 text-white p-6 rounded-2xl mt-8 text-center">

        <h3 className="text-xl font-bold">
          Ready to start swapping?
        </h3>

        <p className="text-sm mt-2 opacity-90">
          Join over 10,000+ learners growing their skills daily.
        </p>

        <button
          onClick={() => navigate("/register")}
          className="bg-white text-blue-600 px-6 py-2 rounded-full mt-4 font-semibold hover:bg-gray-100 transition"
        >
          Get Started Now
        </button>

      </div>
    </div>
  );
}
