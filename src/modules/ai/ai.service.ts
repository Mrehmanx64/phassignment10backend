import { env } from '../../config/env.js';
import { Crop } from '../crops/crop.model.js';
import { Batch } from '../batches/batch.model.js';
import { view } from '../batches/batch.service.js';
import { fail } from '../../utils/http.js';
export async function chat(message: string) {
  const crops = await Crop.find({ isActive: true }).select('name category season -_id').lean();
  const open = (await Batch.find({ status: 'open', availableKg: { $gt: 0 }, harvestDate: { $gt: new Date() } }).limit(40)).map(view)
    .map(({ title, cropName, district, pricePerKg, availableKg, minOrderKg, harvestDate, farmName }: any) => ({ title, cropName, district, pricePerKg, availableKg, minOrderKg, harvestDate, farmName }));
  const system = `You are KrishiHaat's harvest assistant for buyers in Bangladesh. Stay on produce and pre-orders. Never invent availability, prices, dates or farms: use only this data. If it is not there, say so. Plain text. Data: ${JSON.stringify({ crops, open })}`;
  return generate(system, message);
}
async function generate(system: string, message: string) {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${env.GEMINI_MODEL}:generateContent`, { method: 'POST', signal: AbortSignal.timeout(20000),
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
    body: JSON.stringify({ system_instruction: { parts: [{ text: system }] }, contents: [{ parts: [{ text: message }] }] }) }).catch(() => fail(502, 'AI is unavailable'));
  if (!res.ok) console.error('Gemini error', env.GEMINI_MODEL, res.status, (await res.text()).slice(0, 500));
  if (!res.ok) fail(res.status === 429 ? 429 : 502, res.status === 429 ? 'AI limit reached. Try again later.' : 'AI is unavailable');
  const out: any = await res.json();
  return { reply: out.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join('') || 'No answer. Try rephrasing.' };
}
export const describe = (d: { cropName: string; district: string; keywords: string }) => generate('Write a short, honest harvest listing description (under 60 words, plain text) for a Bangladeshi farm marketplace. Do not invent certifications or prices.', JSON.stringify(d));
