import mongoose from 'mongoose';

// A single document holding everything on the site that isn't a project:
// personal info, experience/education timeline, skills and services.
const profileSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', unique: true },
    profile: { type: mongoose.Schema.Types.Mixed, default: {} },
    timeline: { type: [mongoose.Schema.Types.Mixed], default: [] },
    skills: { type: [mongoose.Schema.Types.Mixed], default: [] },
    services: { type: [mongoose.Schema.Types.Mixed], default: [] },
  },
  { timestamps: true, minimize: false }
);

export default mongoose.model('Profile', profileSchema);
