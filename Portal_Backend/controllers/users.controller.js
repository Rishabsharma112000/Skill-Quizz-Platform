// src/controllers/users.controller.js
const User = require('../db/models/user.model'); // Update path to new MySQL model
const { CustomError } = require('../middleware/error.middleware');

/**
 * GET /api/users
 * Admin only: list users with pagination/filtering
 * Query: page, limit, q (search by name/email), role
 */
exports.getUsers = async (req, res, next) => {
  try {
    const { page, limit, q, role } = req.query;
    const result = await User.findAll({ page, limit, q, role });
    res.json(result);
  } catch (err) {
    next(new CustomError('Failed to retrieve users', 500, err.message));
  }
};

/**
 * GET /api/users/:id
 * Admin only: get a single user by id
 */
exports.getUserById = async (req, res, next) => {
  try {
    const id = req.params.id;
    const user = await User.findById(id);
    if (!user) return next(new CustomError('User not found', 404));
    delete user.password;
    res.json(user);
  } catch (err) {
    next(new CustomError('Failed to retrieve user', 500, err.message));
  }
};

/**
 * PUT /api/users/:id
 * Admin only: update user (name, email, role)
 * Note: To update password use dedicated endpoint below.
 */
exports.updateUserById = async (req, res, next) => {
  try {
    const id = req.params.id;
    const { name, email, role } = req.body;

    const updated = await User.update(id, { name, email, role });
    if (!updated) return next(new CustomError('User not found or no changes made', 404));

    const user = await User.findById(id);
    delete user.password;
    res.json(user);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return next(new CustomError('Email already in use', 400));
    }
    next(new CustomError('Failed to update user', 500, err.message));
  }
};

/**
 * DELETE /api/users/:id
 * Admin only: delete user
 */
exports.deleteUserById = async (req, res, next) => {
  try {
    const id = req.params.id;
    const deleted = await User.delete(id);
    if (!deleted) return next(new CustomError('User not found', 404));
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (err) {
    next(new CustomError('Failed to delete user', 500, err.message));
  }
};

/**
 * GET /api/users/me
 * Authenticated user: get own profile
 */
exports.getMyProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id); // Use req.user.id
    if (!user) return next(new CustomError('User not found', 404));
    delete user.password;
    res.json(user);
  } catch (err) {
    next(new CustomError('Failed to retrieve profile', 500, err.message));
  }
};

/**
 * PUT /api/users/me
 * Authenticated user: update own profile (name, email)
 */
exports.updateMyProfile = async (req, res, next) => {
  try {
    const id = req.user.id; // Use req.user.id
    const { name, email } = req.body;

    const updated = await User.update(id, { name, email });
    if (!updated) return next(new CustomError('User not found or no changes made', 404));

    const user = await User.findById(id);
    delete user.password;
    res.json(user);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return next(new CustomError('Email already in use', 400));
    }
    next(new CustomError('Failed to update profile', 500, err.message));
  }
};

/**
 * PUT /api/users/me/password
 * Authenticated user: change password
 * Body: { oldPassword, newPassword }
 */
exports.changeMyPassword = async (req, res, next) => {
  try {
    const id = req.user.id; // Use req.user.id
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) return next(new CustomError('oldPassword and newPassword required', 400));

    const user = await User.findById(id);
    if (!user) return next(new CustomError('User not found', 404));

    const ok = await User.comparePassword(oldPassword, user.password);
    if (!ok) return next(new CustomError('Old password is incorrect', 400));

    await User.update(id, { password: newPassword });
    res.json({ success: true, message: 'Password updated' });
  } catch (err) {
    next(new CustomError('Failed to change password', 500, err.message));
  }
};
