
import "./profile.css";
import { useProfile } from "../context/ProfileContext";
import { useState, useRef, useEffect } from "react";

export default function Profile() {
  const {
    profile,
    updateProfile,
    uploadProfilePhoto,
    loading,
  } = useProfile();

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    bio: "",
    location: "",
    teaches: [],
    learns: [],
  });

  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);

  const fileInputRef = useRef(null);

  useEffect(() => {
    setForm({
      name: profile.name || "",
      bio: profile.bio || "",
      location: profile.location || "",
      teaches: profile.teaches || [],
      learns: profile.learns || [],
    });
  }, [profile]);

  const validate = () => {
    const newErrors = {};

    if (!form.name.trim() || form.name.trim().length < 3) {
      newErrors.name = "Name must be at least 3 characters";
    }

    if (!form.bio.trim() || form.bio.trim().length < 10) {
      newErrors.bio = "Bio must be at least 10 characters";
    }

    if (!form.location.trim()) {
      newErrors.location = "Location is required";
    }

    if (form.teaches.filter((s) => s.trim()).length === 0) {
      newErrors.teaches = "Add at least one skill you offer";
    }

    if (form.learns.filter((s) => s.trim()).length === 0) {
      newErrors.learns = "Add at least one skill you want";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    try {
      setSaving(true);
      setSuccess("");

      await updateProfile({
        ...form,
        name: form.name.trim(),
        bio: form.bio.trim(),
        location: form.location.trim(),
        teaches: form.teaches.map((s) => s.trim()).filter(Boolean),
        learns: form.learns.map((s) => s.trim()).filter(Boolean),
      });

      setSuccess("Profile updated successfully!");
      setTimeout(() => {
        setOpen(false);
        setSuccess("");
      }, 1200);
    } catch (error) {
      setSuccess(error.message || "Could not update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    try {
      setPhotoUploading(true);
      await uploadProfilePhoto(file);
      alert("Profile photo updated successfully!");
    } catch (error) {
      alert(error.message || "Photo upload failed.");
    } finally {
      setPhotoUploading(false);
      e.target.value = "";
    }
  };

  if (loading) {
    return <div className="profile-wrapper">Loading profile...</div>;
  }

  return (
    <div className="profile-wrapper">
      <div className="profile-card">
        <h2 className="profile-title">Profile</h2>

        {/* Profile Photo */}
        <div className="avatar-container">
          <img
            src={
              profile.profilePic ||
              "https://placehold.co/150x150?text=Profile"
            }
            alt="Profile"
            className="profile-avatar"
          />

          <button
            type="button"
            className="avatar-edit"
            onClick={() => fileInputRef.current.click()}
            disabled={photoUploading}
          >
            {photoUploading ? "..." : "✏️"}
          </button>

          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            onChange={handlePhotoChange}
            hidden
          />
        </div>

        <h2 className="profile-name">{profile.name}</h2>
        <p className="profile-bio">{profile.bio}</p>
        <p className="profile-location">📍 {profile.location}</p>

        <button
          className="profile-edit-btn"
          onClick={() => {
            setForm({
              name: profile.name || "",
              bio: profile.bio || "",
              location: profile.location || "",
              teaches: profile.teaches || [],
              learns: profile.learns || [],
            });
            setErrors({});
            setOpen(true);
          }}
        >
          Edit Profile
        </button>

        <div className="left-section">
          <h3 className="section-title">Skills I Offer</h3>
          <div className="tags blue">
            {(profile.teaches || []).map((skill, i) => (
              <span key={i}>{skill}</span>
            ))}
          </div>

          <h3 className="section-title">Skills I Want</h3>
          <div className="tags gray">
            {(profile.learns || []).map((skill, i) => (
              <span key={i}>{skill}</span>
            ))}
          </div>
        </div>

        <div className="ai-card">
          <div className="ai-header">
            <h4>AI Match Suggestions ⭐</h4>
          </div>
          <p>Explore the Matches page to find your skill partners.</p>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {open && (
        <div className="modal">
          <div className="modal-box">
            <h3>Edit Profile</h3>

            <label>Name</label>
            <input
              className="input"
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
            />
            {errors.name && <p className="error-text">{errors.name}</p>}

            <label>Bio</label>
            <input
              className="input"
              value={form.bio}
              onChange={(e) =>
                setForm({ ...form, bio: e.target.value })
              }
            />
            {errors.bio && <p className="error-text">{errors.bio}</p>}

            <label>Location</label>
            <input
              className="input"
              value={form.location}
              onChange={(e) =>
                setForm({ ...form, location: e.target.value })
              }
            />
            {errors.location && (
              <p className="error-text">{errors.location}</p>
            )}

            <label>Skills I Offer (separate with commas)</label>
            <input
              className="input"
              value={form.teaches.join(", ")}
              onChange={(e) =>
                setForm({
                  ...form,
                  teaches: e.target.value.split(","),
                })
              }
              placeholder="React, JavaScript, HTML"
            />
            {errors.teaches && (
              <p className="error-text">{errors.teaches}</p>
            )}

            <label>Skills I Want (separate with commas)</label>
            <input
              className="input"
              value={form.learns.join(", ")}
              onChange={(e) =>
                setForm({
                  ...form,
                  learns: e.target.value.split(","),
                })
              }
              placeholder="Python, AI, Node.js"
            />
            {errors.learns && (
              <p className="error-text">{errors.learns}</p>
            )}

            {success && (
              <p className="success-text">{success}</p>
            )}

            <div className="modal-actions">
              <button onClick={handleSave} disabled={saving}>
                {saving ? "Saving..." : "Save"}
              </button>

              <button onClick={() => setOpen(false)} disabled={saving}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
