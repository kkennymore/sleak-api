// src/core/services/AuthService.js
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const bcrypt = require('bcrypt');
const config = require('../../config/config');
const RedisService = require('../cache/RedisService');
const { UsersModel, UsersMetadataModel } = require('../../src/models');
const { hashPassword } = require('./../helpers/Util');
const Logger = require("./../app/Logger");

class AuthService {
  /**
   * Generate access and refresh tokens for a user session
   */
  static async generateTokens(user, refreshTokenString = null) {
    const accessToken = jwt.sign(user, config.JWT_SECRET, { expiresIn: `${config.otp_expiration_time}m` });

    const refreshToken = refreshTokenString === null ? crypto.randomBytes(40).toString('hex') : refreshTokenString;
    await RedisService.set(`refresh_${user.userEmail}_${refreshToken}`, user.userEmail, config.refresh_token_expiration_time * 24 * 3600); // 7 days

    return { accessToken, refreshToken };
  }

  /**
   * Rotate refresh token to new access token
   */
  static async refreshAccessToken(userEmail, oldRefreshToken) {
    const stored = await RedisService.get(`refresh_${userEmail}_${oldRefreshToken}`);
    if (!stored) throw new Error('Invalid or expired refresh token');

    await RedisService.delete(`refresh_${userEmail}_${oldRefreshToken}`);
    const usersModel = new UsersModel();
    const user = await usersModel.fetchData({ userEmail });
    return await this.generateTokens(user, oldRefreshToken);
  }

  /**
   * Create password reset token
   */
  static async generatePasswordReset(userEmail) {
    const usersModel = new UsersModel();
    const user = await usersModel.fetchData({ userEmail });
    if (!user || user.length === 0) throw new Error('User not found');

    const token = crypto.randomBytes(32).toString('hex');
    await RedisService.set(`pwdreset_${userEmail}`, token, config.otp_expiration_time * 60); // 15 mins
    return token;
  }

  /**
   * Reset password using token
   */
  static async resetPassword(newPassword, email) {
    if (!email) return false;
    const hashedPassword = await hashPassword(newPassword);
    const usersModel = new UsersModel();
    await usersModel.updateData({
      payload: { userPassword: hashedPassword },
      condition: 'userEmail = ?',
      params: [email]
    });
    return true;
  }

  /**
   * Start a session for device
   */
  static async registerSession(userEmail, status = true) {
    await RedisService.set(`session_${userEmail}`, status, config.login_session_token_expiration_time * 24 * 3600); // 30 days
  }

  /**
   * Validate session for device
   */
  static async validateSession(userEmail) {
    const active = await RedisService.get(`session_${userEmail}`);
    return !!active;
  }

  /**
   * Generate OTP for user
   */
  static async generateOTP(userEmail) {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    await RedisService.set(`otp_${userEmail}`, otp, config.otp_expiration_time * 60);
    return otp;
  }

  static async getNewOTP(userEmail) {
    await RedisService.delete(`otp_${userEmail}`);
    const otpStored = await this.generateOTP(userEmail);;
    return otpStored;
  }

  /**
   * Verify OTP
   */
  static async verifyOTP(userEmail, inputOtp) {
    const stored = await RedisService.get(`otp_${userEmail}`);
    if (stored !== inputOtp) return false;
    await RedisService.delete(`otp_${userEmail}`);
    return true;
  }

  // log user out
  /**
 * Log out a user by deleting session and refresh tokens
 * @param {string} userEmail - The user's email
 * @param {string} deviceId - The device ID to remove session for
 * @returns {Promise<boolean>} - True if successful
 */
  static async logout(user) {
  try {
    if (!user?.userEmail || !user?.userId) return false;

    Logger.warn(`[LOGOUT] User: ${user.userEmail} | ID: ${user.userId}`);

    const userEmail = user.userEmail;
    const redisKeys = await RedisService.keys(`refresh_${userEmail}_*`);

    if (Array.isArray(redisKeys) && redisKeys.length > 0) {
      // Remove all refresh tokens associated with this email
      for (const key of redisKeys) {
        await RedisService.delete(key);
      }
    } else {
      Logger.warn(`[LOGOUT] No refresh tokens found for user: ${userEmail}`);
    }

    // Clear session
    await RedisService.delete(`session_${userEmail}`);

    // Update user metadata
    const userMetaModel = new UsersMetadataModel();
    await userMetaModel.updateData({
      payload: { isOnline: 0 },
      condition: 'userId = ? AND isOnline = ?',
      params: [user.userId, 1]
    });

    // Final logout flag
    await this.registerSession(userEmail, false);

    return true;
  } catch (err) {
    console.error('[AuthService.logout] Failed:', err.message);
    return false;
  }
}



}

module.exports = AuthService;
