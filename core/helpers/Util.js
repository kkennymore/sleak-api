const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcrypt');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const { exec } = require('child_process');
const Logger = require("./../app/Logger");


/**
 * Load value from env or fallback
 */
function envOrDefault(envValue, defaultValue) {
  return envValue !== undefined && envValue !== '' ? envValue : defaultValue;
}

/**
 * Format and validate Nigerian phone number
 */
function phoneFormat(phone) {
  if (typeof phone !== 'string') return null;
  const cleaned = phone.replace(/\s+/g, '');
  const isValidChars = /^(\+|00)?\d+$/.test(cleaned);
  if (!isValidChars) return null;

  let normalized = cleaned;
  if (normalized.startsWith('+2340')) normalized = '0' + normalized.slice(5);
  else if (normalized.startsWith('002340')) normalized = '0' + normalized.slice(6);
  else if (normalized.startsWith('+234')) normalized = '0' + normalized.slice(4);
  else if (normalized.startsWith('00234')) normalized = '0' + normalized.slice(5);

  return /^0\d{10}$/.test(normalized) ? normalized : null;
}

async function detectContentType(req) {
  const contentType = req.headers['content-type'] || '';
  const parsedBody = req.body || {};

  if (req.is('application/json')) return { type: 'json', body: parsedBody, header: req.headers };
  if (req.is('application/x-www-form-urlencoded')) return { type: 'urlencoded', body: parsedBody, header: req.headers };
  if (req.is('multipart/form-data')) return { type: 'form-data', body: JSON.stringify(parsedBody), header: req.headers };
  if (req.is('application/octet-stream')) return { type: 'binary', body: req.body, header: req.headers };
  if (req.is('application/graphql')) return { type: 'graphql', body: parsedBody, header: req.headers };

  return { type: 'unsupported', body: null, header: req.headers };
}

function addPadding(word, paddingLeft = 0, paddingRight = 0) {
  if (paddingLeft > 0 && paddingRight > 0) return ` ${word} `;
  if (paddingRight > 0) return `${word} `;
  if (paddingLeft > 0) return ` ${word}`;
  return word;
}

function protectFunc(input) {
  return input
    .replace(/<[^>]*>?/gm, '')
    .replace(/['"\\]/g, '\\$&')
    .trim();
}

async function enncrypt(data, key) {
  const encryptionKey = Buffer.from(key, 'base64');
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-cbc', encryptionKey, iv);
  let encrypted = cipher.update(data, 'utf8', 'base64');
  encrypted += cipher.final('base64');
  return Buffer.from(`${encrypted}::${iv.toString('base64')}`).toString('base64');
}

async function decrypt(data, key) {
  const encryptionKey = Buffer.from(key, 'base64');
  const decoded = Buffer.from(data, 'base64').toString();
  const [encryptedData, ivBase64] = decoded.split('::');
  const iv = Buffer.from(ivBase64, 'base64');
  const decipher = crypto.createDecipheriv('aes-256-cbc', encryptionKey, iv);
  let decrypted = decipher.update(encryptedData, 'base64', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}

async function OTPGen(length = 6) {
  const timestamp = Date.now().toString();
  let result = '';
  for (let i = 0; i < length; i++) {
    result += timestamp.charAt(Math.floor(Math.random() * timestamp.length));
  }
  return result;
}

async function genUuid() {
  return uuidv4();
}

/**
 * Generates a unique OAAD member ID.
 * Format: OAAD/{COUNTRY}/{EDULEVEL}/{YY}/{INCREMENTED_PADDED_NUMBER}
 *
 * @param {string} number - Numeric string to increment.
 * @param {string} yearJoined - Four-digit year of joining.
 * @param {string} edulevel - Educational level.
 * @param {string} countryCode - ISO country code (e.g., 'NG').
 * @param {number} [length=10] - Length to pad the incremented number.
 * @returns {string} - Generated OAAD member ID.
 * @throws {Error} - If inputs are invalid.
 */

async function membersIdGenerator(number, edulevel, countryCode, length = 10) {
  if (!/^\d+$/.test(number)) {
    throw new Error('Number must be a numeric string.');
  }

  if (!edulevel?.trim()) {
    throw new Error('Edulevel cannot be empty.');
  }

  if (!countryCode?.trim()) {
    throw new Error('CountryCode cannot be empty.');
  }

  const paddedNumber = String(Number(number) + 1).padStart(length, '0');
  const yearSuffix = new Date().getFullYear().toString().slice(-2);
  const upperCountry = countryCode.trim().toUpperCase();
  const trimmedEdu = edulevel.trim();

  return `OAAD/${upperCountry}/${trimmedEdu}/${yearSuffix}/${paddedNumber}`.trim().toString();
};



async function hashPassword(password) {
  return bcrypt.hash(password.trim(), 12);
}

async function verifyPassword(password, hash) {
  return bcrypt.compare(password.trim(), hash);
}

async function isValidModelName(model) {
  return /^[a-zA-Z0-9_]+$/.test(model);
}

async function phoneRegularExpression(phone) {
  return /^\+?[0-9]{7,15}$/.test(phone);
}

async function emailRegularExpression(email) {
  const regex = new RegExp(
    '^(?!(?:.{255,}))(?!(?:.{65,}@))' +
    '(([^<>()[\\]\\.,;:\\s@"]+(\\.[^<>()[\\]\\.,;:\\s@"]+)*)|' +
    '(".+"))@((\\[[0-9]{1,3}(\\.[0-9]{1,3}){3}\\])|' +
    '(([a-zA-Z\\-0-9]+\\.)+[a-zA-Z]{2,}))$'
  );
  return regex.test(email);
}

async function usernameRegularExpression(username) {
  const regex = /^(?=.{3,30}$)(?!.*[_.]{2})[a-zA-Z][a-zA-Z0-9._]*[a-zA-Z0-9]$/;
  return regex.test(username);
}

async function isValidIdentifier(input) {
  if (!input || typeof input !== 'string') return false;
  return (
    await emailRegularExpression(input) ||
    await phoneRegularExpression(input) ||
    await usernameRegularExpression(input)
  );
}

async function parseDbError(err) {
  const dbDownCodes = [
    'ECONNREFUSED', 'PROTOCOL_CONNECTION_LOST', 'ENOTFOUND', 'ETIMEDOUT',
    'EHOSTUNREACH', 'ECONNRESET', 'ER_CON_COUNT_ERROR', 'ER_ACCESS_DENIED_ERROR',
    'ER_BAD_DB_ERROR', '08P01', '57P01'
  ];

  const isDbDown = dbDownCodes.includes(err.code);
  return {
    success: false,
    message: isDbDown ?
      'Database service is currently unreachable. Please try again shortly.' :
      err.sqlMessage || err.message || 'A database error occurred.',
    code: err.code || 'UNKNOWN_DB_ERROR',
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  };
}

async function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.socket?.remoteAddress || null;
}

async function globalPhoneFormat(phone, defaultCountry = 'NG') {
  // Optional: use libphonenumber-js here in future
  return null;
}

/**
 * Check if a command exists on the system
 * @param {string} cmd
 * @returns {Promise<boolean>}
 */
async function commandExists(cmd) {
  try {
    await execPromise(`command -v ${cmd}`);
    return true;
  } catch {
    return false;
  }
}

async function saveUploadedFile(tableData, dirName, allowedTypes) {
  const updatedData = { ...tableData };

  // Check for media converters
  const ffmpegAvailable = await commandExists('ffmpeg');
  const avconvAvailable = await commandExists('avconv');
  const converter = ffmpegAvailable ? 'ffmpeg' : (avconvAvailable ? 'avconv' : null);

  // If no uploads, return original data
  if (!Array.isArray(tableData.upload) || tableData.upload.length === 0) {
    return updatedData;
  }

  for (const fileObj of tableData.upload) {
    if (typeof fileObj !== 'object' || !fileObj.type) continue;

    for (const [key, value] of Object.entries(fileObj)) {
      if (key === 'type') continue; // skip the type field

      if (typeof value === 'string' && value.length > 200) { // likely base64
        try {
          const buffer = Buffer.from(value, 'base64');

          // Detect MIME type
          const fileType = await import('file-type').then(ft => ft.fileTypeFromBuffer(buffer));
          if (!fileType) continue;

          const { mime: detectedMime, ext } = fileType;
          const mainType = detectedMime.split('/')[0];

          // Skip if not allowed
          if (!allowedTypes.includes(mainType)) continue;

          // Create type-specific folder
          const subDirMap = {
            image: 'image',
            video: 'video',
            audio: 'audio',
            application: 'docs'
          };
          const saveDir = path.join(dirName, subDirMap[mainType] || 'others');
          if (!fs.existsSync(saveDir)) {
            fs.mkdirSync(saveDir, { recursive: true });
          }

          let savePath = '';
          const fileName = `${await genUuid()}`;

          if (mainType === 'image') {
            savePath = path.join(saveDir, `${fileName}.webp`);
            await sharp(buffer)
              .resize({ fit: 'inside', withoutEnlargement: true }) // avoid enlarging small images
              .sharpen(1.2, 1, 0.5) // subtle sharpening
              .modulate({ brightness: 1.02, saturation: 1.05 }) // small boost for vibrancy
              .webp({ quality: 85, effort: 4 }) // balance quality and size
              .toFile(savePath);

          } else if (mainType === 'video' || mainType === 'audio') {
            if (!converter) {
              savePath = path.join(saveDir, `${fileName}.${ext}`);
              fs.writeFileSync(savePath, buffer);
            } else {
              const tempPath = path.join(saveDir, `${fileName}.${ext}`);
              fs.writeFileSync(tempPath, buffer);
              const outExt = mainType === 'video' ? 'mp4' : 'mp3';
              savePath = path.join(saveDir, `${fileName}.${outExt}`);

              await new Promise((resolve, reject) => {
                exec(`${converter} -y -i "${tempPath}" "${savePath}"`, (err) => {
                  fs.unlinkSync(tempPath);
                  if (err) reject(err);
                  else resolve();
                });
              });
            }

          } else if (mainType === 'application') {
            savePath = path.join(saveDir, `${fileName}.${ext}`);
            fs.writeFileSync(savePath, buffer);
          }

          // Store FULL path in DB instead of relative path
          updatedData[key] = savePath;

        } catch (err) {
          Logger.error(`Failed to process upload key "${key}":`, err);
        }
      }
    }
  }

  // Remove upload field from final output
  delete updatedData.upload;

  return updatedData;
}


async function unlinkFile(fileArray) {
  fileArray && fileArray.map((data) => {
    Object.values(data.data).map((dataEach) => {
      if (String(dataEach).includes("assets/")) {
        fs.unlinkSync(dataEach);
      }
    });
  });
}
module.exports = {
  genUuid,
  getClientIp,
  globalPhoneFormat,
  addPadding,
  hashPassword,
  parseDbError,
  phoneRegularExpression,
  emailRegularExpression,
  usernameRegularExpression,
  enncrypt,
  decrypt,
  detectContentType,
  isValidIdentifier,
  isValidModelName,
  verifyPassword,
  OTPGen,
  protectFunc,
  phoneFormat,
  envOrDefault,
  membersIdGenerator,
  saveUploadedFile,
  unlinkFile
}
