import mongoose from 'mongoose';

export const CATEGORIES = ['Ideas', 'Design', 'Code', 'Story', 'Science', 'Culture', 'AI Experiments'];
export const COVERS = ['aurora', 'ember', 'nebula', 'mint', 'sunset', 'ocean', 'mono', 'lime'];

const sparkSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    body: { type: String, required: true, trim: true, maxlength: 6000 },
    tags: { type: [String], default: [] },
    category: { type: String, enum: CATEGORIES, default: 'Ideas', index: true },
    cover: { type: String, enum: COVERS, default: 'aurora' },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    likes: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], default: [] },
    saves: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], default: [] },
    remixOf: { type: mongoose.Schema.Types.ObjectId, ref: 'Spark', default: null },
    aiGenerated: { type: Boolean, default: false },
    aiHook: { type: String, default: '' },
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

sparkSchema.index({ createdAt: -1 });
sparkSchema.index({ tags: 1 });
sparkSchema.index({ title: 'text', body: 'text', tags: 'text' });

sparkSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export const Spark = mongoose.model('Spark', sparkSchema);
