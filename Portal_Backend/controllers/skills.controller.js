const Skill = require('../db/models/skill.model'); // Update path to new MySQL model
const { CustomError } = require('../middleware/error.middleware');

exports.createSkill = async (req, res, next) => {
  const { name, description } = req.body;
  try {
    const existing = await Skill.findByName(name);
    if (existing) {
      return next(new CustomError('Skill with this name already exists', 400));
    }
    const skill = await Skill.create({ name, description });
    res.status(201).json(skill);
  } catch(err) {
    next(new CustomError('Failed to create skill', 500, err.message));
  }
};

exports.getSkills = async (req, res, next) => {
  try {
    const { page, limit, q } = req.query;
    const result = await Skill.findAll({ page, limit, q });
    res.json(result);
  } catch (err) {
    next(new CustomError('Failed to retrieve skills', 500, err.message));
  }
};

exports.getSkill = async (req, res, next) => {
  try {
    const skill = await Skill.findById(req.params.id);
    if(!skill) return next(new CustomError('Skill not found', 404));
    res.json(skill);
  } catch (err) {
    next(new CustomError('Failed to retrieve skill', 500, err.message));
  }
};

exports.updateSkill = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    const updated = await Skill.update(id, { name, description });
    if (!updated) return next(new CustomError('Skill not found or no changes made', 404));

    const skill = await Skill.findById(id);
    res.json(skill);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return next(new CustomError('Skill name already in use', 400));
    }
    next(new CustomError('Failed to update skill', 500, err.message));
  }
};

exports.deleteSkill = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await Skill.delete(id);
    if (!deleted) return next(new CustomError('Skill not found', 404));
    res.json({ success: true, message: 'Skill deleted successfully' });
  } catch (err) {
    next(new CustomError('Failed to delete skill', 500, err.message));
  }
};
