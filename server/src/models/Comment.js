import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema(
  {
    spark: { type: mongoose.Schema.Types.ObjectId, ref: 'Spark', required: true, index: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    body: { type: String, required: true, trim: true, maxlength: 1200 },
  },
  { timestamps: true }
);

commentSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export const Comment = mongoose.model('Comment', commentSchema);
