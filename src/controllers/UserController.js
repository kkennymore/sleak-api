const { BaseController, Utils } = require("../../core");
const AlertService = require("../../core/services/AlertService");
const {
  UserAccountSettingsModel,
  UsersAddressModel,
  UsersEmailModel,
  UsersPhoneNumbersModel,
  VirtualAccountsModel,
  WalletModel,
  UsersMetadataModel,
  OaadOtpRecordModel,
  UsersPersonalInfoModel,
  UsersMoreDetailsModel,
  UsersResearchInfoModel,
  MembersModel,
  MemberAcademicAchievementsModel,
  MemberEduLevelInfoModel,
  UsersModel,
  UserDeletedAccountsModel } = require("../models");
const RabbitMQService = require("../../core/services/RabbitMQService");
const config = require("../../config/config");
const AuthService = require("../../core/services/AuthService");
const Logger = require("../../core/app/Logger");
const errors = require("../../config/errors/errors");
const path = require('path');
class UserController extends BaseController {
  // register
  register = async (req, res) => {
    try {
      if (req.method !== "POST") {
        Logger.log("Attempt to register with invalid method: " + req.method);
        return res.status(errors.METHOD_NOT_ALLOWED.code).json({
          status: false,
          message: errors.METHOD_NOT_ALLOWED.message,
          data: [],
        });
      }
      // Detect form-data vs JSON
      const resp = await Utils.detectContentType(req);

      if (resp.body === null) {
        Logger.log(
          "Unsupported content-type for register: " +
          req.headers["content-type"]
        );
        return res.status(errors.UNSUPPORTED_MEDIA_TYPE.code).json({
          status: false,
          message: errors.UNSUPPORTED_MEDIA_TYPE.message,
          data: [],
        });
      }
      // disctructure the data and clean it too
      const { email, username, password, accountType, phone, deviceId } = resp.body;
      // clean posted data
      if (!(await Utils.emailRegularExpression(email))) {
        Logger.log("Wrong email pattern");
        return res.status(errors.INVALID_CREDENTIALS.code).json({
          status: false,
          message: errors.INVALID_CREDENTIALS.message,
          data: [],
        });
      }
      // make sure no empty data is submitted
      if (!email || !username || !password || !accountType || !phone || !deviceId) {
        Logger.log("Missing required fields in registration payload");
        return res.status(errors.MISSING_FIELDS.code).json({
          status: false,
          message: errors.MISSING_FIELDS.message,
          data: [],
        });
      }

      const userModel = new UsersModel();
      // declare the transactionPayload variable
      const transactionPayload = [];
      // set the data object
      const userPayload = {
        userId: await Utils.genUuid(),
        username: await Utils.protectFunc(username),
        userEmail: await Utils.protectFunc(email),
        userPassword: await Utils.hashPassword(
          await Utils.protectFunc(password)
        ),
        userAccountType: await Utils.protectFunc(accountType),
        userPhone: Utils.phoneFormat(phone),
        createdAt: new Date().toISOString().slice(0, 19).replace("T", " "),
        updatedAt: new Date().toISOString().slice(0, 19).replace("T", " "),
      };
      //user email payload
      const userEmailsPayload = {
        usersEmailId: await Utils.genUuid(),
        userId: userPayload.userId,
        createdAt: new Date().toISOString().slice(0, 19).replace("T", " "),
        updatedAt: new Date().toISOString().slice(0, 19).replace("T", " "),
      };
      //user phone numbers payload
      const userPhonesPayload = {
        usersPhoneId: await Utils.genUuid(),
        userId: userPayload.userId,
        createdAt: new Date().toISOString().slice(0, 19).replace("T", " "),
        updatedAt: new Date().toISOString().slice(0, 19).replace("T", " "),
      };

      //user user meta data payload
      const metadataPayload = {
        metaId: await Utils.genUuid(),
        userId: userPayload.userId,
        deviceId: deviceId,
        ipAddress: String(await Utils.getClientIp(req)),
        createdAt: new Date().toISOString().slice(0, 19).replace("T", " "),
        updatedAt: new Date().toISOString().slice(0, 19).replace("T", " ")
      };

      //user house addresses payload
      const addressPayload = {
        addressId: await Utils.genUuid(),
        userId: userPayload.userId,
        createdAt: new Date().toISOString().slice(0, 19).replace("T", " "),
        updatedAt: new Date().toISOString().slice(0, 19).replace("T", " ")
      };

      //user account settings payload
      const accountSettingsPayload = {
        settingsId: await Utils.genUuid(),
        userId: userPayload.userId,
        createdAt: new Date().toISOString().slice(0, 19).replace("T", " "),
        updatedAt: new Date().toISOString().slice(0, 19).replace("T", " ")
      };

      //user user personal information payload
      const personalInfoPayload = {
        personalId: await Utils.genUuid(),
        userId: userPayload.userId,
        createdAt: new Date().toISOString().slice(0, 19).replace("T", " "),
        updatedAt: new Date().toISOString().slice(0, 19).replace("T", " ")
      };

      const usersMorePayload = {
        usersMoreDetailsId: await Utils.genUuid(),
        userId: userPayload.userId,
        createdAt: new Date().toISOString().slice(0, 19).replace("T", " "),
        updatedAt: new Date().toISOString().slice(0, 19).replace("T", " ")
      }

      //user virtual account payload
      const virtualAccountPayload = {
        virtualId: await Utils.genUuid(),
        userId: userPayload.userId,
        createdAt: new Date().toISOString().slice(0, 19).replace("T", " "),
        updatedAt: new Date().toISOString().slice(0, 19).replace("T", " ")
      };
      // education level
      const memberEduLevelPayload = {
        eduLevelId: await Utils.genUuid(),
        userId: userPayload.userId,
        createdAt: new Date().toISOString().slice(0, 19).replace("T", " "),
        updatedAt: new Date().toISOString().slice(0, 19).replace("T", " ")
      }
      // archievement payload
      const memberAcademicPayload = {
        memAcaAcheiveId: await Utils.genUuid(),
        userId: userPayload.userId,
        createdAt: new Date().toISOString().slice(0, 19).replace("T", " "),
        updatedAt: new Date().toISOString().slice(0, 19).replace("T", " ")
      }

      const allUsersData = await userModel.fetchData();
      if (allUsersData && allUsersData.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(allUsersData);
      }

      const userMemberIdGen = await Utils.membersIdGenerator(
        parseInt(allUsersData.length),
        "BSC",
        "ng"
      );

      // members payload
      const membersPayload = {
        memId: await Utils.genUuid(),
        userId: userPayload.userId,
        oaadMemberId: userMemberIdGen,
        createdAt: new Date().toISOString().slice(0, 19).replace("T", " "),
        updatedAt: new Date().toISOString().slice(0, 19).replace("T", " ")
      }

      //user wallet payload
      const walletPayload = {
        walletId: await Utils.genUuid(),
        userId: userPayload.userId,
        ledgerBalance: 0.0,
        walletBalance: 0.0,
        createdAt: new Date().toISOString().slice(0, 19).replace("T", " "),
        updatedAt: new Date().toISOString().slice(0, 19).replace("T", " ")
      };

      const userResearchInfoPayload = {
        usersResearchId: await Utils.genUuid(),
        userId: userPayload.userId,
        createdAt: new Date().toISOString().slice(0, 19).replace("T", " "),
        updatedAt: new Date().toISOString().slice(0, 19).replace("T", " ")
      }

      // check if the number was not valid
      if (userPayload.userPhone === null) {
        return res.status(errors.VALIDATION_FAILED.code).json({
          status: false,
          message: errors.VALIDATION_FAILED.message,
          data: [],
        });
      }
      // Check RabbitMQ first if the use is in queue
      if (config.rabbitmq.use_rabbit) {
        const pendingUser = await RabbitMQService.checkUserInQueue(
          "UserModel",
          userPayload
        );
        if (pendingUser) {
          Logger.log(
            `User already exists in Queue: ${pendingUser.userEmail} or ${pendingUser.username}`
          );
          return res.status(errors.USER_ALREADY_EXISTS.code).json({
            status: false,
            message: errors.USER_ALREADY_EXISTS.message + " in queue",
            data: [],
          });
        }
      }
      // generate opt code
      const OTP = await Utils.OTPGen();

      // insert the OTP into the database
      const otpPayload = {
        otpRecordId: await Utils.genUuid(),
        userId: userPayload.userId,
        otpRecordCode: String(OTP),
        otpRecordType: "register",
      };
      // get the device id
      const deviceIdModel = new UsersMetadataModel();
      const deviceIdData = await deviceIdModel.fetchData({ data: { deviceId: deviceId, isCache: false } });

      if (deviceIdData && deviceIdData.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(deviceIdData);
      }

      if (deviceIdData && deviceIdData.deviceId === deviceId) {
        const generateOtp = await AuthService.generateOTP(email);
        // send email
        await AlertService.sendEmailAlert(
          "Conflicting Device",
          `User this OTP code to reset device for registration purposes <strong style="color: #0b5394; font-size: 20px;">${generateOtp}</strong>`,
          `${email}`
        );
        return res.status(errors.CLEAR_DEVICE.code).json({
          status: false,
          message: errors.CLEAR_DEVICE.message,
          data: [],
        });

      }
      // check the database the user
      let existingUsers = [];
      allUsersData.map((user) => {
        if (user.userEmail === username || user.userPhone === username || user.username === username) {
          existingUsers.push(user);
        }
      });
      // check if exist
      if (existingUsers.length > 0) {
        Logger.log(
          `User already exists: ${existingUsers.userEmail} or ${existingUsers.username}`
        );
        return res.status(errors.USER_ALREADY_EXISTS.code).json({
          status: false,
          message: errors.USER_ALREADY_EXISTS.message,
          data: [],
        });
      }
      // prepare and push all the payloads inside the transactionPayload
      const payloads = [
        { table: "users", data: userPayload },
        { table: "members", data: membersPayload },
        { table: "usersAddress", data: addressPayload },
        { table: "usersPersonalInfo", data: personalInfoPayload },
        { table: "memberEduLevelInfo", data: memberEduLevelPayload },
        { table: "memberAcademicAchievements", data: memberAcademicPayload },
        { table: "usersResearchInfo", data: userResearchInfoPayload },
        { table: "usersEmail", data: userEmailsPayload },
        { table: "usersMoreDetails", data: usersMorePayload },
        { table: "usersPhoneNumbers", data: userPhonesPayload },
        { table: "userAccountSettings", data: accountSettingsPayload },
        { table: "usersMetadata", data: metadataPayload },
        { table: "virtualAccounts", data: virtualAccountPayload },
        { table: "wallet", data: walletPayload },
        { table: "oaadOtpRecord", data: otpPayload }
      ];
      // push all the payloads inside the transactionPayload
      transactionPayload.push(...payloads);
      // insert the data to database table
      const insertedUsers = await userModel.insertTransaction(transactionPayload);
      // insert
      if (insertedUsers && insertedUsers.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(insertedUsers);
      }
      // send email
      await AlertService.sendEmailAlert(
        "Account created",
        `User successfully registered, your OTP is <strong style="color: #0b5394; font-size: 20px;">${OTP}</strong>`,
        `${email}`
      );

      return res.status(errors.CREATED.code).json({
        status: true,
        message: errors.CREATED.message,
        data: {
          userId: userPayload.userId,
          email: email,
          phone: phone,
          userName: username,
          accountType: accountType,
        },
      });
    } catch (err) {
      Logger.log("Registration error: " + err.message);
      return res.status(errors.NOT_MODIFIED.code).json({
        status: false,
        message: errors.NOT_MODIFIED.message,
        data: [],
      });
    }
  };
  // update user data
  updateData = async (req, res) => {
    try {
      if (req.method !== "POST") {
        return res.status(errors.METHOD_NOT_ALLOWED.code).json({
          status: false,
          message: errors.METHOD_NOT_ALLOWED.message,
          data: [],
        });
      }

      const contentTypeData = await Utils.detectContentType(req);

      const user = req.user;
      // check if the user is set
      if (!user) {
        return res.status(errors.UNAUTHORIZED.code).json({
          status: false,
          message: errors.UNAUTHORIZED.message,
          data: [],
        });
      }

      const updateDataPayload = [];

      for (const [tableKey, tableData] of Object.entries(contentTypeData.body)) {

        const fileUpdaterResp = await Utils.saveUploadedFile(
          tableData,
          path.resolve('assets', user.username),
          ['image', 'video', 'audio', 'application']
        );
        // remove this if sent, to avoid it been modified
        fileUpdaterResp.updatedAt = new Date().toISOString().slice(0, 19).replace("T", " ");

        // remove the membership ID to avoid it been modified
        if (tableKey.trim() === "members") {
          fileUpdaterResp.oaadMemberId && delete fileUpdaterResp.oaadMemberId;
        }
        // remove the account number from the array
        if (tableKey.trim() === "virtualAccounts") {
          fileUpdaterResp.accountNumber && delete fileUpdaterResp.accountNumber;
        }
        // thes are unique values that cannot be allowed to be update through this means
        if (tableKey.trim() === "users") {
          fileUpdaterResp.userId && delete fileUpdaterResp.userId;
          fileUpdaterResp.username && delete fileUpdaterResp.username;
          fileUpdaterResp.userEmail && delete fileUpdaterResp.userEmail;
          fileUpdaterResp.userPassword && delete fileUpdaterResp.userPassword;
          fileUpdaterResp.userPhone && delete fileUpdaterResp.userPhone;
        }

        const comData = {
          table: tableKey,
          data: fileUpdaterResp,
          condition: "userId = ?",
          params: [user.userId]
        };
        updateDataPayload.push(comData);
      }

      const userModel = new UsersModel();
      const userUpdate = await userModel.updateTransaction(updateDataPayload);

      if (userUpdate && userUpdate.errorStatus === false) {
        await Utils.unlinkFile(updateDataPayload);
        return res.status(errors.NO_CONTENT.code).json(userUpdate);
      }

      return res.status(errors.SUCCESS.code).json(userUpdate);

    } catch (err) {
      Logger.error("Update Data error:", err.message);
      return res.status(errors.INTERNAL_SERVER_ERROR.code).json({
        status: errors.INTERNAL_SERVER_ERROR.code,
        message: err.message,
        data: [],
      });
    }
  }
  // verify account
  accountActivate = async (req, res) => {
    try {
      if (req.method !== "POST") {
        Logger.log(
          "Attempt to Verify Account with invalid method: " + req.method
        );
        return res.status(errors.METHOD_NOT_ALLOWED.code).json({
          status: false,
          message: errors.METHOD_NOT_ALLOWED.message,
          data: [],
        });
      }

      //Logger.log('Attempt to register with invalid method: ' + JSON.stringify(req.body));
      // Detect form-data vs JSON
      const resp = await Utils.detectContentType(req);

      if (resp.body === null) {
        Logger.log(
          "Unsupported content-type for register: " +
          req.headers["content-type"]
        );
        return res.status(errors.UNSUPPORTED_MEDIA_TYPE.code).json({
          status: false,
          message: errors.UNSUPPORTED_MEDIA_TYPE.message,
          data: [],
        });
      }
      // disctructure the data and clean it too
      const { email, otp } = resp.body;
      // clean posted data
      if (!(await Utils.emailRegularExpression(email))) {
        Logger.log("Wrong email pattern");
        return res.status(errors.INVALID_CREDENTIALS.code).json({
          status: false,
          message: errors.INVALID_CREDENTIALS.message,
          data: [],
        });
      }
      // make sure no empty data is submitted
      if (!email || !otp) {
        Logger.log("Missing required fields in registration payload");
        return res.status(errors.MISSING_FIELDS.code).json({
          status: false,
          message: errors.MISSING_FIELDS.message,
          data: [],
        });
      }

      // user data payload
      const userPayload = {
        userEmail: await Utils.protectFunc(email),
        userStatus: 1,
        updatedAt: new Date().toISOString().slice(0, 19).replace("T", " "),
      };
      /* check if the user is available in the database*/
      const userModel = new UsersModel();
      // check if the user is valid and not already validated
      const user = await userModel.fetchData({ data: userPayload, isCache: false });

      if (user && user.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(user);
      }
      // check if the user is available
      if (!user) {
        return res.status(errors.USER_NOT_FOUND.code).json({
          status: false,
          message: errors.USER_NOT_FOUND.message,
          data: [],
        });
      }
      // check if the user is already validated
      if (user && user.userStatus > 0) {
        return res.status(errors.DATA_VALIDATED_ALREADY.code).json({
          status: false,
          message: errors.DATA_VALIDATED_ALREADY.message,
          data: []
        });
      }
      // create otp code payload data
      const otpPayload = {
        userId: user.userId,
        otpRecordCode: String(otp)
      };
      // OTP code obj
      const otpCodeObj = new OaadOtpRecordModel();
      // get otp code
      const otpCode = await otpCodeObj.fetchData({ data: otpPayload, isCache: false });

      if (otpCode && otpCode.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(otpCode);
      }
      // check if the otp is avalaible
      if (otpCode && otpCode.length < 1) {
        return res.status(errors.INVALID_CREDENTIALS.code).json({
          status: false,
          message: errors.INVALID_CREDENTIALS.message,
          data: [],
        });
      }

      if (otpCode.otpRecordCode !== otp) {
        return res.status(errors.INVALID_CREDENTIALS.code).json({
          status: false,
          message: errors.INVALID_CREDENTIALS.message,
          data: [],
        });
      }
      // update payload
      const userUpdatePayload = {
        payload: userPayload, //data and values to update on the table with
        condition: "userEmail = ? AND userId = ? AND userStatus = ?",
        params: [email, user.userId, 0], //values for the condition statement
      };

      // activate account now
      const userUpdate = await userModel.updateData(userUpdatePayload);
      if (userUpdate && userUpdate.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(userUpdate);
      }
      // check if the data was updated
      if ((userUpdate && userUpdate.affectedRows < 1) || !userUpdate) {
        return res.status(errors.ALREADY_ACTIVATED.code).json({
          status: false,
          message: errors.ALREADY_ACTIVATED.message,
          data: [],
        });
      }
      // update payload
      const otpDeletePayload = {
        payload: otpPayload, //data and values to update on the table with
        condition: "userId = ? AND otpRecordCode = ?",
        params: [user.userId, otp], //values for the condition statement
      };
      // delete the otp code
      const deletedData = await otpCodeObj.deleteData(otpDeletePayload);
      if (deletedData && deletedData.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(deletedData);
      }
      // response back to the user
      return res.status(errors.CREATED.code).json({
        status: true,
        message: errors.CREATED.message,
        data: [],
      });
    } catch (error) {
      Logger.log("Account verification error: " + error.message);
      return res.status(errors.NOT_MODIFIED.code).json({
        status: false,
        message: errors.NOT_MODIFIED.message,
        data: [],
      });
    }
  };
  // login method
  login = async (req, res) => {
    try {
      if (req.method !== "POST") {
        Logger.log(`Invalid method: ${req.method}`);
        return res.status(errors.METHOD_NOT_ALLOWED.code).json({
          status: false,
          message: errors.METHOD_NOT_ALLOWED.message,
          data: [],
        });
      }

      const contentTypeData = await Utils.detectContentType(req);

      const { username, password, deviceId, otp } = contentTypeData.body;

      if (!username || !password || !deviceId) {
        return res.status(errors.MISSING_FIELDS.code).json({
          status: false,
          message: errors.MISSING_FIELDS.message,
          data: [],
        });
      }

      if (!await Utils.isValidIdentifier(username)) {
        return res.status(errors.INVALID_CREDENTIALS.code).json({
          status: false,
          message: errors.INVALID_CREDENTIALS.message,
          data: [],
        });
      }
      const userDataPayload = {
        userEmail: username,
        userPhone: username,
        username: username
      }
      const userModel = new UsersModel();
      const user = await userModel.fetchData({ data: userDataPayload, isCache: false });
      if (user && user.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(user);
      }
      if (!user) {
        return res.status(errors.WRONG_USERNAME_OR_PASS.code).json({
          status: false,
          message: errors.WRONG_USERNAME_OR_PASS.message,
          data: [],
        });
      }

      const passwordMatch = await Utils.verifyPassword(password, user.userPassword);

      if (!passwordMatch) {
        return res.status(errors.WRONG_USERNAME_OR_PASS.code).json({
          status: false,
          message: errors.WRONG_USERNAME_OR_PASS.message,
          data: [],
        });
      }

      if (user.userStatus < 1) {
        return res.status(errors.ACCOUNT_NOT_VALIDATED.code).json({
          status: false,
          message: errors.ACCOUNT_NOT_VALIDATED.message,
          data: [],
        });
      }

      if (user.userStatus === 2) {
        return res.status(errors.ACCOUNT_BLOCKED.code).json({
          status: false,
          message: errors.ACCOUNT_BLOCKED.message,
          data: [],
        });
      }

      if (user.userStatus === 3) {
        return res.status(errors.ACCOUNT_BANNED.code).json({
          status: false,
          message: errors.ACCOUNT_BANNED.message,
          data: [],
        });
      }

      // get other user data
      const userMoreDataPayload = {
        userId: user.userId,
        userEmail: user.userEmail
      }

      // ✅ Check if MFA is enabled
      if (user.mfaEnabled) {
        if (!otp) {
          // No OTP provided yet → Send OTP and wait
          const generated = await AuthService.generateOTP(user.userEmail);

          // In production, send this OTP via SMS, Email, Push, etc.
          Logger.warn(`Generated OTP for ${username}: ${generated}`);
          // send email
          await AlertService.sendEmailAlert(
            "Login OTP Code",
            `A login was initiated, use the OTP code below to finalize login <strong style="color: #0b5394; font-size: 20px;">${generated}</strong>`,
            `${user.userEmail}`
          );

          delete user.userPassword;

          return res.status(errors.OTP_CODE_SENT.code).json({
            status: false,
            message: errors.OTP_CODE_SENT.message,
            data: {
              otpSent: true,
              user: user, // return so client can retry with OTP
            },
          });
        } else {
          // OTP was provided → validate it
          const validOtp = await AuthService.verifyOTP(user.userEmail, otp);
          if (!validOtp) {
            return res.status(errors.INVALID_CREDENTIALS.code).json({
              status: false,
              message: errors.INVALID_CREDENTIALS.message + ` wrong OTP code ${otp}`,
              data: [],
            });
          }
        }
      }
      // ✅ MFA passed or not required → login success
      const tokens = await AuthService.generateTokens(user);
      await AuthService.registerSession(user.userEmail);

      let dataObj = {};
      // delete the user password from the array
      delete user.userPassword;
      // add the user data
      dataObj.user = user;
      // add the jwt token
      dataObj.user.bearerToken = tokens.accessToken,
        dataObj.user.refreshToken = tokens.refreshToken
      // update online status
      const metadataPayload = {
        userId: user.userId,
        deviceId: deviceId,
        isOnline: 1,
        ipAddress: String(await Utils.getClientIp(req)),
        updatedAt: new Date().toISOString().slice(0, 19).replace("T", " "),
      };
      // User metadata
      const metadataModel = new UsersMetadataModel();
      // prepare the update payload
      const metadataUpdateData = {
        payload: metadataPayload,
        condition: "userId = ?",
        params: [user.userId]
      }
      // update the table
      const updateData = await metadataModel.updateData(metadataUpdateData);

      if (updateData && updateData.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(updateData);
      }
      // fetch the data from table
      const metaData = await metadataModel.fetchData({ data: userMoreDataPayload, isCache: false });

      if (metaData && metaData.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(metaData);
      }

      dataObj.metadata = {};
      if (metaData) {
        delete metaData.createdAt;
        delete metaData.updatedAt;
        delete metaData.userId;
        dataObj.metadata = metaData;
      }

      // User account settings details
      const accountSettingsModel = new UserAccountSettingsModel();
      const accountSettings = await accountSettingsModel.fetchData({ data: userMoreDataPayload, isCache: false });
      if (accountSettings && accountSettings.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(accountSettings);
      }
      dataObj.settings = {};
      if (accountSettings) {
        delete accountSettings.createdAt;
        delete accountSettings.updatedAt;
        delete accountSettings.userId;
        dataObj.settings = accountSettings;
      }

      // User personal info
      const personalInfoModel = new UsersPersonalInfoModel();
      const personalInfo = await personalInfoModel.fetchData({ data: userMoreDataPayload, isCache: false });
      if (personalInfo && personalInfo.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(personalInfo);
      }
      dataObj.personalInfo = {};
      if (personalInfo) {
        delete personalInfo.createdAt;
        delete personalInfo.updatedAt;
        delete personalInfo.userId;
        dataObj.personalInfo = personalInfo;
      }
      // User roles
      const userMoreModel = new UsersMoreDetailsModel();
      const userDetails = await userMoreModel.fetchData({ data: userMoreDataPayload, isCache: false });
      if (userDetails && userDetails.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(userDetails);
      }
      dataObj.userDetails = {};
      if (userDetails) {
        delete userDetails.createdAt;
        delete userDetails.updatedAt;
        delete userDetails.userId;
        dataObj.userDetails = userDetails;
      }

      const memberModel = new MembersModel();
      const members = await memberModel.fetchData({ data: userMoreDataPayload, isCache: false });
      if (members && members.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(members);
      }
      dataObj.members = {};
      if (members) {
        delete members.createdAt;
        delete members.updatedAt;
        delete members.userId;
        dataObj.members = members;
      }

      const memberAccademicAcheiveModel = new MemberAcademicAchievementsModel();
      const membersAcadAchievement = await memberAccademicAcheiveModel.fetchData({ data: userMoreDataPayload, isAll: true, isCache: false });
      if (membersAcadAchievement && membersAcadAchievement.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(membersAcadAchievement);
      }
      dataObj.archivements = [];
      if (membersAcadAchievement.length > 0) {
        membersAcadAchievement.map((arch) => {
          delete arch.createdAt;
          delete arch.updatedAt;
          delete arch.userId;
          dataObj.archivements.push(arch);
        });
      }

      const memberEduLevelInfoModel = new MemberEduLevelInfoModel();
      const memberEduLevelInfo = await memberEduLevelInfoModel.fetchData({ data: userMoreDataPayload, isCache: false });
      if (memberEduLevelInfo && memberEduLevelInfo.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(memberEduLevelInfo);
      }
      dataObj.memberEduLevelInfo = {};
      if (memberEduLevelInfo) {
        delete memberEduLevelInfo.createdAt;
        delete memberEduLevelInfo.updatedAt;
        delete memberEduLevelInfo.userId;
        dataObj.memberEduLevelInfo = memberEduLevelInfo;
      }
      // User address
      const userAddressModel = new UsersAddressModel();
      const userAddress = await userAddressModel.fetchData({ data: userMoreDataPayload, isCache: false });
      if (userAddress && userAddress.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(userAddress);
      }
      dataObj.addresses = {};
      if (userAddress) {
        delete userAddress.createdAt;
        delete userAddress.updatedAt;
        delete userAddress.userId;
        dataObj.addresses = userAddress;
      }

      // User emails
      const userResearchModel = new UsersResearchInfoModel();
      const userResearch = await userResearchModel.fetchData({ data: userMoreDataPayload, isCache: false });
      if (userResearch && userResearch.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(userResearch);
      }
      dataObj.researchInfo = {};
      if (userResearch) {
        delete userResearch.createdAt;
        delete userResearch.updatedAt;
        delete userResearch.userId;
        dataObj.researchInfo = userResearch;
      }


      // User emails
      const userEmailsModel = new UsersEmailModel();
      const userEmails = await userEmailsModel.fetchData({ data: userMoreDataPayload, isCache: false });
      if (userEmails && userEmails.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(userEmails);
      }
      dataObj.emails = {};
      if (userEmails) {
        delete userEmails.createdAt;
        delete userEmails.updatedAt;
        delete userEmails.userId;
        dataObj.emails = userEmails;
      }

      // User phone numbers
      const userPhoneModel = new UsersPhoneNumbersModel();
      const userPhoneNumbers = await userPhoneModel.fetchData({ data: userMoreDataPayload, isCache: false });
      if (userPhoneNumbers && userPhoneNumbers.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(userPhoneNumbers);
      }
      dataObj.phoneNumbers = {};
      if (userPhoneNumbers) {
        delete userPhoneNumbers.createdAt;
        delete userPhoneNumbers.updatedAt;
        delete userPhoneNumbers.userId;
        dataObj.phoneNumbers = userPhoneNumbers;
      }

      // User virtual account
      const virtualAccountModel = new VirtualAccountsModel();
      const userVirtualAccount = await virtualAccountModel.fetchData({ data: userMoreDataPayload, isAll: true, isCache: false });
      if (userVirtualAccount && userVirtualAccount.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(userVirtualAccount);
      }
      dataObj.virtualAccounts = [];
      userVirtualAccount.map((data) => {
        delete data.userId;
        dataObj.virtualAccounts.push(data);
      });
      // User wallet
      const userWalletModel = new WalletModel();
      const userWallet = await userWalletModel.fetchData({ data: userMoreDataPayload, isCache: false });
      if (userWallet && userWallet.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(userWallet);
      }
      dataObj.wallet = {};
      if (userWallet) {
        delete userWallet.createdAt;
        delete userWallet.updatedAt;
        delete userWallet.userId;
        dataObj.wallet = userWallet;
      }
      const userMetaModel = new UsersMetadataModel();
      const metaUpdate = await userMetaModel.updateData({
        payload: { userId: user.userId, isOnline: 1 },
        condition: 'userId = ? AND isOnline = ?',
        params: [user.userId, 0]
      });

      if (metaUpdate && metaUpdate.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(metaUpdate);
      }
      // return response to user
      return res.status(errors.SUCCESS.code).json({
        status: true,
        message: errors.SUCCESS.message,
        data: dataObj
      });
    } catch (err) {
      Logger.error('Login error:', err.message);
      return res.status(errors.NOT_MODIFIED.code).json({
        status: false,
        message: errors.NOT_MODIFIED.message,
        data: [],
      });
    }
  };
  // otp resending
  otpSender = async (req, res) => {
    try {
      if (req.method !== "POST") {
        return res.status(errors.METHOD_NOT_ALLOWED.code).json({
          status: false,
          message: errors.METHOD_NOT_ALLOWED.message,
          data: [],
        });
      }

      const contentTypeData = await Utils.detectContentType(req);
      const { email } = contentTypeData.body;

      if (!email) {
        return res.status(errors.MISSING_FIELDS.code).json({
          status: false,
          message: "Username or email is required to send OTP.",
          data: [],
        });
      }

      if (!await Utils.isValidIdentifier(email)) {
        return res.status(errors.INVALID_CREDENTIALS.code).json({
          status: false,
          message: errors.INVALID_CREDENTIALS.message,
          data: [],
        });
      }

      const userModel = new UsersModel();
      const user = await userModel.fetchData({ data: { userEmail: email }, isCache: false });
      if (user && user.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(user);
      }
      if (user.length < 1) {
        return res.status(errors.USER_NOT_FOUND.code).json({
          status: false,
          message: errors.USER_NOT_FOUND.message,
          data: [],
        });
      }
      const generatedOTP = await AuthService.getNewOTP(user.userEmail);

      await AlertService.sendEmailAlert(
        "Your OTP Code",
        `Use this OTP code to proceed,  Expire in ${config.otp_expiration_time} minutes: <strong style="color:#0b5394;font-size:20px;">${generatedOTP}</strong>`,
        `${user.userEmail}`
      );

      return res.status(errors.OTP_CODE_SENT.code).json({
        status: true,
        message: errors.OTP_CODE_SENT.message + `, Expire in ${config.otp_expiration_time} minutes`,
        data: { otpSent: true }
      });
    } catch (err) {
      Logger.error("sendOtp error:", err.message);
      return res.status(errors.INTERNAL_SERVER_ERROR.code).json({
        status: false,
        message: err.message,
        data: [],
      });
    }
  };
  // reset password
  resetPassword = async (req, res) => {
    try {
      if (req.method !== "POST") {
        return res.status(errors.METHOD_NOT_ALLOWED.code).json({
          status: false,
          message: errors.METHOD_NOT_ALLOWED.message,
          data: [],
        });
      }

      const contentTypeData = await Utils.detectContentType(req);

      const { deviceId, email } = contentTypeData.body;

      if (!deviceId || !email) {
        return res.status(errors.MISSING_FIELDS.code).json({
          status: false,
          message: "Reset token and new password are required.",
          data: [],
        });
      }

      const userModel = new UsersModel();
      // 
      const user = await userModel.fetchData({ data: { userEmail: email }, isCache: false });
      if (user && user.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(user);
      }
      if (user.length < 1) {
        return res.status(errors.WRONG_USERNAME_OR_PASS.code).json({
          status: false,
          message: errors.WRONG_USERNAME_OR_PASS.message,
          data: [],
        });
      }

      if (user.userStatus < 1) {
        return res.status(errors.ACCOUNT_NOT_VALIDATED.code).json({
          status: false,
          message: errors.ACCOUNT_NOT_VALIDATED.message,
          data: [],
        });
      }

      if (user.userStatus === 2) {
        return res.status(errors.ACCOUNT_BLOCKED.code).json({
          status: false,
          message: errors.ACCOUNT_BLOCKED.message,
          data: [],
        });
      }
      if (user.userStatus === 3) {
        return res.status(errors.ACCOUNT_BANNED.code).json({
          status: false,
          message: errors.ACCOUNT_BANNED.message,
          data: [],
        });
      }
      // generate otp
      const generatedOTP = await AuthService.generateOTP(user.userEmail);
      await AlertService.sendEmailAlert(
        "Password Reset Code",
        `Use this OTP code to proceed This will expire in ${config.otp_expiration_time} minutes: <strong style="color:#0b5394;font-size:20px;">${generatedOTP}</strong>`,
        `${user.userEmail}`
      );

      return res.status(errors.OTP_CODE_SENT.code).json({
        status: true,
        message: errors.OTP_CODE_SENT.message + ' Expire in ' + config.otp_expiration_time + ' Minutes',
        data: { otpSent: true }
      });

    } catch (err) {
      Logger.error("resetPassword error:", err.message);
      return res.status(errors.INTERNAL_SERVER_ERROR.code).json({
        status: false,
        message: err.message,
        data: [],
      });
    }
  };
  // change password
  changePassword = async (req, res) => {
    try {
      if (req.method !== "POST") {
        return res.status(errors.METHOD_NOT_ALLOWED.code).json({
          status: false,
          message: errors.METHOD_NOT_ALLOWED.message,
          data: [],
        });
      }

      const contentTypeData = await Utils.detectContentType(req);

      const { otp, email, newPassword } = contentTypeData.body;

      if (!email || !otp || !newPassword) {
        return res.status(errors.MISSING_FIELDS.code).json({
          status: false,
          message: errors.MISSING_FIELDS.message,
          data: [],
        });
      }

      const userModel = new UsersModel();

      const user = await userModel.fetchData({ data: { userEmail: email }, isCache: false });
      if (user && user.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(user);
      }
      if (user.length < 1) {
        return res.status(errors.USER_NOT_FOUND.code).json({
          status: false,
          message: errors.USER_NOT_FOUND.message,
          data: [],
        });
      }
      // validate the OTP
      const verifyOtp = await AuthService.verifyOTP(email, otp);
      // validate the OTP
      if (!verifyOtp) {
        return res.status(errors.INVALID_CREDENTIALS.code).json({
          status: false,
          message: 'Expired OTP or ' + errors.INVALID_CREDENTIALS.message + ` for OTP`,
          data: [],
        });
      }
      // check the token
      const passwordResetted = await AuthService.resetPassword(newPassword, email);

      if (!passwordResetted) {
        // hash  the new password
        return res.status(errors.NOT_MODIFIED.code).json({
          status: false,
          message: "Password not modified., wrong invalid user credentials",
          data: [],
        });
      }
      return res.status(errors.SUCCESS.code).json({
        status: true,
        message: "Password changed successfully.",
        data: [],
      });

    } catch (err) {
      Logger.error("changePassword error:", err.message);
      return res.status(errors.INTERNAL_SERVER_ERROR.code).json({
        status: false,
        message: err.message,
        data: [],
      });
    }
  };
  // logout
  logout = async (req, res) => {
    try {
      if (req.method !== "POST") {
        return res.status(errors.METHOD_NOT_ALLOWED.code).json({
          status: errors.METHOD_NOT_ALLOWED.code,
          message: errors.METHOD_NOT_ALLOWED.message,
          data: [],
        });
      }

      const contentTypeData = await Utils.detectContentType(req);
      const { email, deviceId } = contentTypeData.body;

      if (!req.user || !req.user.userEmail || !req.user.userId) {
        return res.status(errors.UNAUTHORIZED.code).json({
          status: errors.UNAUTHORIZED.code,
          message: errors.UNAUTHORIZED.message,
          data: [],
        });
      }

      if (!email || !deviceId) {
        return res.status(errors.MISSING_FIELDS.code).json({
          status: errors.MISSING_FIELDS.code,
          message: errors.MISSING_FIELDS.message,
          data: [],
        });
      }

      const user = {
        ...req.user,
        deviceId
      };

      const logoutStatus = await AuthService.logout(user);
      const message = logoutStatus ? 'Logged out successfully' : 'Already logged out';

      return res.status(errors.SUCCESS.code).json({
        status: errors.SUCCESS.code,
        message,
        data: []
      });

    } catch (err) {
      Logger.error("Logout error:", err.message);
      return res.status(errors.INTERNAL_SERVER_ERROR.code).json({
        status: errors.INTERNAL_SERVER_ERROR.code,
        message: err.message,
        data: [],
      });
    }
  };
  // update user
  userUpdate = async (req, res) => {
    try {
      if (req.method !== "POST") {
        return res.status(errors.METHOD_NOT_ALLOWED.code).json({
          status: false,
          message: errors.METHOD_NOT_ALLOWED.message,
          data: [],
        });
      }

      const contentTypeData = await Utils.detectContentType(req);

      const user = req.user;
      // check if the user is set
      if (!user) {
        return res.status(errors.UNAUTHORIZED.code).json({
          status: false,
          message: errors.UNAUTHORIZED.message,
          data: [],
        });
      }

      const updateDataPayload = [];

      for (const [tableKey, tableData] of Object.entries(contentTypeData.body)) {
        tableData.updatedAt = new Date().toISOString().slice(0, 19).replace("T", " ");
        const comData = {
          table: tableKey,
          data: tableData,
          condition: "userId = ?",
          params: [user.userId]
        };

        updateDataPayload.push(comData);
      }

      const userModel = new UsersModel();
      const userUpdate = await userModel.updateTransaction(updateDataPayload);
      if (userUpdate && userUpdate.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(userUpdate);
      }
      if (!userUpdate) {
        return res.status(errors.VALIDATION_FAILED.code).json({
          status: false,
          message: "Update failed",
          data: [],
        });
      }

      return res.status(errors.SUCCESS.code).json(userUpdate);

    } catch (err) {
      Logger.error("Profile error:", err.message);
      return res.status(errors.INTERNAL_SERVER_ERROR.code).json({
        status: errors.INTERNAL_SERVER_ERROR.code,
        message: err.message,
        data: [],
      });
    }
  };
  // update members
  memberUpdate = async (req, res) => {
    try {
      if (req.method !== "POST") {
        return res.status(errors.METHOD_NOT_ALLOWED.code).json({
          status: false,
          message: errors.METHOD_NOT_ALLOWED.message,
          data: [],
        });
      }

      const contentTypeData = await Utils.detectContentType(req);

      const user = req.user;
      // check if the user is set
      if (!user) {
        return res.status(errors.UNAUTHORIZED.code).json({
          status: false,
          message: errors.UNAUTHORIZED.message,
          data: [],
        });
      }

      const updateDataPayload = [];

      for (const [tableKey, tableData] of Object.entries(contentTypeData.body)) {
        tableData.updatedAt = new Date().toISOString().slice(0, 19).replace("T", " ");
        const comData = {
          table: tableKey,
          data: tableData,
          condition: "userId = ?",
          params: [user.userId]
        };

        updateDataPayload.push(comData);
      }

      const userModel = new UsersModel();
      const userUpdate = await userModel.updateTransaction(updateDataPayload);
      if (userUpdate && userUpdate.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(userUpdate);
      }
      if (!userUpdate) {
        return res.status(errors.VALIDATION_FAILED.code).json({
          status: false,
          message: "Update failed",
          data: [],
        });
      }

      return res.status(errors.SUCCESS.code).json(userUpdate);

    } catch (err) {
      Logger.error("Profile error:", err.message);
      return res.status(errors.INTERNAL_SERVER_ERROR.code).json({
        status: errors.INTERNAL_SERVER_ERROR.code,
        message: err.message,
        data: [],
      });
    }
  };
  // profile
  profile = async (req, res) => {
    try {
      if (req.method !== "POST") {
        return res.status(errors.METHOD_NOT_ALLOWED.code).json({
          status: false,
          message: errors.METHOD_NOT_ALLOWED.message,
          data: [],
        });
      }

      const contentTypeData = await Utils.detectContentType(req);

      const user = req.user;
      // check if the user is set
      if (!user) {
        return res.status(errors.UNAUTHORIZED.code).json({
          status: false,
          message: errors.UNAUTHORIZED.message,
          data: [],
        });
      }

      const { deviceId } = contentTypeData.body;

      // get other user data
      const userMoreDataPayload = {
        userId: user.userId,
        userEmail: user.userEmail
      }

      let dataObj = {};
      // delete the user password from the array
      delete user.userPassword;
      delete user.iat;
      delete user.exp;
      // add the user data
      dataObj.user = user;
      // update online status
      const metadataPayload = {
        userId: user.userId,
        deviceId: deviceId,
        isOnline: 1,
        ipAddress: String(await Utils.getClientIp(req)),
        updatedAt: new Date().toISOString().slice(0, 19).replace("T", " "),
      };
      // User metadata
      const metadataModel = new UsersMetadataModel();
      // prepare the update payload
      const metadataUpdateData = {
        payload: metadataPayload,
        condition: "userId = ?",
        params: [user.userId]
      }
      // update the table
      const updateData = await metadataModel.updateData(metadataUpdateData);
      if (updateData && updateData.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(updateData);
      }
      // fetch the data from table
      const metaData = await metadataModel.fetchData({ data: userMoreDataPayload, isCache: false });
      if (metaData && metaData.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(metaData);
      }
      dataObj.metadata = {};
      if (metaData) {
        delete metaData.createdAt;
        delete metaData.updatedAt;
        delete metaData.userId;
        dataObj.metadata = metaData;
      }

      // User account settings details
      const accountSettingsModel = new UserAccountSettingsModel();
      const accountSettings = await accountSettingsModel.fetchData({ data: userMoreDataPayload, isCache: false });
      if (accountSettings && accountSettings.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(accountSettings);
      }
      dataObj.settings = {};
      if (accountSettings) {
        delete accountSettings.createdAt;
        delete accountSettings.updatedAt;
        delete accountSettings.userId;
        dataObj.settings = accountSettings;
      }

      // User personal info
      const personalInfoModel = new UsersPersonalInfoModel();
      const personalInfo = await personalInfoModel.fetchData({ data: userMoreDataPayload, isCache: false });
      if (personalInfo && personalInfo.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(personalInfo);
      }
      dataObj.personalInfo = {};
      if (personalInfo) {
        delete personalInfo.createdAt;
        delete personalInfo.updatedAt;
        delete personalInfo.userId;
        dataObj.personalInfo = personalInfo;
      }
      // User roles
      const userMoreModel = new UsersMoreDetailsModel();
      const userDetails = await userMoreModel.fetchData({ data: userMoreDataPayload, isCache: false });
      if (userDetails && userDetails.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(userDetails);
      }
      dataObj.userDetails = {};
      if (userDetails) {
        delete userDetails.createdAt;
        delete userDetails.updatedAt;
        delete userDetails.userId;
        dataObj.userDetails = userDetails;
      }

      const memberModel = new MembersModel();
      const members = await memberModel.fetchData({ data: userMoreDataPayload, isCache: false });
      if (members && members.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(members);
      }
      dataObj.members = {};
      if (members) {
        delete members.createdAt;
        delete members.updatedAt;
        delete members.userId;
        dataObj.members = members;
      }

      const memberAccademicAcheiveModel = new MemberAcademicAchievementsModel();
      const membersAcadAchievement = await memberAccademicAcheiveModel.fetchData({ data: userMoreDataPayload, isAll: true, isCache: false });
      if (membersAcadAchievement && membersAcadAchievement.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(membersAcadAchievement);
      }
      dataObj.archivements = [];
      if (membersAcadAchievement.length > 0) {
        membersAcadAchievement.map((arch) => {
          delete arch.createdAt;
          delete arch.updatedAt;
          delete arch.userId;
          dataObj.archivements.push(arch);
        });
      }

      const memberEduLevelInfoModel = new MemberEduLevelInfoModel();
      const memberEduLevelInfo = await memberEduLevelInfoModel.fetchData({ data: userMoreDataPayload, isCache: false });
      if (memberEduLevelInfo && memberEduLevelInfo.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(memberEduLevelInfo);
      }
      dataObj.memberEduLevelInfo = {};
      if (memberEduLevelInfo) {
        delete memberEduLevelInfo.createdAt;
        delete memberEduLevelInfo.updatedAt;
        delete memberEduLevelInfo.userId;
        dataObj.memberEduLevelInfo = memberEduLevelInfo;
      }
      // User address
      const userAddressModel = new UsersAddressModel();
      const userAddress = await userAddressModel.fetchData({ data: userMoreDataPayload, isCache: false });
      if (userAddress && userAddress.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(userAddress);
      }
      dataObj.addresses = {};
      if (userAddress) {
        delete userAddress.createdAt;
        delete userAddress.updatedAt;
        delete userAddress.userId;
        dataObj.addresses = userAddress;
      }

      // User emails
      const userResearchModel = new UsersResearchInfoModel();
      const userResearch = await userResearchModel.fetchData({ data: userMoreDataPayload, isCache: false });
      if (userResearch && userResearch.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(userResearch);
      }
      dataObj.researchInfo = {};
      if (userResearch) {
        delete userResearch.createdAt;
        delete userResearch.updatedAt;
        delete userResearch.userId;
        dataObj.researchInfo = userResearch;
      }


      // User emails
      const userEmailsModel = new UsersEmailModel();
      const userEmails = await userEmailsModel.fetchData({ data: userMoreDataPayload, isCache: false });
      if (userEmails && userEmails.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(userEmails);
      }
      dataObj.emails = {};
      if (userEmails) {
        delete userEmails.createdAt;
        delete userEmails.updatedAt;
        delete userEmails.userId;
        dataObj.emails = userEmails;
      }

      // User phone numbers
      const userPhoneModel = new UsersPhoneNumbersModel();
      const userPhoneNumbers = await userPhoneModel.fetchData({ data: userMoreDataPayload, isCache: false });
      if (userPhoneNumbers && userPhoneNumbers.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(userPhoneNumbers);
      }
      dataObj.phoneNumbers = {};
      if (userPhoneNumbers) {
        delete userPhoneNumbers.createdAt;
        delete userPhoneNumbers.updatedAt;
        delete userPhoneNumbers.userId;
        dataObj.phoneNumbers = userPhoneNumbers;
      }

      // User virtual account
      const virtualAccountModel = new VirtualAccountsModel();
      const userVirtualAccount = await virtualAccountModel.fetchData({ data: userMoreDataPayload, isAll: true, isCache: false });
      if (userVirtualAccount && userVirtualAccount.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(userVirtualAccount);
      }
      dataObj.virtualAccounts = [];
      userVirtualAccount.map((data) => {
        delete data.userId;
        dataObj.virtualAccounts.push(data);
      });
      // User wallet
      const userWalletModel = new WalletModel();
      const userWallet = await userWalletModel.fetchData({ data: userMoreDataPayload, isCache: false });
      if (userWallet && userWallet.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(userWallet);
      }
      dataObj.wallet = {};
      if (userWallet) {
        delete userWallet.createdAt;
        delete userWallet.updatedAt;
        delete userWallet.userId;
        dataObj.wallet = userWallet;
      }
      const userMetaModel = new UsersMetadataModel();
      const userUpdateData = await userMetaModel.updateData({
        payload: { userId: user.userId, isOnline: 1 },
        condition: 'userId = ? AND isOnline = ?',
        params: [user.userId, 0]
      });

      if (userUpdateData && userUpdateData.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(userUpdateData);
      }
      // return response to user
      return res.status(errors.SUCCESS.code).json({
        status: true,
        message: errors.SUCCESS.message,
        data: dataObj
      });

    } catch (err) {
      Logger.error("Profile error:", err.message);
      return res.status(errors.INTERNAL_SERVER_ERROR.code).json({
        status: errors.INTERNAL_SERVER_ERROR.code,
        message: err.message,
        data: [],
      });
    }
  };
  // delete account
  deleteAccount = async (req, res) => {
    try {
      if (req.method !== "POST") {
        return res.status(errors.METHOD_NOT_ALLOWED.code).json({
          status: false,
          message: errors.METHOD_NOT_ALLOWED.message,
          data: [],
        });
      }

      const contentTypeData = await Utils.detectContentType(req);

      const user = req.user;
      // check if the user is set
      if (!user) {
        return res.status(errors.UNAUTHORIZED.code).json({
          status: false,
          message: errors.UNAUTHORIZED.message,
          data: [],
        });
      }

      const { email, reasonForADelete, deviceId } = contentTypeData.body;

      if (!reasonForADelete || !deviceId) {
        return res.status(errors.MISSING_FIELDS.code).json({
          status: false,
          message: errors.MISSING_FIELDS.message,
          data: [],
        });
      }

      if (email !== user.userEmail) {
        return res.status(errors.FORBIDDEN.code).json({
          status: false,
          message: errors.FORBIDDEN.message,
          data: [],
        });
      }

      // prepare the data deleting payload
      const userDeletePayload = {
        condition: "userId = ? AND userEmail = ?",
        params: [user.userId, email]
      }

      // get the user wallet
      const walletModel = new WalletModel();
      const walletData = await walletModel.fetchData({ data: { userId: user.userId } });
      if (walletData && walletData.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(walletData);
      }
      // get the user wallet
      const membersModel = new MembersModel();
      const membersData = await membersModel.fetchData({ data: { userId: user.userId } });
      if (membersData && membersData.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(membersData);
      }
      // deleted user table payload
      const detetedUserTablePayload = {
        userId: user.userId,
        reasonForDeletion: reasonForADelete,
        walletBalance: walletData.walletBalance,
        membershipId: membersData.oaadMemberId,
        emailAddress: user.userEmail,
        createdAt: new Date().toISOString().slice(0, 19).replace("T", " "),
        updatedAt: new Date().toISOString().slice(0, 19).replace("T", " "),
      }

      // insert into the deleted user table for reference
      const deletedUserModel = new UserDeletedAccountsModel();
      const deletedResponse = await deletedUserModel.insertData(detetedUserTablePayload);
      if (deletedResponse && deletedResponse.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(deletedResponse);
      }
      if (!deletedResponse) {
        return res.status(errors.SERVICE_UNAVAILABLE.code).json({
          status: false,
          message: "Failed inserting user deleted data to delete table",
          data: [],
        });
      }

      const userModel = new UsersModel();
      const userDataDelete = await userModel.deleteData(userDeletePayload);
      if (userDataDelete && userDataDelete.errorStatus === false) {
        return res.status(errors.NO_CONTENT.code).json(userDataDelete);
      }
      if (!userDataDelete) {
        return res.status(errors.VALIDATION_FAILED.code).json({
          status: false,
          message: "Account failed to delete",
          data: [],
        });
      }
      // send and email to the user
      // send email
      await AlertService.sendEmailAlert(
        "User Account Deleted",
        `We regret to inform you that your account with use has been deleted, contact us if there is a reason directly related to us that warrant this drastic action, we are ready to dialogue, see you again soon`,
        `${user.userEmail}`
      );


      return res.status(errors.SUCCESS.code).json({
        status: true,
        message: errors.SUCCESS.message,
        data: []
      });

    } catch (err) {
      Logger.error("Delete user account error:", err.message);
      return res.status(errors.INTERNAL_SERVER_ERROR.code).json({
        status: errors.INTERNAL_SERVER_ERROR.code,
        message: err.message,
        data: [],
      });
    }
  };

}

module.exports = new UserController();
