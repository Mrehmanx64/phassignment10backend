import { Crop } from './crop.model.js';
import { Batch } from '../batches/batch.model.js';
import { fail } from '../../utils/http.js';
const slug = (s: string) => s.toLowerCase().trim().replace(/\s+/g, '-');
export const list = () => Crop.find({ isActive: true }).sort('name');
export const create = (d: any) => Crop.create({ ...d, slug: slug(d.name) });
export const update = async (id: string, d: any) => (await Crop.findByIdAndUpdate(id, { ...d, ...(d.name && { slug: slug(d.name) }) }, { new: true })) ?? fail(404, 'Crop not found');
export const remove = async (id: string) => {
  if (await Batch.exists({ cropId: id })) fail(409, 'This crop is used by a batch. Make it inactive instead.');
  await Crop.findByIdAndDelete(id);
};
