import { useNavigate } from "react-router-dom";

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-white to-blue-200 flex items-center justify-center px-6">
      <div className="max-w-2xl text-center">

        <h1 className="text-5xl font-extrabold text-blue-600">
          SkillSwap
        </h1>

        <p className="text-2xl font-semibold text-gray-800 mt-6">
          Exchange Skills, Grow Together.
        </p>

        <p className="mt-4 text-gray-600">
          Learn new skills from talented people around the world and
          teach what you know.
        </p>

        <div className="mt-10 flex justify-center gap-5">

          <button
            onClick={() => navigate("/login")}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-semibold shadow-lg transition"
          >
            Login
          </button>

          <button
            onClick={() => navigate("/register")}
            className="bg-white border-2 border-blue-600 text-blue-600 hover:bg-blue-50 px-8 py-3 rounded-xl font-semibold shadow-lg transition"
          >
            Register
          </button>

        </div>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-5">

          <div className="bg-white rounded-2xl p-6 shadow">
            <h2 className="font-bold text-blue-600 text-lg">
              Learn
            </h2>
            <p className="text-gray-500 mt-2 text-sm">
              Discover people willing to teach new skills.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow">
            <h2 className="font-bold text-blue-600 text-lg">
              Teach
            </h2>
            <p className="text-gray-500 mt-2 text-sm">
              Share your knowledge and help others grow.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow">
            <h2 className="font-bold text-blue-600 text-lg">
              Connect
            </h2>
            <p className="text-gray-500 mt-2 text-sm">
              Build meaningful learning connections.
            </p>
          </div>

        </div>

      </div>
    </div>
  );
}