const QuizAttempt = require('../db/models/quizAttempt.model');
const { CustomError } = require('../middleware/error.middleware');

exports.getUserPerformanceReport = async (req, res, next) => {
  try {
    const { userId } = req.params; // Admin can specify userId, or user can get their own report
    // If admin didn't specify a userId, default to their own id. Non-admins always use their own id.
    const targetUserId = userId || req.user.id;

    if (!targetUserId) {
      return next(new CustomError('User ID is required for this report', 400));
    }
    if (req.user.role !== 'admin' && String(req.user.id) !== String(targetUserId)) {
      return next(new CustomError('Forbidden: You can only view your own performance report', 403));
    }

    const report = await QuizAttempt.getUserPerformance(targetUserId);
    res.json(report);
  } catch (err) {
    next(new CustomError('Failed to retrieve user performance report', 500, err.message));
  }
};

exports.getSkillGapReport = async (req, res, next) => {
  try {
    const report = await QuizAttempt.getSkillGapReport();
    res.json(report);
  } catch (err) {
    next(new CustomError('Failed to retrieve skill gap report', 500, err.message));
  }
};

exports.getTimeBasedReport = async (req, res, next) => {
  try {
    const { timeframe } = req.query; // e.g., 'week', 'month'
    const report = await QuizAttempt.getTimeBasedReport(timeframe);
    res.json(report);
  } catch (err) {
    next(new CustomError('Failed to retrieve time-based report', 500, err.message));
  }
};
