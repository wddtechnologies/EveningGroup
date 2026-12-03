const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const frontendRoot = path.resolve(__dirname, '../frontend');
const dataFilePath = path.resolve(__dirname, 'data/skillzvilleSeed.json');

const allowedCategories = [
  'Coding & Tech',
  'Design & Creative',
  'Music & Audio',
  'Languages',
  'Business & Marketing',
  'Lifestyle & Wellness',
  'Academics & Tutoring'
];

const allowedSkillLevels = ['Beginner', 'Intermediate', 'Advanced'];
const allowedListingTypes = ['offer', 'request'];
const allowedStatuses = ['available', 'pending', 'matched'];

const mimeTypes = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json'
};

function readDatabase() {
  const rawJson = fs.readFileSync(dataFilePath, 'utf-8');
  return JSON.parse(rawJson);
}

function writeDatabase(databaseObject) {
  fs.writeFileSync(dataFilePath, JSON.stringify(databaseObject, null, 2), 'utf-8');
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function parseRequestBody(req) {
  return new Promise((resolve, reject) => {
    let bodyText = '';
    let byteLength = 0;
    const maxBytes = 1024 * 1024; // 1 MB limit

    req.on('data', (chunk) => {
      byteLength += chunk.length;
      if (byteLength > maxBytes) {
        const payloadTooLargeError = new Error('Request payload exceeds 1 MB limit.');
        payloadTooLargeError.statusCode = 413;
        reject(payloadTooLargeError);
        req.destroy();
        return;
      }
      bodyText += chunk;
    });

    req.on('end', () => {
      if (!bodyText.trim()) {
        resolve({});
        return;
      }
      try {
        const parsed = JSON.parse(bodyText);
        if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
          const invalidTypeError = new Error('Request body must be a JSON object.');
          invalidTypeError.statusCode = 400;
          reject(invalidTypeError);
          return;
        }
        resolve(parsed);
      } catch {
        const parseError = new Error('Malformed JSON in request body.');
        parseError.statusCode = 400;
        reject(parseError);
      }
    });

    req.on('error', (networkError) => {
      networkError.statusCode = 400;
      reject(networkError);
    });
  });
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validateNewUser(payload) {
  const validationErrors = [];
  const fullName = String(payload.fullName ?? '').trim();
  const email = String(payload.email ?? '').trim().toLowerCase();
  const password = String(payload.password ?? '');
  const bio = String(payload.bio ?? '').trim();

  if (fullName.length < 2 || fullName.length > 80) {
    validationErrors.push('Full name must be between 2 and 80 characters.');
  }
  if (!isValidEmail(email)) {
    validationErrors.push('A valid email address is required.');
  }
  if (password.length < 6 || password.length > 100) {
    validationErrors.push('Password must be between 6 and 100 characters.');
  }
  if (bio.length > 300) {
    validationErrors.push('Bio must be 300 characters or fewer.');
  }

  return {
    isValid: validationErrors.length === 0,
    errors: validationErrors,
    sanitized: { fullName, email, password, bio }
  };
}

function validateSkillFields(payload, isPartialUpdate, existingUsers) {
  const validationErrors = [];
  const sanitized = {};

  if (!isPartialUpdate || payload.title !== undefined) {
    const title = String(payload.title ?? '').trim();
    if (title.length < 3 || title.length > 100) {
      validationErrors.push('Listing title must be between 3 and 100 characters.');
    } else {
      sanitized.title = title;
    }
  }

  if (!isPartialUpdate || payload.skillName !== undefined) {
    const skillName = String(payload.skillName ?? '').trim();
    if (skillName.length < 2 || skillName.length > 100) {
      validationErrors.push('Skill name must be between 2 and 100 characters.');
    } else {
      sanitized.skillName = skillName;
    }
  }

  if (!isPartialUpdate || payload.category !== undefined) {
    const category = String(payload.category ?? '').trim();
    if (!allowedCategories.includes(category)) {
      validationErrors.push(`Category must be one of: ${allowedCategories.join(', ')}.`);
    } else {
      sanitized.category = category;
    }
  }

  if (!isPartialUpdate || payload.skillLevel !== undefined) {
    const skillLevel = String(payload.skillLevel ?? '').trim();
    if (!allowedSkillLevels.includes(skillLevel)) {
      validationErrors.push(`Skill level must be one of: ${allowedSkillLevels.join(', ')}.`);
    } else {
      sanitized.skillLevel = skillLevel;
    }
  }

  if (!isPartialUpdate || payload.listingType !== undefined) {
    const listingType = String(payload.listingType ?? '').trim();
    if (!allowedListingTypes.includes(listingType)) {
      validationErrors.push('Listing type must be either "offer" or "request".');
    } else {
      sanitized.listingType = listingType;
    }
  }

  if (!isPartialUpdate || payload.estimatedHours !== undefined) {
    const estimatedHours = Number(payload.estimatedHours);
    if (!Number.isFinite(estimatedHours) || estimatedHours < 1 || estimatedHours > 1000) {
      validationErrors.push('Estimated hours must be a number between 1 and 1000.');
    } else {
      sanitized.estimatedHours = estimatedHours;
    }
  }

  if (!isPartialUpdate || payload.description !== undefined) {
    const description = String(payload.description ?? '').trim();
    if (description.length < 5 || description.length > 1000) {
      validationErrors.push('Description must be between 5 and 1000 characters.');
    } else {
      sanitized.description = description;
    }
  }

  if (isPartialUpdate && payload.status !== undefined) {
    const status = String(payload.status ?? '').trim();
    if (!allowedStatuses.includes(status)) {
      validationErrors.push(`Status must be one of: ${allowedStatuses.join(', ')}.`);
    } else {
      sanitized.status = status;
    }
  }

  if (isPartialUpdate && payload.requestedByUserId !== undefined) {
    if (payload.requestedByUserId === null) {
      sanitized.requestedByUserId = null;
      sanitized.requestedByName = null;
      sanitized.requestedByEmail = null;
    } else {
      const requestedByUserId = String(payload.requestedByUserId).trim();
      const requesterExists = existingUsers.some((user) => user.userId === requestedByUserId);
      if (!requesterExists) {
        validationErrors.push('Requested swap user does not exist.');
      } else {
        sanitized.requestedByUserId = requestedByUserId;
        sanitized.requestedByName = String(payload.requestedByName ?? '').trim();
        sanitized.requestedByEmail = String(payload.requestedByEmail ?? '').trim().toLowerCase();
      }
    }
  }

  if (!isPartialUpdate) {
    const ownerId = String(payload.ownerId ?? '').trim();
    const ownerName = String(payload.ownerName ?? '').trim();
    const ownerEmail = String(payload.ownerEmail ?? '').trim().toLowerCase();

    const ownerExists = existingUsers.some((user) => user.userId === ownerId);
    if (!ownerId || !ownerExists) {
      validationErrors.push('A valid registered ownerId is required.');
    }
    if (!ownerName) {
      validationErrors.push('Owner name is required.');
    }
    if (!isValidEmail(ownerEmail)) {
      validationErrors.push('A valid owner email is required.');
    }

    sanitized.ownerId = ownerId;
    sanitized.ownerName = ownerName;
    sanitized.ownerEmail = ownerEmail;
  }

  return {
    isValid: validationErrors.length === 0,
    errors: validationErrors,
    sanitized
  };
}

http.createServer(async (req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    res.writeHead(400).end('Bad request');
    return;
  }

  // --- REST API ROUTES ---
  if (pathname.startsWith('/api/')) {
    try {
      const database = readDatabase();

      // GET /api/users (strips passwords from response)
      if (req.method === 'GET' && pathname === '/api/users') {
        const safeUsers = database.users.map(({ password, ...publicUser }) => publicUser);
        return sendJson(res, 200, safeUsers);
      }

      // POST /api/users (Register)
      if (req.method === 'POST' && pathname === '/api/users') {
        const body = await parseRequestBody(req);
        const validation = validateNewUser(body);

        if (!validation.isValid) {
          return sendJson(res, 400, {
            message: validation.errors[0],
            errors: validation.errors
          });
        }

        const duplicateUser = database.users.some(
          (user) => user.email.toLowerCase() === validation.sanitized.email
        );
        if (duplicateUser) {
          return sendJson(res, 409, {
            message: 'An account with that email already exists.'
          });
        }

        const createdUser = {
          userId: `user-${Date.now()}`,
          fullName: validation.sanitized.fullName,
          email: validation.sanitized.email,
          password: validation.sanitized.password,
          bio: validation.sanitized.bio || 'Ready to swap skills in Skillzville!',
          joinedDate: new Date().toISOString().split('T')[0]
        };

        database.users.push(createdUser);
        writeDatabase(database);

        const { password, ...safeCreatedUser } = createdUser;
        return sendJson(res, 201, safeCreatedUser);
      }

      // POST /api/auth/login
      if (req.method === 'POST' && pathname === '/api/auth/login') {
        const credentials = await parseRequestBody(req);
        const normalizedEmail = String(credentials.email ?? '').trim().toLowerCase();
        const password = String(credentials.password ?? '');

        if (!normalizedEmail || !password) {
          return sendJson(res, 400, { message: 'Email and password are required.' });
        }

        const matchedUser = database.users.find(
          (user) => user.email.toLowerCase() === normalizedEmail && user.password === password
        );

        if (!matchedUser) {
          return sendJson(res, 401, { message: 'Invalid email or password.' });
        }

        const { password: omittedPassword, ...safeAuthenticatedUser } = matchedUser;
        return sendJson(res, 200, safeAuthenticatedUser);
      }

      /* ========================================
         ACCOUNT SETTINGS - STUDENT 2
         PATCH /api/users/:userId
      ======================================== */

      const accountUpdateMatch =
        pathname.match(/^\/api\/users\/([^/]+)$/);

      if (req.method === 'PATCH' && accountUpdateMatch) {

        const userId = accountUpdateMatch[1];
        const body = await parseRequestBody(req);

        // Find the existing user.
        const userIndex = database.users.findIndex(
          (user) => user.userId === userId
        );

        if (userIndex === -1) {
          return sendJson(res, 404, {
            message: 'User account was not found.'
          });
        }

        const existingUser = database.users[userIndex];

        // Read submitted account information.
        const fullName = String(body.fullName ?? '').trim();
        const email = String(body.email ?? '').trim().toLowerCase();
        const bio = String(body.bio ?? '').trim();
        const profilePhoto = String(body.profilePhoto ?? '');
        const currentPassword = String(body.currentPassword ?? '');
        const newPassword = String(body.newPassword ?? '');

        /* ========================================
           VERIFY ACCOUNT OWNERSHIP
        ======================================== */

        if (
          !currentPassword ||
          currentPassword !== existingUser.password
        ) {
          return sendJson(res, 401, {
            message: 'Your current password is incorrect.'
          });
        }

        /* ========================================
           VALIDATE PERSONAL INFORMATION
        ======================================== */

        if (fullName.length < 2 || fullName.length > 80) {
          return sendJson(res, 400, {
            message: 'Full name must be between 2 and 80 characters.'
          });
        }

        if (!isValidEmail(email)) {
          return sendJson(res, 400, {
            message: 'Please enter a valid email address.'
          });
        }

        if (bio.length > 300) {
          return sendJson(res, 400, {
            message: 'Bio must be 300 characters or fewer.'
          });
        }

        /* ========================================
           CHECK DUPLICATE EMAIL
        ======================================== */

        const duplicateEmail = database.users.some(
          (user) =>
            user.userId !== userId &&
            user.email.toLowerCase() === email
        );

        if (duplicateEmail) {
          return sendJson(res, 409, {
            message: 'This email address is already in use.'
          });
        }

        /* ========================================
           VALIDATE NEW PASSWORD
        ======================================== */

        if (
          newPassword &&
          (newPassword.length < 6 || newPassword.length > 100)
        ) {
          return sendJson(res, 400, {
            message: 'New password must be between 6 and 100 characters.'
          });
        }

        /* ========================================
           VALIDATE PROFILE PHOTO
        ======================================== */

        if (profilePhoto) {

          const validPhoto =
            /^data:image\/(jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$/
              .test(profilePhoto);

          if (!validPhoto) {
            return sendJson(res, 400, {
              message: 'Please upload a valid JPEG or PNG profile photo.'
            });
          }

          if (profilePhoto.length > 500000) {
            return sendJson(res, 400, {
              message: 'Profile photo is too large.'
            });
          }
        }

        /* ========================================
           UPDATE USER ACCOUNT
        ======================================== */

        const updatedUser = {
          ...existingUser,
          fullName,
          email,
          bio,
          profilePhoto,
          password: newPassword || existingUser.password
        };

        database.users[userIndex] = updatedUser;

        /* ========================================
           SYNCHRONIZE EXISTING SKILL LISTINGS
        ======================================== */

        database.skills.forEach((skill) => {

          if (skill.ownerId === userId) {
            skill.ownerName = fullName;
            skill.ownerEmail = email;
          }

          if (skill.requestedByUserId === userId) {
            skill.requestedByName = fullName;
            skill.requestedByEmail = email;
          }

        });

        /* ========================================
           SAVE UPDATED DATABASE
        ======================================== */

        writeDatabase(database);

        // Never return the password to the frontend.
        const {
          password: omittedPassword,
          ...safeUpdatedUser
        } = updatedUser;

        return sendJson(res, 200, safeUpdatedUser);
      }

      // GET /api/skills
      if (req.method === 'GET' && pathname === '/api/skills') {
        return sendJson(res, 200, database.skills);
      }

      // POST /api/skills
      if (req.method === 'POST' && pathname === '/api/skills') {
        const body = await parseRequestBody(req);
        const validation = validateSkillFields(body, false, database.users);

        if (!validation.isValid) {
          return sendJson(res, 400, {
            message: validation.errors[0],
            errors: validation.errors
          });
        }

        const createdSkill = {
          ...validation.sanitized,
          skillId: `skill-${Date.now()}`,
          status: 'available',
          createdDate: new Date().toISOString().split('T')[0]
        };

        database.skills.unshift(createdSkill);
        writeDatabase(database);
        return sendJson(res, 201, createdSkill);
      }

      // GET / PATCH / DELETE /api/skills/:skillId
      const skillIdMatch = pathname.match(/^\/api\/skills\/([^/]+)$/);
      if (skillIdMatch) {
        const targetSkillId = skillIdMatch[1];
        const skillIndex = database.skills.findIndex((skill) => skill.skillId === targetSkillId);

        if (skillIndex === -1) {
          return sendJson(res, 404, { message: 'Skill not found.' });
        }

        if (req.method === 'GET') {
          return sendJson(res, 200, database.skills[skillIndex]);
        }

        if (req.method === 'PATCH') {
          const body = await parseRequestBody(req);
          if (Object.keys(body).length === 0) {
            return sendJson(res, 400, { message: 'No update fields provided.' });
          }

          const validation = validateSkillFields(body, true, database.users);
          if (!validation.isValid) {
            return sendJson(res, 400, {
              message: validation.errors[0],
              errors: validation.errors
            });
          }

          database.skills[skillIndex] = {
            ...database.skills[skillIndex],
            ...validation.sanitized,
            skillId: targetSkillId
          };
          writeDatabase(database);
          return sendJson(res, 200, database.skills[skillIndex]);
        }

        if (req.method === 'DELETE') {
          database.skills.splice(skillIndex, 1);
          writeDatabase(database);
          return sendJson(res, 200, { deleted: true, skillId: targetSkillId });
        }
      }

      // GET /api/messages?userId=...
      if (req.method === 'GET' && pathname === '/api/messages') {
        const allMessages = Array.isArray(database.messages) ? database.messages : [];
        const recipientFilter = new URL(req.url, 'http://localhost').searchParams.get('userId');
        const filtered = recipientFilter
          ? allMessages.filter((msg) => msg.recipientId === recipientFilter || msg.senderId === recipientFilter)
          : allMessages;
        return sendJson(res, 200, filtered);
      }

      // POST /api/messages
      if (req.method === 'POST' && pathname === '/api/messages') {
        const body = await parseRequestBody(req);
        const senderId = String(body.senderId ?? '').trim();
        const recipientId = String(body.recipientId ?? '').trim();
        const subject = String(body.subject ?? '').trim();
        const messageBody = String(body.body ?? '').trim();

        if (!senderId || !recipientId || subject.length < 3 || messageBody.length < 5) {
          return sendJson(res, 400, { message: 'Sender, recipient, subject, and message body are required.' });
        }

        if (!Array.isArray(database.messages)) {
          database.messages = [];
        }

        const createdMessage = {
          messageId: `msg-${Date.now()}`,
          senderId,
          senderName: String(body.senderName ?? '').trim(),
          senderEmail: String(body.senderEmail ?? '').trim(),
          recipientId,
          recipientName: String(body.recipientName ?? '').trim(),
          skillId: body.skillId ? String(body.skillId).trim() : null,
          skillName: body.skillName ? String(body.skillName).trim() : null,
          reason: String(body.reason ?? 'exchange').trim(),
          subject,
          body: messageBody,
          sentDate: new Date().toISOString().split('T')[0]
        };

        database.messages.unshift(createdMessage);
        writeDatabase(database);
        return sendJson(res, 201, createdMessage);
      }

      // DELETE /api/messages/:messageId
      const messageIdMatch = pathname.match(/^\/api\/messages\/([^/]+)$/);
      if (req.method === 'DELETE' && messageIdMatch) {
        const targetMessageId = messageIdMatch[1];
        if (!Array.isArray(database.messages)) {
          return sendJson(res, 404, { message: 'Message not found.' });
        }

        const messageIndex = database.messages.findIndex(
          (message) => message.messageId === targetMessageId
        );
        if (messageIndex === -1) {
          return sendJson(res, 404, { message: 'Message not found.' });
        }

        database.messages.splice(messageIndex, 1);
        writeDatabase(database);
        return sendJson(res, 200, { deleted: true, messageId: targetMessageId });
      }

      // PATCH /api/users/:userId/saved (Toggle saved skill ID)
      const savedSkillsMatch = pathname.match(/^\/api\/users\/([^/]+)\/saved$/);
      if (req.method === 'PATCH' && savedSkillsMatch) {
        const targetUserId = savedSkillsMatch[1];
        const userIndex = database.users.findIndex((u) => u.userId === targetUserId);
        if (userIndex === -1) {
          return sendJson(res, 404, { message: 'User not found.' });
        }

        const body = await parseRequestBody(req);
        const skillId = String(body.skillId ?? '').trim();
        if (!skillId) {
          return sendJson(res, 400, { message: 'skillId is required.' });
        }

        const currentSaved = Array.isArray(database.users[userIndex].savedSkillIds)
          ? database.users[userIndex].savedSkillIds
          : [];
        const alreadySaved = currentSaved.includes(skillId);
        database.users[userIndex].savedSkillIds = alreadySaved
          ? currentSaved.filter((id) => id !== skillId)
          : [...currentSaved, skillId];

        writeDatabase(database);
        const { password: omittedPassword, ...safeUser } = database.users[userIndex];
        return sendJson(res, 200, safeUser);
      }

      return sendJson(res, 405, { message: `Route or method ${req.method} ${pathname} is not supported.` });

      return sendJson(res, 405, { message: `Route or method ${req.method} ${pathname} is not supported.` });
    } catch (error) {
      const statusCode = error && typeof error.statusCode === 'number' ? error.statusCode : 500;
      const errorMessage =
        error instanceof Error && statusCode !== 500
          ? error.message
          : 'Internal server error processing request.';
      return sendJson(res, statusCode, { message: errorMessage });
    }
  }

  // --- STATIC FRONTEND ROUTES ---
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405).end('Method not allowed');
    return;
  }

  const requestedPath = pathname === '/' ? '/index.html' : pathname;
  const resolvedFilePath = path.resolve(frontendRoot, '.' + requestedPath);
  const extension = path.extname(resolvedFilePath);

  const isAllowedPath =
  resolvedFilePath.startsWith(frontendRoot + path.sep) &&
  mimeTypes[extension] &&
  (
    /^\/(index|browse|dashboard|postSkill|contact|members|account)\.html$/.test(requestedPath) ||
    /^\/(dist|styles)\//.test(requestedPath)
  );

  if (!isAllowedPath) {
    res.writeHead(404).end('Not found');
    return;
  }

  fs.readFile(resolvedFilePath, (err, fileBuffer) => {
    if (err) {
      res.writeHead(404).end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': mimeTypes[extension] + '; charset=utf-8' });
    res.end(fileBuffer);
  });
}).listen(4200, '127.0.0.1', () => {
  console.log('Skillzville running at http://localhost:4200 (Frontend + Validated REST API)');
});