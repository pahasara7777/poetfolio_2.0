import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    subtitle: { type: String, trim: true, maxlength: 160, default: '' },
    kind: { type: String, enum: ['Personal', 'Final Year', 'Academic', 'Client', 'Work', 'Team'], default: 'Personal' },
    // private = code isn't public (office / client / private repo)
    isPrivate: { type: Boolean, default: false },
    company: { type: String, trim: true, default: '' },
    // Used for the filter chips on the site: web | mobile | ai | backend
    categories: [{ type: String, trim: true }],
    summary: { type: String, required: true, maxlength: 600 },
    highlights: [{ type: String, maxlength: 300 }],
    tech: [{ type: String, trim: true }],
    github: { type: String, default: '' },
    live: { type: String, default: '' },
    image: { type: String, default: '' },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('Project', projectSchema);
