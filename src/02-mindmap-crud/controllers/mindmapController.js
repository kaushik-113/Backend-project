const MindMap = require('../models/MindMap');
const Subject = require('../models/Subject');
const Node = require('../models/Node');
const Connection = require('../models/Connection');
const Comment = require('../../04-collaboration-and-files/models/Comment');
const Version = require('../../04-collaboration-and-files/models/Version');
const LearningProgress = require('../../03-progress-and-analytics/models/LearningProgress');
const AppError = require('../../01-auth-and-users/utils/AppError');
const { sendSuccess, sendCreated } = require('../../01-auth-and-users/utils/apiResponse');
const { isValidObjectId, sanitizePagination } = require('../../01-auth-and-users/utils/validators');
const { checkMapAccess } = require('../../04-collaboration-and-files/services/collaborationService');
const { logActivity } = require('../../04-collaboration-and-files/utils/activityLogger');

/**
 * POST /api/mindmaps
 */
const createMindMap = async (req, res, next) => {
  try {
    const { title, description, subjectId, category, tags, visibility, publicationStatus } = req.body;

    if (!title || !subjectId) {
      return next(new AppError('Title and subjectId are required', 422));
    }
    if (!isValidObjectId(subjectId)) {
      return next(new AppError('Invalid subjectId format', 400));
    }

    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return next(new AppError('Referenced subject not found', 404));
    }

    const mindMap = await MindMap.create({
      title: title.trim(),
      description: description ? description.trim() : '',
      ownerId: req.user._id,
      subjectId,
      category: category ? category.trim() : subject.category,
      tags: Array.isArray(tags) ? tags.map((t) => String(t).trim()).filter(Boolean) : [],
      visibility: visibility || 'private',
      publicationStatus: publicationStatus || 'draft',
    });

    await logActivity({
      userId: req.user._id,
      mindMapId: mindMap._id,
      action: 'CREATE_MAP',
      resourceType: 'MindMap',
      resourceId: mindMap._id,
      details: `Created mind map "${mindMap.title}"`,
    });

    return sendCreated(res, {
      message: 'Mind map created successfully',
      data: { mindMap },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/mindmaps
 * Lists maps accessible to the user with search, filters, sorting, and pagination.
 */
const getMindMaps = async (req, res, next) => {
  try {
    const { page, limit, skip } = sanitizePagination(req.query);
    const conditions = [];

    // Access filter: admins see all; others see owned, collaborated, or public maps
    if (req.user.role !== 'admin') {
      if (req.query.mine === 'true') {
        conditions.push({ ownerId: req.user._id });
      } else {
        conditions.push({
          $or: [
            { ownerId: req.user._id },
            { 'collaborators.userId': req.user._id },
            { visibility: 'public' },
          ],
        });
      }
    } else if (req.query.mine === 'true') {
      conditions.push({ ownerId: req.user._id });
    }

    if (req.query.subjectId) {
      if (!isValidObjectId(req.query.subjectId)) {
        return next(new AppError('Invalid subjectId format', 400));
      }
      conditions.push({ subjectId: req.query.subjectId });
    }

    if (req.query.category && req.query.category.trim()) {
      conditions.push({
        category: new RegExp(`^${req.query.category.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
      });
    }

    if (req.query.visibility && ['private', 'shared', 'public'].includes(req.query.visibility)) {
      conditions.push({ visibility: req.query.visibility });
    }

    if (req.query.publicationStatus && ['draft', 'published', 'archived'].includes(req.query.publicationStatus)) {
      conditions.push({ publicationStatus: req.query.publicationStatus });
    }

    if (req.query.search && req.query.search.trim()) {
      const regex = new RegExp(req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      conditions.push({
        $or: [{ title: regex }, { description: regex }, { category: regex }, { tags: regex }],
      });
    }

    const filter = conditions.length > 0 ? { $and: conditions } : {};

    const allowedSort = ['createdAt', 'updatedAt', 'title'];
    const sortBy = allowedSort.includes(req.query.sortBy) ? req.query.sortBy : 'updatedAt';
    const sortOrder = req.query.order === 'asc' ? 1 : -1;

    const [mindMaps, total] = await Promise.all([
      MindMap.find(filter)
        .populate('ownerId', 'name email role')
        .populate('subjectId', 'name category')
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limit),
      MindMap.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      message: 'Mind maps retrieved successfully',
      data: { mindMaps },
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/mindmaps/:id
 * Returns the mind map along with its nodes and connections.
 */
const getMindMapById = async (req, res, next) => {
  try {
    const { mindMap, effectiveRole } = await checkMapAccess(req.params.id, req.user, 'viewer');

    await mindMap.populate([
      { path: 'ownerId', select: 'name email role' },
      { path: 'subjectId', select: 'name category' },
      { path: 'collaborators.userId', select: 'name email role' },
    ]);

    const [nodes, connections] = await Promise.all([
      Node.find({ mindMapId: mindMap._id }).sort({ createdAt: 1 }),
      Connection.find({ mindMapId: mindMap._id }).sort({ createdAt: 1 }),
    ]);

    return sendSuccess(res, {
      message: 'Mind map retrieved successfully',
      data: {
        mindMap,
        effectiveRole,
        nodes,
        connections,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/mindmaps/:id
 * Editors can update content; only owner/admin can change visibility or subjectId.
 */
const updateMindMap = async (req, res, next) => {
  try {
    const { mindMap, effectiveRole } = await checkMapAccess(req.params.id, req.user, 'editor');
    const { title, description, subjectId, category, tags, visibility, publicationStatus } = req.body;

    if (visibility !== undefined && effectiveRole !== 'owner') {
      return next(new AppError('Only the mind map owner can change visibility', 403));
    }

    if (subjectId !== undefined) {
      if (!isValidObjectId(subjectId)) {
        return next(new AppError('Invalid subjectId format', 400));
      }
      const subject = await Subject.findById(subjectId);
      if (!subject) {
        return next(new AppError('Referenced subject not found', 404));
      }
      mindMap.subjectId = subjectId;
    }

    if (title !== undefined) mindMap.title = title.trim();
    if (description !== undefined) mindMap.description = description.trim();
    if (category !== undefined) mindMap.category = category.trim();
    if (Array.isArray(tags)) mindMap.tags = tags.map((t) => String(t).trim()).filter(Boolean);
    if (visibility !== undefined) mindMap.visibility = visibility;
    if (publicationStatus !== undefined) mindMap.publicationStatus = publicationStatus;

    await mindMap.save();

    await logActivity({
      userId: req.user._id,
      mindMapId: mindMap._id,
      action: 'UPDATE_MAP',
      resourceType: 'MindMap',
      resourceId: mindMap._id,
      details: `Updated mind map "${mindMap.title}"`,
    });

    return sendSuccess(res, {
      message: 'Mind map updated successfully',
      data: { mindMap },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/mindmaps/:id (Owner or Admin)
 * Cascades cleanup of nodes, connections, comments, versions, and progress.
 */
const deleteMindMap = async (req, res, next) => {
  try {
    const { mindMap } = await checkMapAccess(req.params.id, req.user, 'owner');

    await Promise.all([
      Node.deleteMany({ mindMapId: mindMap._id }),
      Connection.deleteMany({ mindMapId: mindMap._id }),
      Comment.deleteMany({ mindMapId: mindMap._id }),
      Version.deleteMany({ mindMapId: mindMap._id }),
      LearningProgress.deleteMany({ mindMapId: mindMap._id }),
    ]);

    await mindMap.deleteOne();

    await logActivity({
      userId: req.user._id,
      mindMapId: mindMap._id,
      action: 'DELETE_MAP',
      resourceType: 'MindMap',
      resourceId: mindMap._id,
      details: `Deleted mind map "${mindMap.title}"`,
    });

    return sendSuccess(res, {
      message: 'Mind map and associated data deleted successfully',
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createMindMap,
  getMindMaps,
  getMindMapById,
  updateMindMap,
  deleteMindMap,
};
