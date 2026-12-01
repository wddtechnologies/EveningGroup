import { AuthService } from '../services/authService.js';
import { SkillDataService } from '../services/skillDataService.js';
import { SKILL_CATEGORIES, SkillCategory, SkillLevel, ListingType } from '../models/skillzvilleModels.js';
const auth = new AuthService(); const data = new SkillDataService();
const el = (id: string) => document.getElementById(id)!;
async function init() {
  const user = auth.getCurrentUser();
  if (!user) { location.replace('./index.html'); return; }
  el('navUserBadge').textContent = `Signed in: ${user.fullName}`;
  el('navUserBadge').classList.remove('hiddenElement'); el('navLogoutButton').classList.remove('hiddenElement');
  el('navLogoutButton').onclick = () => { auth.logoutUser(); location.href = './index.html'; };
  const form = el('skillForm') as HTMLFormElement;
  const category = el('category') as HTMLSelectElement;
  for (const name of SKILL_CATEGORIES) category.add(new Option(name,name));
  const id = new URLSearchParams(location.search).get('id');
  if (id) {
    const skill = (await data.getAllSkills()).find(s => s.skillId === id && s.ownerId === user.userId);
    if (!skill) { el('feedback').textContent = 'Skill not found or not owned by you.'; form.hidden = true; return; }
    el('editorTitle').textContent = 'Edit Skill';
    for (const key of ['title','skillName','category','skillLevel','listingType','estimatedHours','description'] as const) (form.elements.namedItem(key) as HTMLInputElement).value = String(skill[key]);
  }
  form.onsubmit = async event => {
    event.preventDefault(); const values = new FormData(form); const get = (key:string) => String(values.get(key) ?? '').trim();
    const fields = {title:get('title'),skillName:get('skillName'),category:get('category') as SkillCategory,skillLevel:get('skillLevel') as SkillLevel,listingType:get('listingType') as ListingType,estimatedHours:Number(get('estimatedHours')),description:get('description')};
    if (!fields.title || !fields.skillName || !fields.description) { el('feedback').textContent = 'Complete all required fields.'; return; }
    const button = form.querySelector('button')!; button.disabled = true;
    try {
      if (id) { const updated = await data.updateSkill(id,fields); if (!updated) throw new Error('Missing skill'); }
      else await data.createSkill({...fields,ownerId:user.userId,ownerName:user.fullName,ownerEmail:user.email});
      location.href = './dashboard.html';
    } catch { el('feedback').textContent = 'Unable to save skill.'; button.disabled = false; }
  };
}
init().catch(() => { el('feedback').textContent = 'Unable to load editor.'; el('skillForm').hidden = true; });
