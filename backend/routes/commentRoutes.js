const express = require("express");
const router = express.Router();
const { addComment, getComments } = require("../controllers/commentController");
const auth = require("../middleware/authMiddleware");

router.use(auth);

router.post("/", addComment);
router.get("/", getComments);

module.exports = router;