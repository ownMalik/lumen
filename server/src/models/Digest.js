import mongoose from 'mongoose';

const digestSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: 'global' },
    title: { type: String, required: true },
    summary: { type: String, required: true },
    themes: { type: [String], default: [] },
    highlights: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Spark' }], default: [] },
    model: { type: String, default: '' },
  },
  { timestamps: true }
);

digestSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export const Digest = mongoose.model('Digest', digestSchema);
