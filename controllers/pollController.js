const Poll = require("../models/Poll");

// @desc    Create a new poll
// @route   POST /api/polls
// @access  Private
const createPoll = async (req, res) => {
  try {
    const { title, startDate, endDate, candidates } = req.body;

    // When using FormData, arrays and objects might be sent as JSON strings
    let parsedCandidates = [];
    if (typeof candidates === 'string') {
      try {
        parsedCandidates = JSON.parse(candidates);
      } catch (e) {
        parsedCandidates = [];
      }
    } else if (Array.isArray(candidates)) {
      parsedCandidates = candidates;
    }

    if (!title || !startDate || !endDate || !parsedCandidates || parsedCandidates.length < 2) {
      return res.status(400).json({ message: "Please provide all required fields and at least two candidates." });
    }

    const formattedCandidates = parsedCandidates.map((candidate, index) => {
      // Find if an image was uploaded for this candidate index
      const file = req.files && req.files.find(f => f.fieldname === `candidateImage_${index}`);
      let imageUrl = candidate.imageUrl || "";
      
      // If a file was uploaded, use the local server URL
      if (file) {
        imageUrl = `${req.protocol}://${req.get('host')}/uploads/${file.filename}`;
      }

      if (typeof candidate === 'string') {
        return { name: candidate, voteCount: 0, imageUrl };
      }
      return {
        name: candidate.name,
        imageUrl: imageUrl,
        voteCount: 0,
      };
    });

    const poll = await Poll.create({
      title,
      startDate,
      endDate,
      candidates: formattedCandidates,
      createdBy: req.user._id,
    });

    res.status(201).json(poll);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all polls
// @route   GET /api/polls
// @access  Public or Private (let's say public so anyone can view)
const getPolls = async (req, res) => {
  try {
    const polls = await Poll.find().sort("-createdAt");
    
    // Add totalVotes to each poll dynamically based on candidate votes
    const formattedPolls = polls.map((poll) => {
      const totalVotes = poll.candidates.reduce((acc, candidate) => acc + candidate.voteCount, 0);
      return {
        ...poll._doc,
        totalVotes,
        voterCount: poll.voters.length,
      };
    });

    res.status(200).json(formattedPolls);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single poll by ID
// @route   GET /api/polls/:id
// @access  Public
const getPollById = async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);

    if (!poll) {
      return res.status(404).json({ message: "Poll not found" });
    }

    res.status(200).json(poll);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a poll
// @route   DELETE /api/polls/:id
// @access  Private/Admin
const deletePoll = async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);

    if (!poll) {
      return res.status(404).json({ message: "Poll not found" });
    }

    // Only allow creator or admin (assuming all users are admins now based on recent script)
    await poll.deleteOne();

    res.status(200).json({ message: "Poll deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Cast a vote
// @route   POST /api/polls/:id/vote
// @access  Private
const castVote = async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);

    if (!poll) {
      return res.status(404).json({ message: "Poll not found" });
    }

    // Check if user already voted
    if (poll.voters.includes(req.user._id)) {
      return res.status(400).json({ message: "You have already voted in this election" });
    }

    const { candidateName } = req.body;

    const candidate = poll.candidates.find((c) => c.name === candidateName);

    if (!candidate) {
      return res.status(400).json({ message: "Candidate not found in this poll" });
    }

    // Increment vote and add user to voters list
    candidate.voteCount += 1;
    poll.voters.push(req.user._id);

    await poll.save();

    res.status(200).json({ message: "Vote cast successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a poll
// @route   PUT /api/polls/:id
// @access  Private/Admin
const updatePoll = async (req, res) => {
  try {
    const { title, startDate, endDate } = req.body;
    const poll = await Poll.findById(req.params.id);

    if (!poll) {
      return res.status(404).json({ message: "Poll not found" });
    }

    if (title) poll.title = title;
    if (startDate) poll.startDate = startDate;
    if (endDate) poll.endDate = endDate;

    await poll.save();

    res.status(200).json(poll);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createPoll,
  getPolls,
  getPollById,
  deletePoll,
  castVote,
  updatePoll,
};
