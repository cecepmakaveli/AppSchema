const httpStatus = require('http-status');
const pick = require('../utils/pick');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');
const { userService } = require('../services');
const Post = require('../models/post.model')
const Comment = require('../models/comment.model')
const User = require('../models/user.model')
const createUser = catchAsync(async (req, res) => {
  const user = await userService.createUser(req.body);
  res.status(httpStatus.CREATED).send(user);
});

const getUsers = catchAsync(async (req, res) => {
  const filter = pick(req.query, ['name', 'role']);
  const options = pick(req.query, ['sortBy', 'limit', 'page']);
  const result = await userService.queryUsers(filter, options);
  res.send(result);
});

const getUser = catchAsync(async (req, res) => {
  const user = await userService.getUserById(req.params.userId);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }
  res.send(user);
});

const updateUser = catchAsync(async (req, res) => {
  const user = await userService.updateUserById(req.params.userId, req.body);
  res.send(user);
});

const deleteUser = catchAsync(async (req, res) => {
  await userService.deleteUserById(req.params.userId);
  res.status(httpStatus.NO_CONTENT).send();
});

const createPost = catchAsync(async (req, res) => {
  const post = await Post.create({
    ...req.body,
    author: req.user.id, // JWT source of truth
  });

  res.status(httpStatus.CREATED).send({
    post,
    author_id: req.user.id,
    author_avatar: req.user.avatar,
    author_bg: req.user.bg,
    author_bio: req.user.bio
  });
});

/**
 * Get post by id
 */
const getPost = catchAsync(async (req, res) => {
  const post = await Post.findOne({
    _id: req.params.id,
    isDeleted: false,
  }).populate('author', 'name email');

  if (!post) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Post not found');
  }

  res.send(post);
});

/**
 * Edit post
 * Only author can edit
 */
const editPost = catchAsync(async (req, res) => {
  const post = await Post.findById(req.params.id);

  if (!post || post.isDeleted) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Post not found');
  }

  if (post.author.toString() !== req.user.id) {
    throw new ApiError(httpStatus.FORBIDDEN, 'Not allowed to edit this post');
  }

  Object.assign(post, req.body);
  post.isEdited = true;

  await post.save();
  res.send(post);
});

/**
 * Delete post (soft delete)
 * Only author can delete
 */
const deletePost = catchAsync(async (req, res) => {
  const post = await Post.findById(req.params.id);

  if (!post || post.isDeleted) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Post not found');
  }

  if (post.author.toString() !== req.user.id) {
    throw new ApiError(httpStatus.FORBIDDEN, 'Not allowed to delete this post');
  }

  post.isDeleted = true;
  await post.save();

  res.status(httpStatus.NO_CONTENT).send();
});

const votePost = catchAsync(async (req, res) => {
  const { type } = req.body; // 'up' | 'down'
  const userId = req.user.id;

  if (!['up', 'down'].includes(type)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid vote type');
  }

  const post = await Post.findById(req.params.id);

  if (!post || post.isDeleted) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Post not found');
  }

  const existingVote = post.votedBy.find(
    v => v.user.toString() === userId
  );

  // Remove existing vote
  if (existingVote) {
    if (existingVote.vote === 'up') post.upvotes--;
    if (existingVote.vote === 'down') post.downvotes--;

    post.votedBy = post.votedBy.filter(
      v => v.user.toString() !== userId
    );
  }

  // Add new vote
  post.votedBy.push({ user: userId, vote: type });

  if (type === 'up') post.upvotes++;
  if (type === 'down') post.downvotes++;

  await post.save();
  res.send({
    upvotes: post.upvotes,
    downvotes: post.downvotes,
    vote: type,
  });
});

const removeVote = catchAsync(async (req, res) => {
  const userId = req.user.id;
  const post = await Post.findById(req.params.id);

  if (!post || post.isDeleted) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Post not found');
  }

  const existingVote = post.votedBy.find(
    v => v.user.toString() === userId
  );

  if (!existingVote) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'No vote to remove');
  }

  if (existingVote.vote === 'up') post.upvotes--;
  if (existingVote.vote === 'down') post.downvotes--;

  post.votedBy = post.votedBy.filter(
    v => v.user.toString() !== userId
  );

  await post.save();
  res.status(httpStatus.NO_CONTENT).send();
});

const createComment = async (req, res) => {
  const { postId } = req.params;
  const { comment } = req.body;
  const user = req.user; // from auth middleware

  if (!comment || !comment.trim()) {
    return res.status(400).json({ message: 'Comment is required' });
  }

  const post = await Post.findById(postId);
  if (!post) {
    return res.status(404).json({ message: 'Post not found' });
  }

  const newComment = await Comment.create({
    post: postId,
    user: {
      _id: user._id,
      avatar: user.avatar || '',
      name: user.name
    },
    comment
  });

  res.status(201).json(newComment);
};

const getPostComments = async (req, res) => {
  const { postId } = req.params;

  const comments = await Comment.find({ post: postId })
    .sort({ createdAt: -1 });

  res.json(comments);
};

const replyToComment = async (req, res) => {
  const { postId, commentId } = req.params;
  const { comment } = req.body;
  const user = req.user;

  if (!comment || !comment.trim()) {
    return res.status(400).json({ message: 'Reply is required' });
  }

  const parent = await Comment.findById(commentId);
  if (!parent) {
    return res.status(404).json({ message: 'Parent comment not found' });
  }

  if (parent.post.toString() !== postId) {
    return res.status(400).json({ message: 'Comment does not belong to this post' });
  }

  const reply = await Comment.create({
    post: postId,
    parentComment: commentId,
    user: {
      _id: user._id,
      name: user.name,
      avatar: user.avatar || '',
    },
    comment,
  });

  res.status(201).json(reply);
};

const getPostThread = async (req, res) => {
  const { postId } = req.params;

  const comments = await Comment.find({ post: postId })
    .sort({ createdAt: 1 })
    .lean();

  const map = {};
  const roots = [];

  // prepare nodes
  comments.forEach(c => {
    c.replies = [];
    map[c._id] = c;
  });

  // build tree
  comments.forEach(c => {
    if (c.parentComment) {
      map[c.parentComment]?.replies.push(c);
    } else {
      roots.push(c);
    }
  });

  res.json(roots);
};

const getFeed = async (req, res) => {
  const userId = req.user.id;

  const user = await User.findById(userId).select('following');
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }

  const followingIds = user.following;

  const limit = parseInt(req.query.limit) || 20;

  // 70% following, 30% recommended
  const followingLimit = Math.floor(limit * 0.7);
  const recommendedLimit = limit - followingLimit;

  // 1️⃣ Following posts
  const followingPosts = await Post.aggregate([
    {
      $match: {
        author: { $in: followingIds },
        isDeleted: false,
      },
    },
    {
      $addFields: {
        score: {
          $add: [
            { $multiply: ['$upvotes', 2] },
            { $multiply: ['$commentsCount', 3] },
            {
              $max: [
                0,
                {
                  $subtract: [
                    100,
                    {
                      $multiply: [
                        {
                          $divide: [
                            { $subtract: [new Date(), '$createdAt'] },
                            1000 * 60 * 60,
                          ],
                        },
                        5,
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      },
    },
    { $sort: { score: -1, createdAt: -1 } },
    { $limit: followingLimit },
  ]);

  // 2️⃣ Recommended public posts
  const recommendedPosts = await Post.aggregate([
    {
      $match: {
        privacy: 'public',
        author: { $nin: [...followingIds, userId] },
        isDeleted: false,
      },
    },
    {
      $addFields: {
        score: {
          $add: [
            { $multiply: ['$upvotes', 2] },
            { $multiply: ['$commentsCount', 3] },
            {
              $max: [
                0,
                {
                  $subtract: [
                    100,
                    {
                      $multiply: [
                        {
                          $divide: [
                            { $subtract: [new Date(), '$createdAt'] },
                            1000 * 60 * 60,
                          ],
                        },
                        5,
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      },
    },
    { $sort: { score: -1, createdAt: -1 } },
    { $limit: recommendedLimit },
  ]);

  // 3️⃣ Merge & shuffle lightly
  const feed = [...followingPosts, ...recommendedPosts].sort(
    () => Math.random() - 0.5
  );

  res.send({
    count: feed.length,
    feed,
  });
};

const getMe = async (req, res) => {
  const user = await User.findById(req.user.id);
  res.send(user);
};

const getUserById = async (req, res) => {
  const user = await User.findById(req.params.userId).select(
    'name bio avatar bgpic createdAt'
  );

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  res.send(user);
};

const updateMe = async (req, res) => {
  const allowedUpdates = ['name', 'bio', 'avatar', 'bgpic'];
  const updates = Object.keys(req.body);

  const isValid = updates.every(field => allowedUpdates.includes(field));
  if (!isValid) {
    throw new ApiError(400, 'Invalid update fields');
  }

  const user = await User.findById(req.user.id);

  updates.forEach(field => {
    user[field] = req.body[field];
  });

  await user.save();
  res.send(user);
};

const deleteMe = async (req, res) => {
  await User.findByIdAndDelete(req.user.id);
  res.status(204).send();
};

const followUser = async (req, res) => {
  const targetUserId = req.params.userId;
  const myUserId = req.user.sub;

  if (targetUserId === myUserId) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'You cannot follow yourself');
  }

  const targetUser = await User.findById(targetUserId);
  if (!targetUser) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }

  const alreadyFollowing = await User.exists({
    _id: myUserId,
    following: targetUserId,
  });

  if (alreadyFollowing) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Already following this user');
  }

  await User.findByIdAndUpdate(myUserId, {
    $addToSet: { following: targetUserId },
  });

  await User.findByIdAndUpdate(targetUserId, {
    $addToSet: { followers: myUserId },
  });

  res.status(200).send({ message: 'Followed successfully' });
};

const unfollowUser = async (req, res) => {
  const targetUserId = req.params.userId;
  const myUserId = req.user.sub;

  await User.findByIdAndUpdate(myUserId, {
    $pull: { following: targetUserId },
  });

  await User.findByIdAndUpdate(targetUserId, {
    $pull: { followers: myUserId },
  });

  res.status(200).send({ message: 'Unfollowed successfully' });
};

const getFollowers = async (req, res) => {
  const { userId } = req.params;

  const user = await User.findById(userId)
    .populate('followers', 'name avatar bio')
    .select('followers');

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }

  res.send({
    count: user.followers.length,
    followers: user.followers,
  });
};

const getFollowing = async (req, res) => {
  const { userId } = req.params;

  const user = await User.findById(userId)
    .populate('following', 'name avatar bio')
    .select('following');

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }

  res.send({
    count: user.following.length,
    following: user.following,
  });
};

const searchUsers = catchAsync(async (req, res) => {
  const { q } = req.query;
  const userId = req.user.id;

  if (!q || q.trim().length < 2) {
    return res.send([]);
  }

  const users = await User.find(
    {
      $text: { $search: q },
      _id: { $ne: userId }, // don’t show self
    },
    {
      score: { $meta: 'textScore' },
    }
  )
    .sort({ score: { $meta: 'textScore' } })
    .limit(10)
    .select('name avatar bio');

  res.send(users);
})


const searchPosts = catchAsync(async (req, res) => {
  const { q } = req.query;

  if (!q || q.trim().length < 2) {
    return res.send([]);
  }

  const posts = await Post.find(
    {
      $text: { $search: q },
      isDeleted: false,
      privacy: 'public',
    },
    {
      score: { $meta: 'textScore' },
    }
  )
    .sort({ score: { $meta: 'textScore' }, createdAt: -1 })
    .limit(20)
    .populate('author', 'name avatar');

  res.send(posts);
});


module.exports = {
  // ===== User (admin / public) =====
  createUser,
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  getUserById,

  // ===== User (self / authenticated) =====
  getMe,
  updateMe,
  deleteMe,

  // ===== Posts =====
  createPost,
  getPost,
  editPost,
  deletePost,

  // ===== Voting =====
  votePost,
  removeVote,

  // ===== Comments =====
  createComment,
  getPostComments,
  replyToComment,
  getPostThread,

  // ===== Feed =====
  getFeed,
  followUser,
  unfollowUser,
  getFollowing,
  getFollowers,
  searchUsers,
  searchPosts
};