// Loads content.json into MongoDB. Run with: npm run seed
// Pass --force to overwrite projects/profile that already exist.
import { readFile } from 'node:fs/promises';
import mongoose from 'mongoose';
import Project from '../models/Project.js';
import Profile from '../models/Profile.js';

const force = process.argv.includes('--force');
const content = JSON.parse(await readFile(new URL('./content.json', import.meta.url), 'utf8'));

await mongoose.connect(process.env.MONGODB_URI);

const existing = await Project.countDocuments();
if (existing && !force) {
  console.log(`Database already has ${existing} projects. Run "npm run seed -- --force" to replace them.`);
} else {
  await Project.deleteMany({});
  await Project.insertMany(content.projects);
  console.log(`Inserted ${content.projects.length} projects`);
}

const hasProfile = await Profile.exists({ key: 'main' });
if (!hasProfile || force) {
  const { profile, timeline, skills, services } = content;
  await Profile.findOneAndUpdate(
    { key: 'main' },
    { profile, timeline, skills, services },
    { upsert: true }
  );
  console.log('Profile saved');
}

await mongoose.disconnect();
