exports.getProfile = (req, res) => {
  try {
    const user = {
      email: req.headers['x-user-email'] || 'Unknown',
      role: req.headers['x-user-role'] || 'Unknown'
    };
    res.status(200).json({ success: true, message: "User profile details fetched successfully", user });
  } catch (err) {
    res.status(500).json({ success: false, message: "Internal server error occurred", error: err.message });
  }
};
