const Subject = require('../models/Subject');
const MindMap = require('../models/MindMap');
const AppError = require('../../01-auth-and-users/utils/AppError');
const { sendSuccess, sendCreated } = require('../../01-auth-and-users/utils/apiResponse');
const { sanitizePagination } = require('../../01-auth-and-users/utils/validators');

/**
 * POST /api/subjects (Teacher or Admin)
 */
const createSubject = async (req, res, next) => {
  try {
    const { name, description, category } = req.body;
    if (!name || !category) {
      return next(new AppError('Subject name and category are required', 422));
    }

    const existing = await Subject.findOne({ name: new RegExp(`^${name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') });
    if (existing) {
      return next(new AppError('A subject with this name already exists', 409));
    }

    const subject = await Subject.create({
      name: name.trim(),
      description: description ? description.trim() : '',
      category: category.trim(),
      creatorId: req.user._id,
    });

    return sendCreated(res, {
      message: 'Subject created successfully',
      data: { subject },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/subjects
 * Supports pagination, category filter, and text search.
 */
const getSubjects = async (req, res, next) => {
  try {
    const { page, limit, skip } = sanitizePagination(req.query);
    const filter = {};

    if (req.query.category && req.query.category.trim()) {
      filter.category = new RegExp(`^${req.query.category.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
    }

    if (req.query.search && req.query.search.trim()) {
      const regex = new RegExp(req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { description: regex }, { category: regex }];
    }

    const [subjects, total] = await Promise.all([
      Subject.find(filter).populate('creatorId', 'name email role').sort({ name: 1 }).skip(skip).limit(limit),
      Subject.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      message: 'Subjects retrieved successfully',
      data: { subjects },
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/subjects/:id
 */
const getSubjectById = async (req, res, next) => {
  try {
    const subject = await Subject.findById(req.params.id).populate('creatorId', 'name email role');
    if (!subject) {
      return next(new AppError('Subject not found', 404));
    }

    return sendSuccess(res, {
      message: 'Subject retrieved successfully',
      data: { subject },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/subjects/:id (Creator or Admin)
 */
const updateSubject = async (req, res, next) => {
  try {
    const subject = await Subject.findById(req.params.id);
    if (!subject) {
      return next(new AppError('Subject not found', 404));
    }

    if (req.user.role !== 'admin' && !subject.creatorId.equals(req.user._id)) {
      return next(new AppError('Only the subject creator or an admin can update this subject', 403));
    }

    const { name, description, category } = req.body;
    if (name !== undefined) subject.name = name.trim();
    if (description !== undefined) subject.description = description.trim();
    if (category !== undefined) subject.category = category.trim();

    await subject.save();

    return sendSuccess(res, {
      message: 'Subject updated successfully',
      data: { subject },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/subjects/:id (Creator or Admin, blocked if mind maps reference it)
 */
const deleteSubject = async (req, res, next) => {
  try {
    const subject = await Subject.findById(req.params.id);
    if (!subject) {
      return next(new AppError('Subject not found', 404));
    }

    if (req.user.role !== 'admin' && !subject.creatorId.equals(req.user._id)) {
      return next(new AppError('Only the subject creator or an admin can delete this subject', 403));
    }

    const inUse = await MindMap.exists({ subjectId: subject._id });
    if (inUse) {
      return next(new AppError('Cannot delete subject while mind maps are linked to it', 409));
    }

    await subject.deleteOne();

    return sendSuccess(res, {
      message: 'Subject deleted successfully',
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createSubject,
  getSubjects,
  getSubjectById,
  updateSubject,
  deleteSubject,
};
