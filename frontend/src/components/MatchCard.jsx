export default function MatchCard({ user }) {
  return (
    <div className="bg-white p-4 rounded-2xl shadow mb-3">
      <div className="flex justify-between">
        <h2 className="font-bold">{user.name}</h2>
        <span className="text-green-500">{user.match}%</span>
      </div>

      <p className="text-sm mt-2">You learn {user.teach}</p>
      <p className="text-sm">You teach {user.learn}</p>

      <button className="mt-3 w-full bg-blue-500 text-white py-2 rounded-xl">
        Request Swap
      </button>
    </div>
  );sdcvsdvsvd
}


