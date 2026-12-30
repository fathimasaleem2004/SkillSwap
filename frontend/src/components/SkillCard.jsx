export default function SkillCard({ user }) {
  return (
    <div className="bg-white p-4 rounded-2xl shadow">
      <h2 className="font-bold">{user.name}</h2>

      <div className="bg-blue-100 p-2 rounded mt-2">
        Teaching: {user.teach}
      </div>

      <div className="bg-gray-100 p-2 rounded mt-2">
        Wants: {user.learn}
      </div>

      <button className="mt-3 w-full bg-blue-500 text-white py-2 rounded-xl">
        Connect
      </button>
    </div>
  );
}