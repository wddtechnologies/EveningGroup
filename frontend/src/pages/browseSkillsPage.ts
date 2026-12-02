import {
  ListingType,
  SKILL_CATEGORIES,
  SkillCategory,
  SkillItem,
  UserProfile
} from '../models/skillzvilleModels.js';
import { AuthService } from '../services/authService.js';
import { SkillDataService } from '../services/skillDataService.js';

const authService = new AuthService();
const skillDataService = new SkillDataService();

let selectedCategory: SkillCategory | 'All' = 'All';
let selectedListingType: ListingType | 'all' = 'all';
let currentSearchQuery = '';

const skillSearchInput = document.getElementById('skillSearchInput') as HTMLInputElement;
const categoryFilterSelect = document.getElementById('categoryFilterSelect') as HTMLSelectElement;
const skillsGridContainer = document.getElementById('skillsGridContainer') as HTMLElement;
const resultsCountLabel = document.getElementById('resultsCountLabel') as HTMLSpanElement;
const clearFiltersButton = document.getElementById('clearFiltersButton') as HTMLButtonElement;
const browseToastBanner = document.getElementById('browseToastBanner') as HTMLDivElement;

const navUserBadge = document.getElementById('navUserBadge') as HTMLSpanElement;
const navLogoutButton = document.getElementById('navLogoutButton') as HTMLButtonElement;

function renderNavbarSession(): void {
  const currentUser = authService.getCurrentUser();
  if (currentUser) {
    navUserBadge.textContent = `Signed in: ${currentUser.fullName}`;
    navUserBadge.classList.remove('hiddenElement');
    navLogoutButton.classList.remove('hiddenElement');
  } else {
    navUserBadge.classList.add('hiddenElement');
    navLogoutButton.classList.add('hiddenElement');
  }
}

function showBrowseToast(message: string): void {
  browseToastBanner.textContent = message;
  browseToastBanner.classList.remove('hiddenElement');
  window.setTimeout(() => {
    browseToastBanner.classList.add('hiddenElement');
  }, 3500);
}

function populateCategoryDropdown(): void {
  categoryFilterSelect.replaceChildren();
  categoryFilterSelect.add(new Option('All Categories', 'All'));

  for (const category of SKILL_CATEGORIES) {
    categoryFilterSelect.add(new Option(category, category));
  }

  categoryFilterSelect.value = selectedCategory;
}

function escapeHtml(rawText: string): string {
  const tempDiv = document.createElement('div');
  tempDiv.textContent = rawText;
  return tempDiv.innerHTML;
}

function createSkillCardElement(skill: SkillItem): HTMLElement {
  const cardArticle = document.createElement('article');
  cardArticle.className = 'skillCard';

  const typeBadgeClass =
    skill.listingType === 'offer' ? 'listingTypeBadgeOffer' : 'listingTypeBadgeRequest';
  const typeBadgeLabel = skill.listingType === 'offer' ? 'Skill Offered' : 'Want to Learn';

  const currentUser = authService.getCurrentUser();
  const isOwnListing = currentUser?.userId === skill.ownerId;
  const isPending = skill.status === 'pending';
  const isMatched = skill.status === 'matched';

  const savedSkillIds = currentUser?.savedSkillIds ?? [];
  const isSaved = savedSkillIds.includes(skill.skillId);
  const bookmarkButtonHtml =
    currentUser && !isOwnListing
      ? `<button
          type="button"
          class="bookmarkIconButton ${isSaved ? 'bookmarkIconButtonSaved' : ''}"
          data-skill-id="${escapeHtml(skill.skillId)}"
          aria-label="${isSaved ? 'Remove from saved skills' : 'Save skill'}"
          aria-pressed="${isSaved}"
          title="${isSaved ? 'Saved — click to remove' : 'Save skill for later'}"
        >${isSaved ? '★' : '☆'}</button>`
      : '';

  let actionButtonHtml = '';
  if (isOwnListing) {
    actionButtonHtml = `<span class="categoryBadge">Your Listing</span>`;
  } else if (isMatched) {
    actionButtonHtml = `<span class="listingTypeBadgeOffer">Swap Matched</span>`;
  } else if (isPending) {
    const requestedByLabel =
      skill.requestedByUserId === currentUser?.userId ? 'Swap Requested by You' : 'Swap Pending';
    actionButtonHtml = `<button type="button" class="secondaryButton" disabled>${requestedByLabel}</button>`;
  } else {
    actionButtonHtml = `<button type="button" class="primaryButton proposeSwapButton" data-skill-id="${escapeHtml(skill.skillId)}">Propose Swap</button>`;
  }

  cardArticle.innerHTML = `
    <div>
      <div class="skillCardTopBadges">
        <span class="${typeBadgeClass}">${typeBadgeLabel}</span>
        <div class="skillCardBadgeCluster">
          <span class="categoryBadge">${escapeHtml(skill.category)}</span>
          ${bookmarkButtonHtml}
        </div>
      </div>
      <h2 class="skillCardTitle">${escapeHtml(skill.title)}</h2>
      <p class="skillTopicLine">${escapeHtml(skill.skillName)} • ${escapeHtml(skill.skillLevel)} (${skill.estimatedHours} hr)</p>
      <p class="skillDescription">${escapeHtml(skill.description)}</p>
    </div>

    <div class="skillCardFooter">
      <div>
        <a
          href="./members.html?userId=${encodeURIComponent(skill.ownerId)}"
          class="ownerProfileLink"
          title="View ${escapeHtml(skill.ownerName)}'s bio and skills"
        >${escapeHtml(skill.ownerName)} <span aria-hidden="true">↗</span></a><br />
        <span>Posted ${escapeHtml(skill.createdDate)}</span>
      </div>
      <div>
        ${actionButtonHtml}
      </div>
    </div>
  `;

  const bookmarkButton = cardArticle.querySelector<HTMLButtonElement>('.bookmarkIconButton');
  if (bookmarkButton) {
    bookmarkButton.addEventListener('click', async () => {
      const signedInUser = authService.getCurrentUser();
      if (!signedInUser) {
        window.location.href = './index.html';
        return;
      }

      bookmarkButton.disabled = true;
      const response = await fetch(
        `/api/users/${encodeURIComponent(signedInUser.userId)}/saved`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ skillId: skill.skillId })
        }
      );

      if (response.ok) {
        const updatedUser = (await response.json()) as UserProfile;
        localStorage.setItem('skillzvilleCurrentUser', JSON.stringify(updatedUser));
        const nowSaved = (updatedUser.savedSkillIds ?? []).includes(skill.skillId);
        showBrowseToast(
          nowSaved
            ? `Saved "${skill.skillName}" to your Dashboard!`
            : `Removed "${skill.skillName}" from Saved Skills.`
        );
        await refreshSkillGrid();
      } else {
        bookmarkButton.disabled = false;
      }
    });
  }

  const proposeButton = cardArticle.querySelector<HTMLButtonElement>('.proposeSwapButton');
  if (proposeButton) {
    proposeButton.addEventListener('click', () => {
      const signedInUser = authService.getCurrentUser();
      if (!signedInUser) {
        window.location.href = './index.html';
        return;
      }

      const queryParams = new URLSearchParams({
        skillId: skill.skillId
      });
      window.location.href = `./contact.html?${queryParams.toString()}`;
    });
  }

  return cardArticle;
}

async function refreshSkillGrid(): Promise<void> {
  const matchingSkills = await skillDataService.filterSkills({
    searchQuery: currentSearchQuery,
    category: selectedCategory,
    listingType: selectedListingType
  });

  resultsCountLabel.textContent = `Showing ${matchingSkills.length} skill ${matchingSkills.length === 1 ? 'listing' : 'listings'}`;
  skillsGridContainer.innerHTML = '';

  if (matchingSkills.length === 0) {
    skillsGridContainer.innerHTML = `
      <div class="emptyStateCard" style="grid-column: 1 / -1;">
        <h3>No matching skills found</h3>
        <p>Try clearing your search term or switching back to "All Categories".</p>
      </div>
    `;
    return;
  }

  matchingSkills.forEach((skill) => {
    const cardElement = createSkillCardElement(skill);
    skillsGridContainer.appendChild(cardElement);
  });
}

async function initializeBrowsePage(): Promise<void> {
  renderNavbarSession();

  const urlParams = new URLSearchParams(window.location.search);
  const swapToastMessage = urlParams.get('swapSent');
  if (swapToastMessage) {
    showBrowseToast(swapToastMessage);
    window.history.replaceState({}, '', './browse.html');
  }

  populateCategoryDropdown();
  await refreshSkillGrid();

  categoryFilterSelect.addEventListener('change', () => {
    selectedCategory = categoryFilterSelect.value as SkillCategory | 'All';
    refreshSkillGrid();
  });

  skillSearchInput.addEventListener('input', () => {
    currentSearchQuery = skillSearchInput.value;
    refreshSkillGrid();
  });

  const typeToggleButtons = document.querySelectorAll<HTMLButtonElement>('.typeToggleButton');
  typeToggleButtons.forEach((button) => {
    button.addEventListener('click', () => {
      typeToggleButtons.forEach((btn) => btn.classList.remove('typeToggleButtonActive'));
      button.classList.add('typeToggleButtonActive');
      selectedListingType = (button.dataset.listingType as ListingType | 'all') ?? 'all';
      refreshSkillGrid();
    });
  });

  clearFiltersButton.addEventListener('click', () => {
    selectedCategory = 'All';
    selectedListingType = 'all';
    currentSearchQuery = '';
    skillSearchInput.value = '';
    categoryFilterSelect.value = 'All';

    typeToggleButtons.forEach((btn) => {
      btn.classList.toggle('typeToggleButtonActive', btn.dataset.listingType === 'all');
    });

    refreshSkillGrid();
  });

  navLogoutButton.addEventListener('click', () => {
    authService.logoutUser();
    renderNavbarSession();
    refreshSkillGrid();
  });
}

initializeBrowsePage();