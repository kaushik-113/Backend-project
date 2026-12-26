const Node = require('../models/Node');
const Connection = require('../models/Connection');
const LearningProgress = require('../../03-progress-and-analytics/models/LearningProgress');
const AppError = require('../../01-auth-and-users/utils/AppError');
const { sendSuccess, sendCreated } = require('../../01-auth-and-users/utils/apiResponse');
const { isValidObjectId } = require('../../01-auth-and-users/utils/validators');
const { checkMapAccess } = require('../../04-collaboration-and-files/services/collaborationService');
const { logActivity } = require('../../04-collaboration-and-files/utils/activityLogger');

/**
 * POST /api/nodes
 */
const createNode = async (req, res, next) => {
  try {
    const { mindMapId, title, description, difficulty, category, estimatedMinutes, position } = req.body;

    if (!mindMapId || !title) {
      return next(new AppError('mindMapId and title are required', 422));
    }
    if (!isValidObjectId(mindMapId)) {
      return next(new AppError('Invalid mindMapId format', 400));
    }

    await checkMapAccess(mindMapId, req.user, 'editor');

    const node = await Node.create({
      mindMapId,
      title: title.trim(),
      description: description ? description.trim() : '',
      difficulty: difficulty || 'beginner',
      category: category ? category.trim() : 'Concept',
      estimatedMinutes: estimatedMinutes !== undefined ? estimatedMinutes : 30,
      position: position && typeof position === 'object' ? { x: Number(position.x) || 0, y: Number(position.y) || 0 } : { x: 0, y: 0 },
    });

    await logActivity({
      userId: req.user._id,
      mindMapId,
      action: 'CREATE_NODE',
      resourceType: 'Node',
      resourceId: node._id,
      details: `Added concept node "${node.title}"`,
    });

    return sendCreated(res, {
      message: 'Concept node created successfully',
      data: { node },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/nodes/mindmap/:mindMapId
 */
const getNodesByMindMap = async (req, res, next) => {
  try {
    await checkMapAccess(req.params.mindMapId, req.user, 'viewer');

    const filter = { mindMapId: req.params.mindMapId };
    if (req.query.difficulty && ['beginner', 'intermediate', 'advanced'].includes(req.query.difficulty)) {
      filter.difficulty = req.query.difficulty;
    }
    if (req.query.search && req.query.search.trim()) {
      const regex = new RegExp(req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ title: regex }, { description: regex }, { category: regex }];
    }

    const nodes = await Node.find(filter).sort({ createdAt: 1 });

    return sendSuccess(res, {
      message: 'Nodes retrieved successfully',
      data: { nodes },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/nodes/:id
 */
const getNodeById = async (req, res, next) => {
  try {
    const node = await Node.findById(req.params.id);
    if (!node) {
      return next(new AppError('Node not found', 404));
    }

    await checkMapAccess(node.mindMapId, req.user, 'viewer');

    return sendSuccess(res, {
      message: 'Node retrieved successfully',
      data: { node },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/nodes/:id
 */
const updateNode = async (req, res, next) => {
  try {
    const node = await Node.findById(req.params.id);
    if (!node) {
      return next(new AppError('Node not found', 404));
    }

    await checkMapAccess(node.mindMapId, req.user, 'editor');

    const { title, description, difficulty, category, estimatedMinutes, position } = req.body;
    if (title !== undefined) node.title = title.trim();
    if (description !== undefined) node.description = description.trim();
    if (difficulty !== undefined) node.difficulty = difficulty;
    if (category !== undefined) node.category = category.trim();
    if (estimatedMinutes !== undefined) node.estimatedMinutes = estimatedMinutes;
    if (position && typeof position === 'object') {
      node.position = {
        x: position.x !== undefined ? Number(position.x) : node.position.x,
        y: position.y !== undefined ? Number(position.y) : node.position.y,
      };
    }

    await node.save();

    await logActivity({
      userId: req.user._id,
      mindMapId: node.mindMapId,
      action: 'UPDATE_NODE',
      resourceType: 'Node',
      resourceId: node._id,
      details: `Updated concept node "${node.title}"`,
    });

    return sendSuccess(res, {
      message: 'Concept node updated successfully',
      data: { node },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/nodes/:id
 * Cleans up connected edges and progress references when a node is removed.
 */
const deleteNode = async (req, res, next) => {
  try {
    const node = await Node.findById(req.params.id);
    if (!node) {
      return next(new AppError('Node not found', 404));
    }

    await checkMapAccess(node.mindMapId, req.user, 'editor');

    await Promise.all([
      Connection.deleteMany({
        mindMapId: node.mindMapId,
        $or: [{ sourceNodeId: node._id }, { targetNodeId: node._id }],
      }),
      LearningProgress.updateMany(
        { mindMapId: node.mindMapId },
        { $pull: { completedNodeIds: node._id } }
      ),
    ]);

    await node.deleteOne();

    await logActivity({
      userId: req.user._id,
      mindMapId: node.mindMapId,
      action: 'DELETE_NODE',
      resourceType: 'Node',
      resourceId: node._id,
      details: `Deleted concept node "${node.title}"`,
    });

    return sendSuccess(res, {
      message: 'Concept node and related connections deleted successfully',
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createNode,
  getNodesByMindMap,
  getNodeById,
  updateNode,
  deleteNode,
};
