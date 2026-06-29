const express = require("express");
const Post = require("../models/Post");

const router = express.Router();

// Create Post
router.post("/", async (req, res) => {

    try {

        const post = new Post(req.body);

        await post.save();

        res.status(201).json(post);

    } catch (err) {

        res.status(500).json(err);

    }

});

// Get All Posts
router.get("/", async (req, res) => {

    try {

        const posts = await Post.find().sort({ createdAt: -1 });

        res.json(posts);

    } catch (err) {

        res.status(500).json(err);

    }

});
// Like a Post
router.put("/:id/like", async (req, res) => {

    try {

        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        post.likes += 1;

        await post.save();

        res.json(post);

    } catch (err) {

        res.status(500).json(err);

    }

});
// Like Post
router.put("/like/:id", async (req, res) => {

    try {

        const post = await Post.findById(req.params.id);

        post.likes += 1;

        await post.save();

        res.json(post);

    } catch (err) {

        res.status(500).json(err);

    }

});
// Delete Post
router.delete("/:id", async (req, res) => {

    try {

        await Post.findByIdAndDelete(req.params.id);

        res.json({
            message: "Post Deleted"
        });

    } catch (err) {

        res.status(500).json(err);

    }

});

module.exports = router;