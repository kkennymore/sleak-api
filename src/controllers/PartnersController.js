const errors = require("../../config/errors/errors");
const Logger = require('./../../core/app/Logger');
const { BaseController, Utils } = require("../../core");
const { OaadPartnersModel } = require("../models");
const path = require('path');
const fs = require('fs');

const config = require("../../config/config");


class PartnersController extends BaseController {

    getPartners = async (req, res) => {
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
            const partnersModel = new OaadPartnersModel();
            const partnersFetch = await partnersModel.fetchData(partnerId && { data: { partnerId: partnerId }, isAll: true });
            if (partnersFetch && partnersFetch.errorStatus === false) {
                return res.status(errors.NO_CONTENT.code).json(partnersFetch);
            }
            if (!partnersFetch) {
                return res.status(errors.VALIDATION_FAILED.code).json({
                    status: false,
                    message: "No Partner Data",
                    data: [],
                });
            }

            return res.status(errors.SUCCESS.code).json({
                status: true,
                message: errors.SUCCESS.message,
                data: partnersFetch
            });

        } catch (err) {
            Logger.error("Fetch Partners error:", err.message);
            return res.status(errors.INTERNAL_SERVER_ERROR.code).json({
                status: errors.INTERNAL_SERVER_ERROR.code,
                message: err.message,
                data: [],
            });
        }
    }

    insertPartners = async (req, res) => {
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
            if (!user) {
                return res.status(errors.UNAUTHORIZED.code).json({
                    status: false,
                    message: errors.UNAUTHORIZED.message,
                    data: [],
                });
            }


            const partnersModel = new OaadPartnersModel();

            const insertDataPayload = [];
            for (const [tableKey, tableData] of Object.entries(resp.body)) {


                // Process file uploads dynamically
                const responseData = await Utils.saveUploadedFile(
                    tableData,
                    path.resolve('assets', tableKey),
                    ['image', 'video', 'audio', 'application']
                );

                responseData.createdAt = new Date().toISOString().slice(0, 19).replace("T", " ");
                responseData.updatedAt = new Date().toISOString().slice(0, 19).replace("T", " ");


                insertDataPayload.push({
                    table: tableKey,
                    data: responseData
                });
            }
            // insert data
            const partnersInsert = await partnersModel.insertTransaction(insertDataPayload);

            if (partnersInsert && partnersInsert.errorStatus === false) {
                // delete the file
                await Utils.unlinkFile(insertDataPayload);
                // response
                return res.status(errors.NO_CONTENT.code).json(partnersInsert);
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
                data: []
            });
        }
    };

    updatePartners = async (req, res) => {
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
                // Process file uploads dynamically
                const responseData = await Utils.saveUploadedFile(
                    tableData,
                    path.resolve('assets', tableKey),
                    ['image', 'video', 'audio', 'application']
                );
                responseData.updatedAt = new Date().toISOString().slice(0, 19).replace("T", " ");

                if (responseData.partnerId && responseData.partnerId !== null) {
                    let partnerId = responseData.partnerId;
                    delete responseData.partnerId;
                    const comData = {
                        table: tableKey,
                        data: responseData,
                        condition: "partnerId = ?",
                        params: [partnerId]
                    };
                    updateDataPayload.push(comData);
                }
            }

            const partnersModel = new OaadPartnersModel();
            const partnersUpdate = await partnersModel.updateTransaction(updateDataPayload);
            if (partnersUpdate && partnersUpdate.errorStatus === false) {
                await Utils.unlinkFile(updateDataPayload);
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

    deletePartners = async (req, res) => {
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
            
            if(!partnerId){
                return res.status(errors.MISSING_FIELDS.code).json({
                    status: false,
                    message: errors.MISSING_FIELDS.message,
                    data: [],
                });
            }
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

module.exports = new PartnersController();