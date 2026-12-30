const UserPreviewCard = ({ skill }) => {
  return (
    <div className="border rounded-lg p-4 shadow-md">
      <img
        src={skill.user.profilePic}
        alt="profile"
        className="w-16 h-16 rounded-full"
      />

      <h2 className="text-xl font-bold mt-2">
        {skill.user.name}
      </h2>

      <p>{skill.user.bio}</p>

      <p className="text-sm text-gray-500">
        {skill.user.location}
      </p>

      <div className="mt-3">
        <h3 className="font-semibold">
          {skill.title}
        </h3>

        <p className="text-sm">
          {skill.description}
        </p>
      </div>

      <div className="flex gap-2 mt-3 flex-wrap">
        {skill.tags.map((tag, index) => (
          <span
            key={index}
            className="bg-blue-100 px-2 py-1 rounded text-sm"
          >
            #{tag}
          </span>
        ))}
      </div>
    </div>
  );
};

export default UserPreviewCard;