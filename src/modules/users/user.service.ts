import { User } from './user.model.js';
import { fail } from '../../utils/http.js';
export const update = (id: string, data: object) => User.findByIdAndUpdate(id, data, { new: true });
export const list = () => User.find().sort({ _id: -1 });
export const verify = async (id: string, isVerified: boolean) => (await User.findOneAndUpdate({ _id: id, role: 'operator' }, { isVerified }, { new: true })) ?? fail(404, 'Operator not found');
