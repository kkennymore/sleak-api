const errors = require("../../config/errors/errors");
const { BaseController } = require("../../core");
const { ForumModel, OaadPartnersModel } = require("../models");
const Logger = require('./../../core/app/Logger');

class ForumController extends BaseController {
    getForums = async (req, res) => {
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

            const { forumId, userId } = resp.body;

            const postData = forumId || userId;

            const forumPayload = {
                forumId: forumId,
                userId: userId
            }

            const forumModel = new ForumModel();
            const forumFetch = await forumModel.fetchData(postData && { data: forumPayload, isAll: true });
            if (forumFetch && forumFetch.errorStatus === false) {
                return res.status(errors.NO_CONTENT.code).json(forumFetch);
            }
            if (!forumFetch) {
                return res.status(errors.VALIDATION_FAILED.code).json({
                    status: false,
                    message: "No Forum Data",
                    data: [],
                });
            }

            return res.status(errors.SUCCESS.code).json({
                status: true,
                message: errors.SUCCESS.message,
                data: forumFetch
            });

        } catch (err) {
            Logger.error("Fetch Forum error:", err.message);
            return res.status(errors.INTERNAL_SERVER_ERROR.code).json({
                status: errors.INTERNAL_SERVER_ERROR.code,
                message: err.message,
                data: [],
            });
        }
    }

    createForums = async (req, res) => {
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

            const { forumId, userId } = resp.body;

            if (!forumId && !userId) {
                return res.status(errors.MISSING_FIELDS.code).json({
                    status: false,
                    message: errors.MISSING_FIELDS.message,
                    data: [],
                });
            }

            const forumsModel = new ForumModel();

            const insertDataPayload = [];
            for (const [tableKey, tableData] of Object.entries(resp.body)) {
                tableData.createdAt = new Date().toISOString().slice(0, 19).replace("T", " ");
                tableData.updatedAt = new Date().toISOString().slice(0, 19).replace("T", " ");
                insertDataPayload.push({
                    table: tableKey,
                    data: tableData
                });
            }
            const forumsInsert = await forumsModel.insertTransactionData(insertDataPayload);
            if (forumsInsert && forumsInsert.errorStatus === false) {
                return res.status(errors.NO_CONTENT.code).json(forumsInsert);
            }
            if (!forumsInsert) {
                return res.status(errors.VALIDATION_FAILED.code).json({
                    status: false,
                    message: "Forums Insertion failed",
                    data: [],
                });
            }

            return res.status(errors.SUCCESS.code).json({
                status: true,
                message: errors.SUCCESS.message,
                data: [],
            });

        } catch (err) {
            Logger.error("Partners Insertions error:", err.message);
            return res.status(errors.INTERNAL_SERVER_ERROR.code).json({
                status: errors.INTERNAL_SERVER_ERROR.code,
                message: err.message,
                data: [],
            });
        }
    }

    updateForums = async (req, res) => {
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

            const updateDataPayload = [];

            for (const [tableKey, tableData] of Object.entries(resp.body)) {
                tableData.updatedAt = new Date().toISOString().slice(0, 19).replace("T", " ");
                if (tableData.partnerId && tableData.partnerId !== null) {
                    let partnerId = tableData.partnerId;
                    delete tableData.partnerId;
                    const comData = {
                        table: tableKey,
                        data: tableData,
                        condition: "partnerId = ?",
                        params: [partnerId]
                    };
                    updateDataPayload.push(comData);
                }
            }

            const partnersModel = new OaadPartnersModel();
            const partnersUpdate = await partnersModel.updateTransactionData(updateDataPayload);
            if (partnersUpdate && partnersUpdate.errorStatus === false) {
                return res.status(errors.NO_CONTENT.code).json(partnersUpdate);
            }

            if (!partnersUpdate) {
                return res.status(errors.VALIDATION_FAILED.code).json({
                    status: false,
                    message: "Update failed",
                    data: [],
                });
            }

            return res.status(errors.SUCCESS.code).json(partnersUpdate);

        } catch (err) {
            Logger.error("Partners Update error:", err.message);
            return res.status(errors.INTERNAL_SERVER_ERROR.code).json({
                status: errors.INTERNAL_SERVER_ERROR.code,
                message: err.message,
                data: [],
            });
        }
    }

    deleteForums = async (req, res) => {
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

            const { partnerId } = resp.body;
            const deletePayload = {
                condition: "partnerId = ?",
                params: [partnerId]
            }
            const partnersModel = new OaadPartnersModel();
            const partnersDelete = await partnersModel.deleteData(deletePayload);
            if (partnersDelete && partnersDelete.errorStatus === false) {
                return res.status(errors.NO_CONTENT.code).json(partnersDelete);
            }
            if (!partnersDelete) {
                return res.status(errors.VALIDATION_FAILED.code).json({
                    status: false,
                    message: "Deletion failed",
                    data: [],
                });
            }

            return res.status(errors.SUCCESS.code).json({
                status: true,
                message: errors.SUCCESS.message,
                data: []
            });

        } catch (err) {
            Logger.error("Partners Deletion error:", err.message);
            return res.status(errors.INTERNAL_SERVER_ERROR.code).json({
                status: errors.INTERNAL_SERVER_ERROR.code,
                message: err.message,
                data: [],
            });
        }
    }
}

module.exports = new ForumController();