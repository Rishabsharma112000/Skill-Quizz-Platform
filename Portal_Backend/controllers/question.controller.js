const Question = require('../db/models/question.model'); // Update path to new MySQL model
const { CustomError } = require('../middleware/error.middleware');

exports.createQuestion = async (req, res, next) => {
  try {
    const { questionText, options, skillId } = req.body;
    const payload = { text: questionText, options, skill_id: skillId, created_by: req.user.id };
    const question = await Question.create(payload);
    res.status(201).json(question);
  } catch (err) {
    next(new CustomError('Failed to create question', 500, err.message));
  }
};

exports.getQuestions = async (req, res, next) => {
  try {
    const { page, limit, skillId, difficulty, q } = req.query; // Use skillId and q for search
    const result = await Question.findAll({ page, limit, skillId, difficulty, q });
    res.json(result);
  } catch (err) {
    next(new CustomError('Failed to retrieve questions', 500, err.message));
  }
};

exports.getQuestion = async (req, res, next) => {
  try {
    const question = await Question.findById(req.params.id); // Use findById
    if (!question) return next(new CustomError('Question not found', 404));
    res.json(question);
  } catch (err) {
    next(new CustomError('Failed to retrieve question', 500, err.message));
  }
};

exports.updateQuestion = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { questionText, options, skillId, difficulty } = req.body;
    const payload = { text: questionText, options, skill_id: skillId, difficulty };
    const updated = await Question.update(id, payload);
    if (!updated) return next(new CustomError('Question not found or no changes made', 404));
    const question = await Question.findById(id);
    res.json(question);
  } catch (err) {
    next(new CustomError('Failed to update question', 500, err.message));
  }
};

exports.deleteQuestion = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await Question.delete(id);
    if (!deleted) return next(new CustomError('Question not found', 404));
    res.json({ success: true, message: 'Question deleted successfully' });
  } catch (err) {
    next(new CustomError('Failed to delete question', 500, err.message));
  }
};
