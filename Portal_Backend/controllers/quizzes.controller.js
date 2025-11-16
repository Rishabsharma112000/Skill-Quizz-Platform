const Question = require('../db/models/question.model'); // Update path to new MySQL model
const QuizAttempt = require('../db/models/quizAttempt.model'); // Update path to new MySQL model
const { CustomError } = require('../middleware/error.middleware');

exports.submitAttempt = async (req, res, next) => {
  const userId = req.user.id; // Use req.user.id
  const { skill_id, responses } = req.body; // Use skill_id
  // responses: [{ question_id: questionId, selected_option_id: optionId }, ...]
  try {
    const qIds = responses.map(r => r.question_id);
    const questions = await Promise.all(qIds.map(id => Question.findById(id)));
    const questionMap = new Map(questions.map(q => [q.id, q])); // Use q.id

    let totalScore = 0;
    const answers = responses.map(r => {
      const q = questionMap.get(r.question_id);
      if (!q) throw new CustomError(`Question with ID ${r.question_id} not found`, 404);

      const selectedOption = q.options.find(opt => opt.id === r.selected_option_id); // Find option by id
      if (!selectedOption) throw new CustomError(`Option with ID ${r.selected_option_id} not found for question ${r.question_id}`, 404);

      const isCorrect = selectedOption.is_correct;
      const score = isCorrect ? 1 : 0; // change to weights if needed
      if(isCorrect) totalScore += score;
      return {
        question_id: q.id,
        selected_option_id: selectedOption.id,
        is_correct: isCorrect,
        score
      };
    });

    const totalQuestions = responses.length;
    const percentage = totalQuestions ? (totalScore / totalQuestions) * 100 : 0;

    const attempt = await QuizAttempt.create({
      user_id: userId,
      skill_id: skill_id, // Use skill_id
      answers,
      totalScore,
      totalQuestions,
      percentage
    });

    // Clear report caches when new attempt is submitted
    await QuizAttempt.clearReportCaches();

    res.status(201).json(attempt);
  } catch(err) {
    next(new CustomError('Failed to submit quiz attempt', 500, err.message));
  }
};

exports.getQuizQuestions = async (req, res, next) => {
  try {
    const { id: skillId } = req.params; // Get skill ID from params
    // Fetch a fixed number of questions for the quiz, e.g., 5 questions
    const questions = await Question.findAll({ skillId, limit: 5 });

    if (!questions || questions.length === 0) {
      throw new CustomError('No questions found for this skill', 404);
    }

    res.status(200).json(questions);
  } catch (err) {
    next(new CustomError('Failed to retrieve quiz questions', 500, err.message));
  }
};