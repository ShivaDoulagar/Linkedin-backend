import express from "express";
import User from "../models/User.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

// FOLLOW a user (protected)
router.post("/:userId", authenticate, async (req, res) => {
  try {
    const userToFollow = req.params.userId;
    const currentUserId = req.user.id;
    
    if (userToFollow === currentUserId) {
      return res.status(400).json({ message: "You cannot follow yourself" });
    }
    
    const targetUser = await User.findById(userToFollow);
    if (!targetUser) {
      return res.status(404).json({ message: "User not found" });
    }
    
    const currentUser = await User.findById(currentUserId);
    
    // Check if already following
    if (currentUser.following.includes(userToFollow)) {
      return res.status(400).json({ message: "Already following this user" });
    }
    
    // Add to following list
    currentUser.following.push(userToFollow);
    await currentUser.save();
    
    // Add to followers list
    targetUser.followers.push(currentUserId);
    await targetUser.save();
    
    res.json({ message: "Successfully followed user" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UNFOLLOW a user (protected)
router.delete("/:userId", authenticate, async (req, res) => {
  try {
    const userToUnfollow = req.params.userId;
    const currentUserId = req.user.id;
    
    if (userToUnfollow === currentUserId) {
      return res.status(400).json({ message: "Invalid operation" });
    }
    
    const currentUser = await User.findById(currentUserId);
    const targetUser = await User.findById(userToUnfollow);
    
    if (!targetUser) {
      return res.status(404).json({ message: "User not found" });
    }
    
    // Remove from following list
    currentUser.following = currentUser.following.filter(
      id => id.toString() !== userToUnfollow
    );
    await currentUser.save();
    
    // Remove from followers list
    targetUser.followers = targetUser.followers.filter(
      id => id.toString() !== currentUserId
    );
    await targetUser.save();
    
    res.json({ message: "Successfully unfollowed user" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET followers of a user
router.get("/:userId/followers", async (req, res) => {
  try {
    const user = await User.findById(req.params.userId)
      .populate("followers", "name email profilePicture headline");
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    res.json(user.followers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET following of a user
router.get("/:userId/following", async (req, res) => {
  try {
    const user = await User.findById(req.params.userId)
      .populate("following", "name email profilePicture headline");
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    res.json(user.following);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET all users (for searching/discovering)
router.get("/", async (req, res) => {
  try {
    const users = await User.find()
      .select("name email profilePicture headline followers following")
      .limit(50);
    
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

