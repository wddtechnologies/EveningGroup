/* =========================================
   SKILLZVILLE - CONTACT PAGE
   Student 2 - Forms Development

   Features:
   - Authentication verification
   - Automatic user information
   - Selected skill integration
   - Recipient information
   - Automatic subject and connection reason
   - Form validation
   - Live character counter
   - Simulated swap request
   - Skill status update
   - Reset functionality
   - Error handling
========================================= */

import { AuthService } from '../services/authService.js';
import { SkillDataService } from '../services/skillDataService.js';
import { SkillItem, UserProfile } from '../models/skillzvilleModels.js';

const auth = new AuthService();

const skillDataService = new SkillDataService();

/* =========================================
   CONTACT FORM MODEL
========================================= */

interface ContactFormData {
    fullName: string;
    email: string;
    reason: string;
    subject: string;
    message: string;
    agreement: boolean;
}

/* =========================================
   INITIALIZE CONTACT PAGE
========================================= */

async function initContactPage(): Promise<void> {

    const user = auth.getCurrentUser();

    // Protect the contact page.
    if (!user) {
        location.replace('./index.html');
        return;
    }

    const currentUser = user;

    /* =====================================
       NAVIGATION
    ===================================== */

    const navUserBadge = document.getElementById(
        'navUserBadge'
    ) as HTMLElement;

    const navLogoutButton = document.getElementById(
        'navLogoutButton'
    ) as HTMLButtonElement;

    navUserBadge.textContent =
        `Signed in: ${currentUser.fullName}`;

    navUserBadge.classList.remove('hiddenElement');
    navLogoutButton.classList.remove('hiddenElement');

    navLogoutButton.addEventListener('click', () => {

        auth.logoutUser();

        location.href = './index.html';
    });

    /* =====================================
       FORM ELEMENTS
    ===================================== */

    const form = document.getElementById(
        'contactForm'
    ) as HTMLFormElement;

    const fullName = document.getElementById(
        'fullName'
    ) as HTMLInputElement;

    const email = document.getElementById(
        'email'
    ) as HTMLInputElement;

    const reason = document.getElementById(
        'reason'
    ) as HTMLSelectElement;

    const subject = document.getElementById(
        'subject'
    ) as HTMLInputElement;

    const message = document.getElementById(
        'message'
    ) as HTMLTextAreaElement;

    const agreement = document.getElementById(
        'agreement'
    ) as HTMLInputElement;

    const characterCounter = document.getElementById(
        'characterCounter'
    ) as HTMLElement;

    const successMessage = document.getElementById(
        'successMessage'
    ) as HTMLElement;

    const submissionError = document.getElementById(
        'submissionError'
    ) as HTMLElement;

    const resetButton = document.getElementById(
        'resetContactButton'
    ) as HTMLButtonElement;

    const submitButton = document.getElementById(
        'submitContactButton'
    ) as HTMLButtonElement;

    /* =====================================
       SELECTED SKILL ELEMENTS
    ===================================== */

    const selectedSkillPanel = document.getElementById(
        'selectedSkillPanel'
    ) as HTMLElement;

    const recipientName = document.getElementById(
        'recipientName'
    ) as HTMLElement;

    const selectedSkillName = document.getElementById(
        'selectedSkillName'
    ) as HTMLElement;

    const selectedSkillCategory = document.getElementById(
        'selectedSkillCategory'
    ) as HTMLElement;

    const selectedSkillLevel = document.getElementById(
        'selectedSkillLevel'
    ) as HTMLElement;

    /* =====================================
       AUTOMATIC USER INFORMATION
    ===================================== */

    fullName.value = currentUser.fullName;
    email.value = currentUser.email;

    /* =====================================
       INITIAL PAGE STATE
    ===================================== */

    successMessage.hidden = true;
    submissionError.hidden = true;
    selectedSkillPanel.hidden = true;

    submitButton.disabled = true;

    let isSubmitting = false;
    let requestCompleted = false;

/* =====================================
       SELECTED SKILL & MEMBER INTEGRATION
    ===================================== */

    const params = new URLSearchParams(window.location.search);
    const skillId = params.get('skillId');
    const targetUserId = params.get('userId');

    let selectedSkill: SkillItem | undefined;
    let selectedMember: UserProfile | undefined;

    if (skillId) {
        try {
            const skills = await skillDataService.getAllSkills();
            selectedSkill = skills.find(skill => skill.skillId === skillId);

            // Prevent invalid or unavailable requests.
            if (
                !selectedSkill ||
                selectedSkill.ownerId === currentUser.userId ||
                selectedSkill.status !== 'available'
            ) {
                window.location.replace('./browse.html');
                return;
            }
        } catch (error) {
            console.error('Unable to load selected skill:', error);
            submissionError.textContent =
                'Unable to load the selected skill. Please return to Browse Skills and try again.';
            submissionError.hidden = false;
            return;
        }
    } else if (targetUserId) {
        try {
            const usersResponse = await fetch('/api/users');
            if (!usersResponse.ok) {
                throw new Error('Failed to load members.');
            }
            const users = (await usersResponse.json()) as UserProfile[];
            selectedMember = users.find(member => member.userId === targetUserId);

            if (!selectedMember || selectedMember.userId === currentUser.userId) {
                window.location.replace('./members.html');
                return;
            }
        } catch (error) {
            console.error('Unable to load member profile:', error);
            submissionError.textContent =
                'Unable to load the selected member. Please return to Members and try again.';
            submissionError.hidden = false;
            return;
        }
    }

    /* =====================================
       POPULATE SELECTED SKILL OR MEMBER
    ===================================== */

    function populateSelectedContext(): void {
        if (selectedSkill) {
            recipientName.textContent = selectedSkill.ownerName;
            selectedSkillName.textContent = selectedSkill.skillName;
            selectedSkillCategory.textContent = selectedSkill.category;
            selectedSkillLevel.textContent = selectedSkill.skillLevel;

            selectedSkillPanel.hidden = false;

            reason.value = selectedSkill.listingType === 'offer' ? 'learn' : 'teach';
            subject.value = `Skill Swap: ${selectedSkill.skillName}`.slice(0, 100);
            submitButton.textContent = '✦ Send Swap Request';
            return;
        }

        if (selectedMember) {
            recipientName.textContent = selectedMember.fullName;
            selectedSkillName.textContent = 'General Skillzville Connection';
            selectedSkillCategory.textContent = 'Peer Networking';
            selectedSkillLevel.textContent = 'All Levels';

            selectedSkillPanel.hidden = false;

            reason.value = 'exchange';
            subject.value = `Skillzville Connection with ${selectedMember.fullName}`.slice(0, 100);
            submitButton.textContent = `✦ Send Message to ${selectedMember.fullName}`;
            return;
        }

        selectedSkillPanel.hidden = true;
    }

    populateSelectedContext();

    /* =====================================
       LIVE CHARACTER COUNTER
    ===================================== */

    function updateCharacterCounter(): void {

        const count = message.value.length;

        characterCounter.textContent =
            `${count} / 500 characters`;

        characterCounter.classList.toggle(
            'characterLimit',
            count >= 450
        );
    }

    message.addEventListener(
        'input',
        updateCharacterCounter
    );

    /* =====================================
       VALIDATION HELPERS
    ===================================== */

    function showError(
        field: HTMLElement,
        errorId: string,
        errorMessage: string
    ): void {

        const errorElement =
            document.getElementById(errorId);

        if (errorElement) {
            errorElement.textContent = errorMessage;
        }

        field.setAttribute(
            'aria-invalid',
            'true'
        );
    }

    function clearError(
        field: HTMLElement,
        errorId: string
    ): void {

        const errorElement =
            document.getElementById(errorId);

        if (errorElement) {
            errorElement.textContent = '';
        }

        field.removeAttribute('aria-invalid');
    }

    function clearAllErrors(): void {

        clearError(fullName, 'fullNameError');
        clearError(email, 'emailError');
        clearError(reason, 'reasonError');
        clearError(subject, 'subjectError');
        clearError(message, 'messageError');
        clearError(agreement, 'agreementError');

        submissionError.textContent = '';
        submissionError.hidden = true;
    }

    /* =====================================
       COLLECT FORM DATA
    ===================================== */

    function getFormData(): ContactFormData {

        return {
            fullName: fullName.value.trim(),
            email: email.value.trim(),
            reason: reason.value,
            subject: subject.value.trim(),
            message: message.value.trim(),
            agreement: agreement.checked
        };
    }

    /* =====================================
       VALIDATE CONTACT FORM
    ===================================== */

    function validateForm(
        data: ContactFormData
    ): boolean {

        clearAllErrors();

        let isValid = true;

        // Full name validation.
        if (data.fullName.length < 2) {

            showError(
                fullName,
                'fullNameError',
                'Please enter your full name.'
            );

            isValid = false;
        }

        // Email validation.
        const emailPattern =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(data.email)) {

            showError(
                email,
                'emailError',
                'Please enter a valid email address.'
            );

            isValid = false;
        }

        // Connection reason validation.
        const allowedReasons = [
            'teach',
            'learn',
            'exchange'
        ];

        if (!allowedReasons.includes(data.reason)) {

            showError(
                reason,
                'reasonError',
                'Please select a connection reason.'
            );

            isValid = false;
        }

        // Subject validation.
        if (
            data.subject.length < 5 ||
            data.subject.length > 100
        ) {

            showError(
                subject,
                'subjectError',
                'Subject must contain 5 to 100 characters.'
            );

            isValid = false;
        }

        // Message validation.
        if (
            data.message.length < 10 ||
            data.message.length > 500
        ) {

            showError(
                message,
                'messageError',
                'Message must contain 10 to 500 characters.'
            );

            isValid = false;
        }

        // Agreement validation.
        if (!data.agreement) {

            showError(
                agreement,
                'agreementError',
                'Please confirm before submitting.'
            );

            isValid = false;
        }

        return isValid;
    }

    /* =====================================
       RESET CONTACT FORM
    ===================================== */

    function resetForm(): void {

        form.reset();

        // Preserve signed-in user information.
        fullName.value = currentUser.fullName;
        email.value = currentUser.email;

        // Preserve selected skill information.
        populateSelectedContext();

        clearAllErrors();

        updateCharacterCounter();

        successMessage.textContent = '';
        successMessage.hidden = true;
    }

    resetButton.addEventListener('click', () => {

        if (!isSubmitting && !requestCompleted) {
            resetForm();
        }
    });

    /* =====================================
       SUBMIT CONTACT FORM
    ===================================== */

    form.addEventListener('submit', async event => {

        event.preventDefault();

        // Prevent duplicate submissions.
        if (isSubmitting || requestCompleted) {
            return;
        }

        successMessage.hidden = true;

        const contactData = getFormData();

        if (!validateForm(contactData)) {

            const firstInvalid =
                form.querySelector<HTMLElement>(
                    '[aria-invalid="true"]'
                );

            firstInvalid?.focus();

            return;
        }

        isSubmitting = true;

        submitButton.disabled = true;
        resetButton.disabled = true;

        submitButton.textContent =
            'Processing Request...';

try {
            if (selectedSkill) {
                const latestSkills = await skillDataService.getAllSkills();
                const latestSkill = latestSkills.find(
                    skill => skill.skillId === selectedSkill?.skillId
                );

                if (
                    !latestSkill ||
                    latestSkill.ownerId === currentUser.userId ||
                    latestSkill.status !== 'available'
                ) {
                    throw new Error('This skill is no longer available for swapping.');
                }

                const updatedSkill = await skillDataService.updateSkill(latestSkill.skillId, {
                    status: 'pending',
                    requestedByUserId: currentUser.userId,
                    requestedByName: currentUser.fullName,
                    requestedByEmail: currentUser.email
                });

                if (!updatedSkill) {
                    throw new Error('Unable to update the skill status.');
                }

                await fetch('/api/messages', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        senderId: currentUser.userId,
                        senderName: currentUser.fullName,
                        senderEmail: currentUser.email,
                        recipientId: latestSkill.ownerId,
                        recipientName: latestSkill.ownerName,
                        skillId: latestSkill.skillId,
                        skillName: latestSkill.skillName,
                        reason: contactData.reason,
                        subject: contactData.subject,
                        body: contactData.message
                    })
                });

                const toastMessage = `Swap request sent to ${latestSkill.ownerName} for "${latestSkill.skillName}"!`;
                window.location.href = `./browse.html?swapSent=${encodeURIComponent(toastMessage)}`;
                return;
            }

            if (selectedMember) {
                const messageResponse = await fetch('/api/messages', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        senderId: currentUser.userId,
                        senderName: currentUser.fullName,
                        senderEmail: currentUser.email,
                        recipientId: selectedMember.userId,
                        recipientName: selectedMember.fullName,
                        skillId: null,
                        skillName: null,
                        reason: contactData.reason,
                        subject: contactData.subject,
                        body: contactData.message
                    })
                });

                if (!messageResponse.ok) {
                    throw new Error('Unable to send your message. Please try again.');
                }

                resetForm();
                requestCompleted = true;
                successMessage.textContent =
                    `Your message to ${selectedMember.fullName} has been sent and saved to their Skillzville inbox!`;
            } else {
                resetForm();
                successMessage.textContent =
                    'Your connection request was simulated successfully!';
            }

            successMessage.hidden = false;
            successMessage.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            });

        } catch (error) {

            console.error(
                'Unable to process connection request:',
                error
            );

            submissionError.textContent =
                error instanceof Error
                    ? error.message
                    : 'Unable to process your request. Please try again.';

            submissionError.hidden = false;

            submissionError.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            });

        } finally {

            isSubmitting = false;

            submitButton.disabled = requestCompleted;
            resetButton.disabled = requestCompleted;

            if (requestCompleted) {

                submitButton.textContent =
                    '✓ Swap Requested';

            } else {

                submitButton.textContent =
                    selectedSkill
                        ? '✦ Send Swap Request'
                        : '✦ Send Connection Request';
            }
        }
    });

    /* =====================================
       FINAL PAGE INITIALIZATION
    ===================================== */

    updateCharacterCounter();

    submitButton.disabled = false;
}

/* =========================================
   START CONTACT PAGE
========================================= */

initContactPage().catch(error => {

    console.error(
        'Unable to initialize Contact Page:',
        error
    );

    const errorElement =
        document.getElementById('submissionError');

    if (errorElement) {

        errorElement.textContent =
            'Unable to initialize the Contact Form. ' +
            'Please refresh the page and try again.';

        errorElement.hidden = false;
    }

    const submitButton =
        document.getElementById(
            'submitContactButton'
        ) as HTMLButtonElement | null;

    if (submitButton) {
        submitButton.disabled = true;
    }
});
