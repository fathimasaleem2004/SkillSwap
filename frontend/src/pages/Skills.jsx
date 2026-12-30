import { useEffect, useState } from "react";
import axios from "axios";
import UserPreviewCard from "../components/UserPreviewCard";

const API_URL = import.meta.env.VITE_API_URL;

const Skills = () => {
  const [skills, setSkills] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");

  const fetchSkills = async () => {
 const res = await axios.get(
  `${API_URL}/api/skills?search=${search}&category=${category}`
);

    setSkills(res.data.skills);
  };

  useEffect(() => {
    fetchSkills();
  }, [search, category]);

  return (
    <div className="p-5">
      <div className="flex gap-4 mb-5">
        <input
          type="text"
          placeholder="Search skills..."
          className="border p-2"
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          className="border p-2"
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">All</option>
          <option value="Programming">Programming</option>
          <option value="Design">Design</option>
          <option value="Marketing">Marketing</option>
        </select>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {skills.map((skill) => (
          <UserPreviewCard
            key={skill._id}
            skill={skill}
          />
        ))}
      </div>
    </div>
  );
};

export default Skills;