const { BaseController, Utils } = require("./../../core");
const { UsersRoleModel, SystemMaintenanceModel, UsersModel, UserDeletedAccountsModel } = require("./../models");
const errors = require("../../config/errors/errors");
const config = require("../../config/config");
const Logger = require("./../../core/app/Logger");
const AlertService = require("../../core/services/AlertService");
const path = require('path');

class AdminController extends BaseController {


    async systemMaintenance(req, res) {
        try {
            if (req.method !== "POST") {
                return res.status(errors.METHOD_NOT_ALLOWED.code).json({
                    status: false,
                    message: errors.METHOD_NOT_ALLOWED.message,
                    data: [],
                });
            }

            const resp = await Utils.detectContentType(req);

            const user = req.user;
            // check if the user is set
            if (!user) {
                return res.status(errors.UNAUTHORIZED.code).json({
                    status: false,
                    message: errors.UNAUTHORIZED.message,
                    data: [],
                });
            }

            const { systemMaintenanceOn } = resp.body;

            // User metadata
            const maintenanceModel = new SystemMaintenanceModel();
            //   prepare the maintenance payload
            const maintenancePayload = {
                payload: { systemMaintenanceOn: systemMaintenanceOn },
                condition: "systemMaintenanceId = ?",
                params: [1]
            }
            //   update the data
            const roleData = await maintenanceModel.updateData(maintenancePayload);
            if (roleData && roleData.errorStatus === false) {
                return res.status(errors.NO_CONTENT.code).json(roleData);
            }

            if (!roleData) {
                return res.status(errors.NOT_MODIFIED.code).json({
                    status: false,
                    message: errors.NOT_MODIFIED.message,
                    data: []
                });
            }
            return res.status(errors.SUCCESS.code).json({
                status: true,
                message: errors.SUCCESS.message,
                data: []
            });

        } catch (err) {
            Logger.error("System maintenance error:", err.message);
            return res.status(errors.INTERNAL_SERVER_ERROR.code).json({
                status: errors.INTERNAL_SERVER_ERROR.code,
                message: err.message,
                data: [],
            });
        }
    }

    async insertData(req, res) {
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
            const userUUID = await Utils.genUuid();
            const userModel = new UsersModel();
            // generate a default password
            const defaultPassword = config.userDefaultPassword + await Utils.OTPGen();
            let hasData = false;
            for (const [tableKey, tableData] of Object.entries(contentTypeData.body)) {
                tableData.userId = userUUID;
                tableData.createdAt = new Date().toISOString().slice(0, 19).replace("T", " ");
                tableData.updatedAt = new Date().toISOString().slice(0, 19).replace("T", " ");
                // send email if the table is user
                if (tableKey.trim().toLowerCase() === "users" && tableData.userEmail) {

                    const userPayload = {
                        userEmail: tableData.userEmail,
                        username: tableData.username,
                        userPhone: tableData.userPhone
                    }
                    // get user from database
                    const selectData = await userModel.fetchData({ data: userPayload });
                    if (selectData && selectData.errorStatus === false) {
                        return res.status(errors.NO_CONTENT.code).json(selectData);
                    }
                    if (selectData && Object.keys(selectData).length > 0) {
                        hasData = true;
                    }
                    if (hasData === false) {
                        // add the password
                        tableData.userPassword = await Utils.hashPassword(defaultPassword);
                        // send email
                        await AlertService.sendEmailAlert(
                            `Account generated`,
                            `Account generated for you at ${config.appName} platform <br>
                    <strong>Username: ${tableData.userEmail}</strong>
                    <strong>Default Password: ${defaultPassword}</strong>`,
                            `${tableData.userEmail}`
                        );
                    }
                }
                updateDataPayload.push({
                    table: tableKey,
                    data: tableData
                });
            }
            // check if the user already exist
            if (hasData === true) {
                return res.status(errors.USER_ALREADY_EXISTS.code).json({
                    status: false,
                    message: errors.USER_ALREADY_EXISTS.message,
                    data: [],
                });
            }


            const userInsert = await userModel.insertTransaction(updateDataPayload);
            if (userInsert && userInsert.errorStatus === false) {
                return res.status(errors.NO_CONTENT.code).json(userInsert);
            }
            if (!userInsert) {
                return res.status(errors.VALIDATION_FAILED.code).json({
                    status: false,
                    message: "Insertion failed",
                    data: [],
                });
            }

            return res.status(errors.SUCCESS.code).json({
                status: true,
                message: errors.SUCCESS.message,
                data: [],
            });

        } catch (err) {
            Logger.error("Users Update error:", err.message);
            return res.status(errors.INTERNAL_SERVER_ERROR.code).json({
                status: errors.INTERNAL_SERVER_ERROR.code,
                message: err.message,
                data: [],
            });
        }
    }

    async deleteUser(req, res) {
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

            const { email, userId, username } = contentTypeData.body;

            const userModel = new UsersModel();

            const usersFetchData = [];

            const usersPayload = {
                userId: userId,
                userEmail: email,
                username: username
            }

            const userSet = email || userId || username && true;
            // fetch the data from table
            const usersData = await userModel.fetchData(userSet && { data: usersPayload, isAll: true });
            if (usersData && usersData.errorStatus === false) {
                return res.status(errors.NO_CONTENT.code).json(usersData);
            }
            if (usersData) {
                usersData.map((data) => {
                    delete data.userPassword;
                    usersFetchData.push(data);
                });
            }
            // return response to user
            return res.status(errors.SUCCESS.code).json({
                status: true,
                message: errors.SUCCESS.message,
                data: usersFetchData
            });

        } catch (err) {
            Logger.error("Profile error:", err.message);
            return res.status(errors.INTERNAL_SERVER_ERROR.code).json({
                status: errors.INTERNAL_SERVER_ERROR.code,
                message: err.message,
                data: [],
            });
        }
    }

    async getAllUsers(req, res) {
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

            const { email, userId, username } = contentTypeData.body;

            const userModel = new UsersModel();

            const usersFetchData = [];

            const usersPayload = {
                userId: userId,
                userEmail: email,
                username: username
            }

            const userSet = email || userId || username && true;
            // fetch the data from table
            const usersData = await userModel.fetchData(userSet && { data: usersPayload, isAll: true });
            if (usersData && usersData.errorStatus === false) {
                return res.status(errors.NO_CONTENT.code).json(usersData);
            }
            if (usersData) {
                usersData.map((data) => {
                    delete data.userPassword;
                    usersFetchData.push(data);
                });
            }
            // return response to user
            return res.status(errors.SUCCESS.code).json({
                status: true,
                message: errors.SUCCESS.message,
                data: usersFetchData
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

    async updateUser(req, res) {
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
                const userIdData = tableData.userId;
                tableData.userId && delete tableData.userId;
                tableData.username && delete tableData.username;
                tableData.userEmail && delete tableData.userEmail;
                tableData.userPassword && delete tableData.userPassword;
                delete tableData.userPhone && delete tableData.userPhone;

                const comData = {
                    table: tableKey,
                    data: tableData,
                    condition: "userId = ?",
                    params: [userIdData]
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
            Logger.error("Users Update error:", err.message);
            return res.status(errors.INTERNAL_SERVER_ERROR.code).json({
                status: errors.INTERNAL_SERVER_ERROR.code,
                message: err.message,
                data: [],
            });
        }
    }

    async getAllRoles(req, res) {
        try {
            if (req.method !== "POST") {
                return res.status(errors.METHOD_NOT_ALLOWED.code).json({
                    status: false,
                    message: errors.METHOD_NOT_ALLOWED.message,
                    data: [],
                });
            }

            const resp = await Utils.detectContentType(req);

            const user = req.user;

            // check if the user is set
            if (!user) {
                return res.status(errors.UNAUTHORIZED.code).json({
                    status: false,
                    message: errors.UNAUTHORIZED.message,
                    data: [],
                });
            }

            const { roleId, isUpdate, roleStatus } = resp.body;
            // User metadata
            const usersRoleModel = new UsersRoleModel();

            if (isUpdate && roleId) {
                const updatePayload = {
                    payload: { roleStatus: roleStatus },
                    condition: "roleId = ?",
                    params: [roleId]
                }

                const updatedData = await usersRoleModel.updateData(updatePayload);
                if (updatedData && updatedData.errorStatus === false) {
                    return res.status(errors.NO_CONTENT.code).json(updatedData);
                }
                if (!updatedData) {
                    return res.status(errors.NOT_MODIFIED.code).json({
                        status: false,
                        message: errors.NOT_MODIFIED.message,
                        data: role
                    });
                }
                return res.status(errors.SUCCESS.code).json({
                    status: true,
                    message: "Update successful",
                    data: []
                });
            }

            const roleData = await usersRoleModel.fetchData(roleId && { data: { roleId: roleId }, isAll: true });
            if (roleData && roleData.errorStatus === false) {
                return res.status(errors.NO_CONTENT.code).json(roleData);
            }
            if (roleData && Object.keys(roleData).length < 1) {
                // return response to user
                return res.status(errors.NO_CONTENT.code).json({
                    status: false,
                    message: errors.NO_CONTENT.message,
                    data: []
                });
            }
            const role = [];

            roleData.map((data) => {
                delete data.createdAt;
                delete data.updatedAt;
                role.push(data);
            });

            return res.status(errors.SUCCESS.code).json({
                status: true,
                message: errors.SUCCESS.message,
                data: role
            });

        } catch (err) {
            Logger.error("Admin Get All Roles error:", err.message);
            return res.status(errors.INTERNAL_SERVER_ERROR.code).json({
                status: errors.INTERNAL_SERVER_ERROR.code,
                message: err.message,
                data: [],
            });
        }
    }

    async adminUpdate(req, res) {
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
                const userIdData = tableData.userId;
                tableData.userId && delete tableData.userId;
                tableData.username && delete tableData.username;
                tableData.userEmail && delete tableData.userEmail;
                tableData.userPassword && delete tableData.userPassword;
                delete tableData.userPhone && delete tableData.userPhone;

                const fileUpdaterResp = await Utils.saveUploadedFile(
                    tableData,
                    path.resolve('assets', tableKey),
                    ['image', 'video', 'audio', 'application']
                );
                
                fileUpdaterResp.updatedAt = new Date().toISOString().slice(0, 19).replace("T", " ");
                const comData = {
                    table: tableKey,
                    data: fileUpdaterResp,
                    condition: "userId = ?",
                    params: [userIdData]
                };

                updateDataPayload.push(comData);
            }

            const userModel = new UsersModel();
            const userUpdate = await userModel.updateTransaction(updateDataPayload);
            if (userUpdate && userUpdate.errorStatus === false) {
                await Utils.unlinkFile(updateDataPayload);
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

    async getDeletedAccounts(req, res) {
        try {
            if (req.method !== "POST") {
                return res.status(errors.METHOD_NOT_ALLOWED.code).json({
                    status: false,
                    message: errors.METHOD_NOT_ALLOWED.message,
                    data: [],
                });
            }

            const resp = await Utils.detectContentType(req);

            const user = req.user;

            // check if the user is set
            if (!user) {
                return res.status(errors.UNAUTHORIZED.code).json({
                    status: false,
                    message: errors.UNAUTHORIZED.message,
                    data: [],
                });
            }

            const { email } = resp.body;
            // User deleted account 
            const deletedAccountModel = new UserDeletedAccountsModel();
            const roleData = await deletedAccountModel.fetchData(email && { data: { emailAddress: email }, isAll: true });
            if (roleData && roleData.errorStatus === false) {
                return res.status(errors.NO_CONTENT.code).json(roleData);
            }
            if (roleData && Object.keys(roleData).length < 1) {
                // return response to user
                return res.status(errors.NO_CONTENT.code).json({
                    status: false,
                    message: errors.NO_CONTENT.message,
                    data: []
                });
            }

            return res.status(errors.SUCCESS.code).json({
                status: true,
                message: errors.SUCCESS.message,
                data: roleData
            });

        } catch (err) {
            Logger.error("Admin Get All Roles error:", err.message);
            return res.status(errors.INTERNAL_SERVER_ERROR.code).json({
                status: errors.INTERNAL_SERVER_ERROR.code,
                message: err.message,
                data: [],
            });
        }
    }
}
module.exports = new AdminController();