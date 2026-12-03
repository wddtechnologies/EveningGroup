
/* ========================================
   SKILLZVILLE - ACCOUNT SETTINGS
   Student 2 - Forms and Validation
======================================== */

import {
  AuthService,
  AccountUpdate
} from '../services/authService.js';

import {
  UserProfile
} from '../models/skillzvilleModels.js';


/* ========================================
   INITIALIZE AUTHENTICATION
======================================== */

const authService = new AuthService();

const currentUser = authService.getCurrentUser();

if (!currentUser) {

  window.location.replace('./index.html');

} else {

  initializeAccountPage(currentUser);

}


/* ========================================
   INITIALIZE ACCOUNT PAGE
======================================== */

function initializeAccountPage(user: UserProfile): void {

  const accountForm =
    document.getElementById('accountForm') as HTMLFormElement;

  const fullNameInput =
    document.getElementById('fullName') as HTMLInputElement;

  const emailInput =
    document.getElementById('email') as HTMLInputElement;

  const bioInput =
    document.getElementById('bio') as HTMLTextAreaElement;

  const currentPasswordInput =
    document.getElementById('currentPassword') as HTMLInputElement;

  const newPasswordInput =
    document.getElementById('newPassword') as HTMLInputElement;

  const photoInput =
    document.getElementById('profilePhotoInput') as HTMLInputElement;

  const photoPreview =
    document.getElementById('profilePhotoPreview') as HTMLImageElement;

  const profileInitials =
    document.getElementById('profileInitials') as HTMLElement;

  const removePhotoButton =
    document.getElementById('removePhotoButton') as HTMLButtonElement;

  const bioCounter =
    document.getElementById('bioCounter') as HTMLElement;

  const feedback =
    document.getElementById('accountFeedback') as HTMLElement;

  const saveButton =
    document.getElementById('saveAccountButton') as HTMLButtonElement;

  const navUserBadge =
    document.getElementById('navUserBadge') as HTMLElement;

  const navLogoutButton =
    document.getElementById('navLogoutButton') as HTMLButtonElement;


  /* ========================================
     PAGE STATE
  ======================================== */

  let profilePhoto = user.profilePhoto || '';

  let isProcessingPhoto = false;

  let isSaving = false;

  let photoRequestId = 0;


  /* ========================================
     PRE-FILL USER INFORMATION
  ======================================== */

  fullNameInput.value = user.fullName;

  emailInput.value = user.email;

  bioInput.value = user.bio || '';

  navUserBadge.textContent = user.fullName;

  navUserBadge.classList.remove('hiddenElement');

  navLogoutButton.classList.remove('hiddenElement');

  updateBioCounter();

  renderProfilePhoto();


  /* ========================================
     PROFILE INITIALS
  ======================================== */

  function getInitials(name: string): string {

    return name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(word => word.charAt(0).toUpperCase())
      .join('') || 'SV';

  }


  /* ========================================
     PROFILE PHOTO PREVIEW
  ======================================== */

  function renderProfilePhoto(): void {

    profileInitials.textContent =
      getInitials(fullNameInput.value);

    if (profilePhoto) {

      photoPreview.src = profilePhoto;

      photoPreview.hidden = false;

      profileInitials.hidden = true;

      removePhotoButton.disabled = false;

    } else {

      photoPreview.removeAttribute('src');

      photoPreview.hidden = true;

      profileInitials.hidden = false;

      removePhotoButton.disabled = true;

    }

  }


  /* ========================================
     LIVE BIO CHARACTER COUNTER
  ======================================== */

  function updateBioCounter(): void {

    const characterCount = bioInput.value.length;

    bioCounter.textContent =
      `${characterCount} / 300 characters`;

    bioCounter.style.color =
      characterCount >= 300 ? '#dc2626' : '';

  }

  bioInput.addEventListener('input', updateBioCounter);

  fullNameInput.addEventListener(
    'input',
    renderProfilePhoto
  );


  /* ========================================
     FEEDBACK MESSAGES
  ======================================== */

  function showFeedback(
    message: string,
    type: 'success' | 'error'
  ): void {

    feedback.textContent = message;

    feedback.className = `accountFeedback ${type}`;

  }


  /* ========================================
     RESIZE IMAGE USING CANVAS
  ======================================== */

  function resizeProfilePhoto(
    file: File
  ): Promise<string> {

    return new Promise((resolve, reject) => {

      const image = new Image();

      const imageUrl = URL.createObjectURL(file);

      image.onload = () => {

        try {

          const canvas = document.createElement('canvas');

          const size = 240;

          canvas.width = size;

          canvas.height = size;

          const context = canvas.getContext('2d');

          if (!context) {

            throw new Error('Unable to process image.');

          }

          // Crop the image into a centered square.

          const cropSize = Math.min(
            image.naturalWidth,
            image.naturalHeight
          );

          const sourceX =
            (image.naturalWidth - cropSize) / 2;

          const sourceY =
            (image.naturalHeight - cropSize) / 2;

          // White background for transparent images.

          context.fillStyle = '#ffffff';

          context.fillRect(0, 0, size, size);

          context.drawImage(
            image,
            sourceX,
            sourceY,
            cropSize,
            cropSize,
            0,
            0,
            size,
            size
          );

          // Convert to a lightweight JPEG Data URL.

          const resizedPhoto =
            canvas.toDataURL('image/jpeg', 0.8);

          resolve(resizedPhoto);

        } catch {

          reject(new Error('Unable to resize image.'));

        } finally {

          URL.revokeObjectURL(imageUrl);

        }

      };

      image.onerror = () => {

        URL.revokeObjectURL(imageUrl);

        reject(new Error('Unable to read this image.'));

      };

      image.src = imageUrl;

    });

  }


  /* ========================================
     UPLOAD PROFILE PHOTO
  ======================================== */

  photoInput.addEventListener('change', async () => {

    const file = photoInput.files?.[0];

    if (!file || isSaving) {

      return;

    }

    const requestId = ++photoRequestId;

    if (!file.type.startsWith('image/')) {

      showFeedback(
        'Please select a valid image file.',
        'error'
      );

      photoInput.value = '';

      isProcessingPhoto = false;

      saveButton.disabled = false;

      return;

    }

    // Limit the original image to 10 MB.

    if (file.size > 10 * 1024 * 1024) {

      showFeedback(
        'Please choose an image smaller than 10 MB.',
        'error'
      );

      photoInput.value = '';

      isProcessingPhoto = false;

      saveButton.disabled = false;

      return;

    }

    isProcessingPhoto = true;

    saveButton.disabled = true;

    try {

      const resizedPhoto = await resizeProfilePhoto(file);

      if (requestId !== photoRequestId) {

        return;

      }

      profilePhoto = resizedPhoto;

      renderProfilePhoto();

      showFeedback(
        'Photo ready. Save your changes to update your profile.',
        'success'
      );

    } catch {

      if (requestId === photoRequestId) {

        showFeedback(
          'Unable to process the selected image.',
          'error'
        );

        photoInput.value = '';

      }

    } finally {

      if (requestId === photoRequestId) {

        isProcessingPhoto = false;

        saveButton.disabled = false;

      }

    }

  });


  /* ========================================
     REMOVE PROFILE PHOTO
  ======================================== */

  removePhotoButton.addEventListener('click', () => {

    if (isSaving) {

      return;

    }

    photoRequestId++;

    isProcessingPhoto = false;

    profilePhoto = '';

    photoInput.value = '';

    saveButton.disabled = false;

    renderProfilePhoto();

    showFeedback(
      'Photo removed. Save your changes to confirm.',
      'success'
    );

  });


  /* ========================================
     ACCOUNT FORM VALIDATION
  ======================================== */

  accountForm.addEventListener('submit', async (event) => {

    event.preventDefault();

    if (isSaving || isProcessingPhoto) {

      return;

    }

    const fullName = fullNameInput.value.trim();

    const email = emailInput.value.trim().toLowerCase();

    const bio = bioInput.value.trim();

    const currentPassword = currentPasswordInput.value;

    const newPassword = newPasswordInput.value;


    // Validate full name.

    if (fullName.length < 2 || fullName.length > 80) {

      showFeedback(
        'Full name must be between 2 and 80 characters.',
        'error'
      );

      return;

    }


    // Validate email address.

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {

      showFeedback(
        'Please enter a valid email address.',
        'error'
      );

      return;

    }


    // Validate bio length.

    if (bio.length > 300) {

      showFeedback(
        'Your bio must be 300 characters or fewer.',
        'error'
      );

      return;

    }


    // Verify current password is provided.

    if (!currentPassword) {

      showFeedback(
        'Please enter your current password.',
        'error'
      );

      return;

    }


    // New password is optional.

    if (
      newPassword &&
      (newPassword.length < 6 || newPassword.length > 100)
    ) {

      showFeedback(
        'New password must be between 6 and 100 characters.',
        'error'
      );

      return;

    }


    /* ========================================
       PREPARE ACCOUNT UPDATE
    ======================================== */

    const updates: AccountUpdate = {

      fullName,

      email,

      bio,

      profilePhoto,

      currentPassword

    };

    // Only update password when provided.

    if (newPassword) {

      updates.newPassword = newPassword;

    }


    /* ========================================
       SAVE ACCOUNT SETTINGS
    ======================================== */

    isSaving = true;

    const formControls = Array.from(
      accountForm.querySelectorAll<
        HTMLInputElement |
        HTMLTextAreaElement |
        HTMLButtonElement
      >('input, textarea, button')
    );

    formControls.forEach(control => {

      control.disabled = true;

    });

    navLogoutButton.disabled = true;

    saveButton.textContent = 'Saving Changes...';

    try {

      const result = await authService.updateAccount(updates);

      if (!result.success) {

        showFeedback(result.message, 'error');

        return;

      }

      if (result.user) {

        fullNameInput.value = result.user.fullName;

        emailInput.value = result.user.email;

        bioInput.value = result.user.bio || '';

        profilePhoto = result.user.profilePhoto || '';

        navUserBadge.textContent = result.user.fullName;

      }

      currentPasswordInput.value = '';

      newPasswordInput.value = '';

      photoInput.value = '';

      updateBioCounter();

      showFeedback(result.message, 'success');

    } catch {

      showFeedback(
        'Something went wrong. Please try again.',
        'error'
      );

    } finally {

      isSaving = false;

      formControls.forEach(control => {

        control.disabled = false;

      });

      navLogoutButton.disabled = false;

      saveButton.textContent = 'Save Changes';

      renderProfilePhoto();

    }

  });


  /* ========================================
     LOGOUT
  ======================================== */

  navLogoutButton.addEventListener('click', () => {

    authService.logoutUser();

    window.location.replace('./index.html');

  });

}
