import { DirectMessage, SkillItem, UserProfile } from '../models/skillzvilleModels.js';
import { AuthService } from '../services/authService.js';
import { SkillDataService } from '../services/skillDataService.js';

type DashboardTab = 'teaching' | 'learning' | 'swaps' | 'saved' | 'messages';

const authService = new AuthService();
const skillDataService = new SkillDataService();

function getRequiredElement<T extends HTMLElement>(elementId: string): T {
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error(`Missing required DOM element: #${elementId}`);
  }
  return element as T;
}

async function initializeDashboardPage(): Promise<void> {
  const sessionUser = authService.getCurrentUser();
  if (!sessionUser) {
    window.location.replace('./index.html');
    return;
  }

  let currentUser: UserProfile = sessionUser;
  let activeTab: DashboardTab = 'teaching';

  const welcomeHeading = getRequiredElement<HTMLHeadingElement>('welcome');
  const navUserBadge = getRequiredElement<HTMLSpanElement>('navUserBadge');
  const navLogoutButton = getRequiredElement<HTMLButtonElement>('navLogoutButton');
  const totalCountElement = getRequiredElement<HTMLElement>('total');
  const offersCountElement = getRequiredElement<HTMLElement>('offers');
  const requestsCountElement = getRequiredElement<HTMLElement>('requests');
  const feedbackElement = getRequiredElement<HTMLParagraphElement>('feedback');
  const activeTabTitle = getRequiredElement<HTMLHeadingElement>('activeTabTitle');
  const activeTabSubtitle = getRequiredElement<HTMLParagraphElement>('activeTabSubtitle');
  const mySkillsGrid = getRequiredElement<HTMLElement>('mySkills');

  const tabCountTeaching = getRequiredElement<HTMLElement>('tabCountTeaching');
  const tabCountLearning = getRequiredElement<HTMLElement>('tabCountLearning');
  const tabCountSwaps = getRequiredElement<HTMLElement>('tabCountSwaps');
  const tabCountSaved = getRequiredElement<HTMLElement>('tabCountSaved');
  const tabCountMessages = getRequiredElement<HTMLElement>('tabCountMessages');

  welcomeHeading.textContent = `Welcome, ${currentUser.fullName}!`;
  navUserBadge.textContent = `Signed in: ${currentUser.fullName}`;
  navUserBadge.classList.remove('hiddenElement');
  navLogoutButton.classList.remove('hiddenElement');
  navLogoutButton.addEventListener('click', () => {
    authService.logoutUser();
    window.location.href = './index.html';
  });

  const tabDescriptions: Record<DashboardTab, { title: string; subtitle: string }> = {
    teaching: {
      title: 'Skills Teaching',
      subtitle: 'Manage the skills you offer to share with peers.'
    },
    learning: {
      title: 'Skills Learning',
      subtitle: 'Manage the skills you posted that you want to learn.'
    },
    swaps: {
      title: 'Swap Requests',
      subtitle: 'Respond to incoming swap requests or cancel pending requests you sent.'
    },
    saved: {
      title: 'Saved Skills',
      subtitle: 'Bookmarked skills you want to revisit or swap later.'
    },
    messages: {
      title: 'Messages',
      subtitle: 'Swap inquiries and connection notes from community members.'
    }
  };

  async function renderDashboard(): Promise<void> {
    const [allSkills, allUsers, messages] = await Promise.all([
      skillDataService.getAllSkills(),
      fetch('/api/users').then((res) => res.json() as Promise<UserProfile[]>),
      fetch(`/api/messages?userId=${encodeURIComponent(currentUser.userId)}`).then(
        (res) => res.json() as Promise<DirectMessage[]>
      )
    ]);

    const freshUser = allUsers.find((u) => u.userId === currentUser.userId);
    if (freshUser) {
      currentUser = freshUser;
    }

    const ownedSkills = allSkills.filter((skill) => skill.ownerId === currentUser.userId);
    const offeredSkills = ownedSkills.filter((skill) => skill.listingType === 'offer');
    const requestedSkills = ownedSkills.filter((skill) => skill.listingType === 'request');

    const incomingSwaps = ownedSkills.filter(
      (skill) => skill.status === 'pending' || skill.status === 'matched'
    );
    const outgoingSwaps = allSkills.filter(
      (skill) =>
        skill.requestedByUserId === currentUser.userId &&
        (skill.status === 'pending' || skill.status === 'matched')
    );
    const allSwaps = [...incomingSwaps, ...outgoingSwaps];

    const savedIds = currentUser.savedSkillIds ?? [];
    const savedSkills = allSkills.filter((skill) => savedIds.includes(skill.skillId));
    const inboxMessages = messages.filter((msg) => msg.recipientId === currentUser.userId);

    totalCountElement.textContent = String(ownedSkills.length);
    offersCountElement.textContent = String(offeredSkills.length);
    requestsCountElement.textContent = String(requestedSkills.length);

    tabCountTeaching.textContent = String(offeredSkills.length);
    tabCountLearning.textContent = String(requestedSkills.length);
    tabCountSwaps.textContent = String(allSwaps.length);
    tabCountSaved.textContent = String(savedSkills.length);
    tabCountMessages.textContent = String(inboxMessages.length);

    activeTabTitle.textContent = tabDescriptions[activeTab].title;
    activeTabSubtitle.textContent = tabDescriptions[activeTab].subtitle;

    mySkillsGrid.replaceChildren();

    if (activeTab === 'teaching' || activeTab === 'learning') {
      const list = activeTab === 'teaching' ? offeredSkills : requestedSkills;
      if (list.length === 0) {
        mySkillsGrid.innerHTML = `
          <div class="emptyStateCard" style="grid-column: 1 / -1;">
            <h3>No ${activeTab === 'teaching' ? 'teaching offers' : 'learning requests'} yet</h3>
            <p>Click "+ Post a Skill" to create your first listing.</p>
          </div>
        `;
        return;
      }
      for (const skill of list) {
        mySkillsGrid.append(createOwnedSkillCard(skill));
      }
      return;
    }

    if (activeTab === 'swaps') {
      if (allSwaps.length === 0) {
        mySkillsGrid.innerHTML = `
          <div class="emptyStateCard" style="grid-column: 1 / -1;">
            <h3>No active swap requests</h3>
            <p>Browse the directory to propose a swap, or wait for peers to request your skills.</p>
          </div>
        `;
        return;
      }
      for (const skill of incomingSwaps) {
        mySkillsGrid.append(createSwapCard(skill, 'incoming'));
      }
      for (const skill of outgoingSwaps) {
        mySkillsGrid.append(createSwapCard(skill, 'outgoing'));
      }
      return;
    }

    if (activeTab === 'saved') {
      if (savedSkills.length === 0) {
        mySkillsGrid.innerHTML = `
          <div class="emptyStateCard" style="grid-column: 1 / -1;">
            <h3>No saved skills yet</h3>
            <p>Click "Save" on any listing in Browse Skills to bookmark it here.</p>
          </div>
        `;
        return;
      }
      for (const skill of savedSkills) {
        mySkillsGrid.append(createSavedSkillCard(skill));
      }
      return;
    }

    if (activeTab === 'messages') {
      if (inboxMessages.length === 0) {
        mySkillsGrid.innerHTML = `
          <div class="emptyStateCard" style="grid-column: 1 / -1;">
            <h3>No messages yet</h3>
            <p>Swap requests and member connection notes sent to you will appear here.</p>
          </div>
        `;
        return;
      }
      for (const msg of inboxMessages) {
        mySkillsGrid.append(createMessageCard(msg));
      }
    }
  }

  function createOwnedSkillCard(skill: SkillItem): HTMLElement {
    const card = document.createElement('article');
    card.className = 'skillCard';

    const title = document.createElement('h3');
    title.textContent = skill.title;

    const categoryLine = document.createElement('p');
    categoryLine.textContent = `${skill.skillName} · ${skill.category}`;

    const metaLine = document.createElement('p');
    const modeLabel = skill.listingType === 'offer' ? 'Teach' : 'Learn';
    metaLine.textContent = `${skill.skillLevel} · ${modeLabel} · ${skill.estimatedHours} hours`;

    const desc = document.createElement('p');
    desc.textContent = skill.description;

    const actions = document.createElement('div');
    actions.className = 'dashboardActions';

    const editLink = document.createElement('a');
    editLink.className = 'secondaryButton';
    editLink.textContent = 'Edit';
    editLink.href = `./postSkill.html?id=${encodeURIComponent(skill.skillId)}`;

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'outlineDangerButton';
    deleteButton.textContent = 'Delete';
    deleteButton.addEventListener('click', async () => {
      if (!window.confirm(`Delete "${skill.title}"?`)) return;
      deleteButton.disabled = true;
      await skillDataService.deleteSkill(skill.skillId);
      feedbackElement.textContent = 'Skill deleted.';
      await renderDashboard();
    });

    actions.append(editLink, deleteButton);
    card.append(title, categoryLine, metaLine, desc, actions);
    return card;
  }

  function createSwapCard(skill: SkillItem, direction: 'incoming' | 'outgoing'): HTMLElement {
    const card = document.createElement('article');
    card.className = 'skillCard';

    const badgeRow = document.createElement('div');
    badgeRow.className = 'skillCardTopBadges';
    const dirBadge = document.createElement('span');
    dirBadge.className =
      direction === 'incoming' ? 'listingTypeBadgeOffer' : 'listingTypeBadgeRequest';
    dirBadge.textContent = direction === 'incoming' ? 'Incoming Request' : 'Outgoing Request';

    const statusBadge = document.createElement('span');
    statusBadge.className = 'categoryBadge';
    statusBadge.textContent = skill.status === 'matched' ? 'Accepted / Matched' : 'Pending';
    badgeRow.append(dirBadge, statusBadge);

    const title = document.createElement('h3');
    title.textContent = skill.title;

    const callout = document.createElement('div');
    callout.className =
      skill.status === 'matched'
        ? 'swapStatusCallout swapStatusCalloutMatched'
        : 'swapStatusCallout';

    if (direction === 'incoming') {
      callout.textContent =
        skill.status === 'matched'
          ? `Matched with ${skill.requestedByName ?? 'Member'} (${skill.requestedByEmail ?? ''})`
          : `Requested by ${skill.requestedByName ?? 'Member'} (${skill.requestedByEmail ?? ''})`;
    } else {
      callout.textContent =
        skill.status === 'matched'
          ? `${skill.ownerName} accepted your swap request!`
          : `Waiting for ${skill.ownerName} to respond`;
    }

    const actions = document.createElement('div');
    actions.className = 'dashboardActions';

    const resetSwap = async (feedbackMsg: string): Promise<void> => {
      await skillDataService.updateSkill(skill.skillId, {
        status: 'available',
        requestedByUserId: null,
        requestedByName: null,
        requestedByEmail: null
      });
      feedbackElement.textContent = feedbackMsg;
      await renderDashboard();
    };

    if (direction === 'incoming' && skill.status === 'pending') {
      const acceptButton = document.createElement('button');
      acceptButton.type = 'button';
      acceptButton.className = 'primaryButton';
      acceptButton.textContent = 'Accept Swap';
      acceptButton.addEventListener('click', async () => {
        acceptButton.disabled = true;
        await skillDataService.updateSkill(skill.skillId, { status: 'matched' });
        feedbackElement.textContent = `Accepted swap for "${skill.title}"!`;
        await renderDashboard();
      });

      const declineButton = document.createElement('button');
      declineButton.type = 'button';
      declineButton.className = 'outlineDangerButton';
      declineButton.textContent = 'Decline';
      declineButton.addEventListener('click', async () => {
        declineButton.disabled = true;
        await resetSwap(`Declined swap request for "${skill.title}".`);
      });

      actions.append(acceptButton, declineButton);
    } else {
      const cancelButton = document.createElement('button');
      cancelButton.type = 'button';
      cancelButton.className = 'outlineDangerButton';
      cancelButton.textContent =
        direction === 'outgoing' ? 'Cancel Swap Request' : 'Cancel / Reopen Listing';
      cancelButton.addEventListener('click', async () => {
        cancelButton.disabled = true;
        await resetSwap(`Swap request for "${skill.title}" has been cancelled.`);
      });
      actions.append(cancelButton);
    }

    card.append(badgeRow, title, callout, actions);
    return card;
  }

  function createSavedSkillCard(skill: SkillItem): HTMLElement {
    const card = document.createElement('article');
    card.className = 'skillCard';

    const title = document.createElement('h3');
    title.textContent = skill.title;

    const ownerLine = document.createElement('p');
    ownerLine.textContent = `${skill.skillName} · Offered by ${skill.ownerName}`;

    const desc = document.createElement('p');
    desc.textContent = skill.description;

    const actions = document.createElement('div');
    actions.className = 'dashboardActions';

    if (skill.status === 'available' && skill.ownerId !== currentUser.userId) {
      const swapLink = document.createElement('a');
      swapLink.className = 'primaryButton';
      swapLink.textContent = 'Propose Swap';
      swapLink.href = `./contact.html?skillId=${encodeURIComponent(skill.skillId)}`;
      actions.append(swapLink);
    }

    const unsaveButton = document.createElement('button');
    unsaveButton.type = 'button';
    unsaveButton.className = 'secondaryButton';
    unsaveButton.textContent = 'Remove Saved';
    unsaveButton.addEventListener('click', async () => {
      unsaveButton.disabled = true;
      const response = await fetch(`/api/users/${encodeURIComponent(currentUser.userId)}/saved`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skillId: skill.skillId })
      });
      if (response.ok) {
        const updatedUser = (await response.json()) as UserProfile;
        localStorage.setItem('skillzvilleCurrentUser', JSON.stringify(updatedUser));
        feedbackElement.textContent = `Removed "${skill.title}" from Saved Skills.`;
        await renderDashboard();
      }
    });

    actions.append(unsaveButton);
    card.append(title, ownerLine, desc, actions);
    return card;
  }

function createMessageCard(msg: DirectMessage): HTMLElement {
    const card = document.createElement('article');
    card.className = 'skillCard';

    const topRow = document.createElement('div');
    topRow.className = 'skillCardTopBadges';
    const badge = document.createElement('span');
    badge.className = msg.skillName ? 'listingTypeBadgeOffer' : 'categoryBadge';
    badge.textContent = msg.skillName ? `Swap: ${msg.skillName}` : 'Member Connection';

    const dateSpan = document.createElement('span');
    dateSpan.style.fontSize = '0.8rem';
    dateSpan.style.color = '#526579';
    dateSpan.textContent = msg.sentDate;
    topRow.append(badge, dateSpan);

    const subjectHeading = document.createElement('h3');
    subjectHeading.textContent = msg.subject;

    const senderLine = document.createElement('p');
    senderLine.textContent = `From: ${msg.senderName} (${msg.senderEmail})`;

    const bodyPara = document.createElement('p');
    bodyPara.textContent = msg.body;

    const actions = document.createElement('div');
    actions.className = 'dashboardActions';

    const replyLink = document.createElement('a');
    replyLink.className = 'secondaryButton';
    replyLink.textContent = `Reply to ${msg.senderName}`;
    replyLink.href = `./contact.html?userId=${encodeURIComponent(msg.senderId)}`;

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'outlineDangerButton';
    deleteButton.textContent = 'Delete';
    deleteButton.addEventListener('click', async () => {
      if (!window.confirm(`Delete message "${msg.subject}"?`)) {
        return;
      }
      deleteButton.disabled = true;
      const response = await fetch(
        `/api/messages/${encodeURIComponent(msg.messageId)}`,
        { method: 'DELETE' }
      );
      if (response.ok) {
        feedbackElement.textContent = 'Message deleted.';
        await renderDashboard();
      } else {
        feedbackElement.textContent = 'Unable to delete message.';
        deleteButton.disabled = false;
      }
    });

    actions.append(replyLink, deleteButton);

    card.append(topRow, subjectHeading, senderLine, bodyPara, actions);
    return card;
  }

  const tabButtons = document.querySelectorAll<HTMLButtonElement>('.dashboardTabButton');
  tabButtons.forEach((button) => {
    button.addEventListener('click', async () => {
      tabButtons.forEach((btn) => btn.classList.remove('dashboardTabButtonActive'));
      button.classList.add('dashboardTabButtonActive');
      activeTab = (button.dataset.tab as DashboardTab) ?? 'teaching';
      await renderDashboard();
    });
  });

  await renderDashboard();
}

initializeDashboardPage().catch(() => {
  const feedbackElement = document.getElementById('feedback');
  if (feedbackElement) {
    feedbackElement.textContent = 'Unable to load dashboard. Check the local server.';
  }
});