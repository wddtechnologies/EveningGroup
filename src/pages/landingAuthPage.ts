import { AuthService } from '../services/authService.js';
import { SkillDataService } from '../services/skillDataService.js';

const authService = new AuthService('./data/skillzvilleSeed.json');
const skillDataService = new SkillDataService('./data/skillzvilleSeed.json');

const loginForm = document.getElementById('loginForm') as HTMLFormElement;
const registerForm = document.getElementById('registerForm') as HTMLFormElement;
const showLoginTabButton = document.getElementById('showLoginTabButton') as HTMLButtonElement;
const showRegisterTabButton = document.getElementById('showRegisterTabButton') as HTMLButtonElement;
const authFeedbackBanner = document.getElementById('authFeedbackBanner') as HTMLDivElement;

const authFormsWrapper = document.getElementById('authFormsWrapper') as HTMLDivElement;
const loggedInSummaryPanel = document.getElementById('loggedInSummaryPanel') as HTMLDivElement;
const loggedInWelcomeText = document.getElementById('loggedInWelcomeText') as HTMLParagraphElement;

const navUserBadge = document.getElementById('navUserBadge') as HTMLSpanElement;
const navLogoutButton = document.getElementById('navLogoutButton') as HTMLButtonElement;

function displayFeedback(message: string, isSuccess: boolean): void {
  authFeedbackBanner.textContent = message;
  authFeedbackBanner.classList.remove('hiddenElement', 'feedbackError', 'feedbackSuccess');
  authFeedbackBanner.classList.add(isSuccess ? 'feedbackSuccess' : 'feedbackError');
}

function clearFeedback(): void {
  authFeedbackBanner.classList.add('hiddenElement');
  authFeedbackBanner.textContent = '';
}

function switchAuthTab(activeTab: 'login' | 'register'): void {
  clearFeedback();
  if (activeTab === 'login') {
    loginForm.classList.remove('hiddenElement');
    registerForm.classList.add('hiddenElement');
    showLoginTabButton.classList.add('authTabButtonActive');
    showRegisterTabButton.classList.remove('authTabButtonActive');
  } else {
    registerForm.classList.remove('hiddenElement');
    loginForm.classList.add('hiddenElement');
    showRegisterTabButton.classList.add('authTabButtonActive');
    showLoginTabButton.classList.remove('authTabButtonActive');
  }
}

function updateSessionView(): void {
  const currentUser = authService.getCurrentUser();

  if (currentUser) {
    navUserBadge.textContent = `Signed in: ${currentUser.fullName}`;
    navUserBadge.classList.remove('hiddenElement');
    navLogoutButton.classList.remove('hiddenElement');

    authFormsWrapper.classList.add('hiddenElement');
    loggedInSummaryPanel.classList.remove('hiddenElement');
    loggedInWelcomeText.textContent = `Welcome back, ${currentUser.fullName}! Jump into the directory to browse available skills or head to your dashboard to manage your offers and learning goals.`;
  } else {
    navUserBadge.classList.add('hiddenElement');
    navLogoutButton.classList.add('hiddenElement');

    authFormsWrapper.classList.remove('hiddenElement');
    loggedInSummaryPanel.classList.add('hiddenElement');
  }
}

async function initializeLandingPage(): Promise<void> {
  // Pre-seed both users and skills in localStorage on initial load
  await Promise.all([
    authService.initializeUsers(),
    skillDataService.initializeSkills()
  ]);

  updateSessionView();

  showLoginTabButton.addEventListener('click', () => switchAuthTab('login'));
  showRegisterTabButton.addEventListener('click', () => switchAuthTab('register'));

  loginForm.addEventListener('submit', async (event: Event) => {
    event.preventDefault();
    const emailInput = document.getElementById('loginEmailInput') as HTMLInputElement;
    const passwordInput = document.getElementById('loginPasswordInput') as HTMLInputElement;

    const authResult = await authService.loginUser(emailInput.value, passwordInput.value);
    if (!authResult.success) {
      displayFeedback(authResult.message, false);
      return;
    }

    displayFeedback(authResult.message, true);
    updateSessionView();
    window.location.href = './dashboard.html';
  });

  registerForm.addEventListener('submit', async (event: Event) => {
    event.preventDefault();
    const fullNameInput = document.getElementById('registerFullNameInput') as HTMLInputElement;
    const emailInput = document.getElementById('registerEmailInput') as HTMLInputElement;
    const passwordInput = document.getElementById('registerPasswordInput') as HTMLInputElement;
    const bioInput = document.getElementById('registerBioInput') as HTMLTextAreaElement;

    const authResult = await authService.registerUser(
      fullNameInput.value,
      emailInput.value,
      passwordInput.value,
      bioInput.value
    );

    if (!authResult.success) {
      displayFeedback(authResult.message, false);
      return;
    }

    displayFeedback(authResult.message, true);
    updateSessionView();
    window.location.href = './dashboard.html';
  });

  const demoButtons = document.querySelectorAll<HTMLButtonElement>('.demoLoginButton');
  demoButtons.forEach((button) => {
    button.addEventListener('click', async () => {
      const demoEmail = button.dataset.email ?? '';
      const authResult = await authService.loginUser(demoEmail, 'password123');
      if (authResult.success) {
        window.location.href = './dashboard.html';
      }
    });
  });

  navLogoutButton.addEventListener('click', () => {
    authService.logoutUser();
    updateSessionView();
  });
}

initializeLandingPage();