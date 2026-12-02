import { AuthService } from '../services/authService.js';
import { SkillDataService } from '../services/skillDataService.js';
import {
  ListingType,
  SKILL_CATEGORIES,
  SkillCategory,
  SkillLevel
} from '../models/skillzvilleModels.js';

const authService = new AuthService();
const skillDataService = new SkillDataService();

function getRequiredElement<T extends HTMLElement>(elementId: string): T {
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error(`Missing required DOM element: #${elementId}`);
  }
  return element as T;
}

function showEditorFeedback(feedbackElement: HTMLElement, message: string): void {
  feedbackElement.textContent = message;
  feedbackElement.classList.remove('hiddenElement', 'feedbackSuccess');
  feedbackElement.classList.add('feedbackBanner', 'feedbackError');
}

async function initializePostSkillPage(): Promise<void> {
  const feedbackElement = getRequiredElement<HTMLParagraphElement>('feedback');
  const skillForm = getRequiredElement<HTMLFormElement>('skillForm');
  const categorySelect = getRequiredElement<HTMLSelectElement>('category');
  const editorTitle = getRequiredElement<HTMLHeadingElement>('editorTitle');
  const navUserBadge = getRequiredElement<HTMLSpanElement>('navUserBadge');
  const navLogoutButton = getRequiredElement<HTMLButtonElement>('navLogoutButton');

  const currentUser = authService.getCurrentUser();
  if (!currentUser) {
    window.location.replace('./index.html');
    return;
  }

  navUserBadge.textContent = `Signed in: ${currentUser.fullName}`;
  navUserBadge.classList.remove('hiddenElement');
  navLogoutButton.classList.remove('hiddenElement');
  navLogoutButton.addEventListener('click', () => {
    authService.logoutUser();
    window.location.href = './index.html';
  });

  for (const categoryName of SKILL_CATEGORIES) {
    categorySelect.add(new Option(categoryName, categoryName));
  }

  const editingSkillId = new URLSearchParams(window.location.search).get('id');

  if (editingSkillId) {
    const allSkills = await skillDataService.getAllSkills();
    const existingSkill = allSkills.find(
      (skill) => skill.skillId === editingSkillId && skill.ownerId === currentUser.userId
    );

    if (!existingSkill) {
      showEditorFeedback(feedbackElement, 'Skill not found or not owned by you.');
      skillForm.hidden = true;
      return;
    }

    editorTitle.textContent = 'Edit Skill';
    const editableFieldNames = [
      'title',
      'skillName',
      'category',
      'skillLevel',
      'listingType',
      'estimatedHours',
      'description'
    ] as const;

    for (const fieldName of editableFieldNames) {
      const formControl = skillForm.elements.namedItem(fieldName) as
        | HTMLInputElement
        | HTMLSelectElement
        | HTMLTextAreaElement
        | null;
      if (formControl) {
        formControl.value = String(existingSkill[fieldName]);
      }
    }
  }

  skillForm.addEventListener('submit', async (event: Event) => {
    event.preventDefault();
    const formData = new FormData(skillForm);
    const getTrimmedField = (fieldName: string): string =>
      String(formData.get(fieldName) ?? '').trim();

    const skillPayload = {
      title: getTrimmedField('title'),
      skillName: getTrimmedField('skillName'),
      category: getTrimmedField('category') as SkillCategory,
      skillLevel: getTrimmedField('skillLevel') as SkillLevel,
      listingType: getTrimmedField('listingType') as ListingType,
      estimatedHours: Number(getTrimmedField('estimatedHours')),
      description: getTrimmedField('description')
    };

    if (!skillPayload.title || !skillPayload.skillName || !skillPayload.description) {
      showEditorFeedback(feedbackElement, 'Complete all required fields.');
      return;
    }

    const submitButton = skillForm.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (submitButton) {
      submitButton.disabled = true;
    }

    try {
      if (editingSkillId) {
        const updatedSkill = await skillDataService.updateSkill(editingSkillId, skillPayload);
        if (!updatedSkill) {
          throw new Error('Skill could not be found on the server.');
        }
      } else {
        await skillDataService.createSkill({
          ...skillPayload,
          ownerId: currentUser.userId,
          ownerName: currentUser.fullName,
          ownerEmail: currentUser.email
        });
      }

      window.location.href = './dashboard.html';
    } catch (error) {
      showEditorFeedback(
        feedbackElement,
        error instanceof Error ? error.message : 'Unable to save skill.'
      );
      if (submitButton) {
        submitButton.disabled = false;
      }
    }
  });
}

initializePostSkillPage().catch((error: unknown) => {
  const feedbackElement = document.getElementById('feedback');
  const skillForm = document.getElementById('skillForm') as HTMLFormElement | null;
  if (feedbackElement) {
    showEditorFeedback(
      feedbackElement,
      error instanceof Error ? error.message : 'Unable to load editor.'
    );
  }
  if (skillForm) {
    skillForm.hidden = true;
  }
});