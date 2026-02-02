const mongoose = require('mongoose');
const { toJSON, paginate } = require('./plugins');

const postSchema = mongoose.Schema(
  {
    // Author
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    // Core content
    content: {
      type: String,
      trim: true,
      maxlength: 5000,
    },

    // Attachments (images, videos, files)
    attachments: [
      {
        url: {
          type: String,
          required: true,
        },
        type: {
          type: String,
          enum: ['image', 'video', 'file', 'link'],
          required: true,
        },
        metadata: {
          type: Object, // width, height, duration, etc.
        },
      },
    ],

    // Location tagging
    location: {
      name: {
        type: String,
        trim: true,
      },
      coordinates: {
        lat: Number,
        lng: Number,
      },
    },

    // Engagement
    upvotes: {
      type: Number,
      default: 0,
      min: 0,
    },
    downvotes: {
      type: Number,
      default: 0,
      min: 0,
    },

    reactions: {
      like: { type: Number, default: 0 },
      love: { type: Number, default: 0 },
      haha: { type: Number, default: 0 },
      wow: { type: Number, default: 0 },
      sad: { type: Number, default: 0 },
      angry: { type: Number, default: 0 },
    },

    // Tracking who reacted (optional but realistic)
    reactedBy: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        reaction: {
          type: String,
          enum: ['like', 'love', 'haha', 'wow', 'sad', 'angry'],
        },
      },
    ],

    // Comments count (denormalized for speed)
    commentsCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Visibility
    privacy: {
      type: String,
      enum: ['public', 'friends', 'private'],
      default: 'public',
      index: true,
    },

    // Post status
    isEdited: {
      type: Boolean,
      default: false,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
votedBy: {
  type: [
    {
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      vote: {
        type: String,
        enum: ['up', 'down'],
      },
    },
  ],
  default: [],
},
    // Sharing / repost
    sharedFrom: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Post',
    },
    shareCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true, // createdAt, updatedAt
  }
);

// Indexes that actually matter
postSchema.index({ createdAt: -1 });
postSchema.index({ author: 1, createdAt: -1 });
postSchema.index({ content: 'text' });

// Plugins
postSchema.plugin(toJSON);
postSchema.plugin(paginate);
postSchema.index({
  content: 'text',
});
/**
 * Soft delete
 */
postSchema.methods.softDelete = async function () {
  this.isDeleted = true;
  await this.save();
};

/**
 * @typedef Post
 */
const Post = mongoose.model('Post', postSchema);

module.exports = Post;