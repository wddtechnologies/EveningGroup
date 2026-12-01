import { AuthService } from '../services/authService.js';
import { SkillDataService } from '../services/skillDataService.js';
const auth = new AuthService();
const data = new SkillDataService();
const el = (id: string) => document.getElementById(id)!;
async function init() {
  const user = auth.getCurrentUser();
  if (!user) { location.replace('./index.html'); return; }
  el('welcome').textContent = `Welcome, ${user.fullName}!`;
  el('navUserBadge').textContent = `Signed in: ${user.fullName}`;
  el('navUserBadge').classList.remove('hiddenElement');
  el('navLogoutButton').classList.remove('hiddenElement');
  el('navLogoutButton').onclick = () => { auth.logoutUser(); location.href = './index.html'; };
  async function render() {
    const {offeredSkills, requestedSkills} = await data.getSkillsByOwner(user!.userId);
    const skills = [...offeredSkills, ...requestedSkills];
    el('total').textContent = String(skills.length);
    el('offers').textContent = String(offeredSkills.length);
    el('requests').textContent = String(requestedSkills.length);
    const grid = el('mySkills'); grid.replaceChildren();
    if (!skills.length) grid.textContent = 'No skills yet. Post your first skill!';
    for (const skill of skills) {
      const card = document.createElement('article'); card.className = 'skillCard';
      for (const [tag, value] of [['h3',skill.title],['p',`${skill.skillName} · ${skill.category}`],['p',`${skill.skillLevel} · ${skill.listingType === 'offer' ? 'Teach' : 'Learn'} · ${skill.estimatedHours} hours`],['p',skill.description]]) {
        const node = document.createElement(tag); node.textContent = value; card.append(node);
      }
      const actions = document.createElement('div'); actions.className = 'dashboardActions';
      const edit = document.createElement('a'); edit.className = 'secondaryButton'; edit.textContent = 'Edit'; edit.href = './postSkill.html?id=' + encodeURIComponent(skill.skillId);
      const remove = document.createElement('button'); remove.className = 'outlineDangerButton'; remove.textContent = 'Delete';
      remove.onclick = async () => { if (!confirm(`Delete ${skill.title}?`)) return; remove.disabled = true; try { await data.deleteSkill(skill.skillId); await render(); el('feedback').textContent = 'Skill deleted.'; } catch { el('feedback').textContent = 'Unable to delete skill.'; remove.disabled = false; } };
      actions.append(edit,remove); card.append(actions); grid.append(card);
    }
  }
  await render();
}
init().catch(() => { el('feedback').textContent = 'Unable to load dashboard. Check the local server.'; });
