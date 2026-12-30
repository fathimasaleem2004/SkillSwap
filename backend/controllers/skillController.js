const Skill = require("../models/Skill");

// =========================

// CREATE SKILL
exports.createSkill = async (req, res) => {
  try {
    const { title, description, category, tags, level } = req.body;

    // Check required fields
    if (!title || !description || !category) {
      return res.status(400).json({
        success: false,
        message: "Title, description and category are required",
      });
    }

    // Create skill
    const skill = await Skill.create({
      title,
      description,
      category,
      tags: tags || [],
      level: level || "Beginner",
      user: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: "Skill created successfully",
      skill,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// GET ALL SKILLS
// SEARCH + FILTER + PAGINATION
// =========================
exports.getSkills = async (req, res) => {
  try {
    const {
      search,
      category,
      page = 1,
      limit = 6,
    } = req.query;

    let query = {};

    // SEARCH BY TITLE OR TAGS
    if (search) {
      query.$or = [
        {
          title: {
            $regex: search,
            $options: "i",
          },
        },
        {
          tags: {
            $regex: search,
            $options: "i",
          },
        },
      ];
    }

    // FILTER BY CATEGORY
    if (category) {
      query.category = category;
    }

    const skip = (page - 1) * limit;

    const totalSkills = await Skill.countDocuments(query);

    const skills = await Skill.find(query)
      .populate("user", "name email profilePic bio location")
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      currentPage: Number(page),
      totalPages: Math.ceil(totalSkills / limit),
      totalSkills,
      skills,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// GET SINGLE SKILL
// =========================
exports.getSingleSkill = async (req, res) => {
  try {
    const skill = await Skill.findById(req.params.id).populate(
      "user",
      "name email profilePic bio location"
    );

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: "Skill not found",
      });
    }

    res.status(200).json({
      success: true,
      skill,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const mongoose = require("mongoose");

// UPDATE SKILL
exports.updateSkill = async (req, res) => {
  try {
    const { title, description, category, tags, level } = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid skill ID",
      });
    }

    const skill = await Skill.findById(req.params.id);

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: "Skill not found",
      });
    }

    if (skill.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to update this skill",
      });
    }

    if (title !== undefined) skill.title = title;
    if (description !== undefined) skill.description = description;
    if (category !== undefined) skill.category = category;
    if (tags !== undefined) skill.tags = tags;
    if (level !== undefined) skill.level = level;

    await skill.save();

    res.status(200).json({
      success: true,
      message: "Skill updated successfully",
      skill,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE SKILL
exports.deleteSkill = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid skill ID",
      });
    }

    const skill = await Skill.findById(req.params.id);

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: "Skill not found",
      });
    }

    if (skill.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to delete this skill",
      });
    }

    await skill.deleteOne();

    res.status(200).json({
      success: true,
      message: "Skill deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
