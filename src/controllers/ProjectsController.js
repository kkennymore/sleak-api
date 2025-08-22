const { BaseController, Utils } = require("../../core");
const { OaadProjectsModel, OaadProjectImagesModel } = require("../models");
const path = require("path");
const Logger = require("./../../core/app/Logger");
const errors = require("../../config/errors/errors");
class ProjectsController extends BaseController {

getProjects = async (req, res) => {
  try {
    if (req.method !== "POST") {
      return res.status(errors.METHOD_NOT_ALLOWED.code).json({
        status: false,
        message: errors.METHOD_NOT_ALLOWED.message,
        data: [],
      });
    }

    const resp = await Utils.detectContentType(req);

    if (!req.user) {
      return res.status(errors.UNAUTHORIZED.code).json({
        status: false,
        message: errors.UNAUTHORIZED.message,
        data: [],
      });
    }

    const { projectId } = resp.body || {};
    const projectsModel = new OaadProjectsModel();

    const projectsFetch = await projectsModel.fetchData(
      projectId && { data: { projectId }, isAll: true } 
    );

    if (!projectsFetch || projectsFetch.errorStatus) {
      return res.status(errors.VALIDATION_FAILED.code).json({
        status: false,
        message: "No Partner Data",
        data: [],
      });
    }

    const projectsImageModel = new OaadProjectImagesModel();
    const projectImageData = await projectsImageModel.fetchData();

    // Fetch all projects and their images in parallel
    const projectData = [];
    const projeImage = [];
      projectsFetch.map(async (proj) => {
        proj.images = [];
        projectImageData.map((imgProj)=>{
            if(proj.projectId === imgProj.projectId){
                delete imgProj.projectId;
                projeImage.push(imgProj);
                proj.images = projeImage;
            } 
        });
        projectData.push(proj);
      })

    return res.status(errors.SUCCESS.code).json({
      status: true,
      message: errors.SUCCESS.message,
      data: projectData,
    });

  } catch (err) {
    Logger.error("Fetch Partners error:", err.message);
    return res.status(errors.INTERNAL_SERVER_ERROR.code).json({
      status: errors.INTERNAL_SERVER_ERROR.code,
      message: err.message,
      data: [],
    });
  }
};


    insertProjects = async (req, res) => {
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
            const projectsModel = new OaadProjectsModel();

            const insertDataPayload = [];
            for (const [tableKey, tableData] of Object.entries(resp.body)) {
                // Process file uploads dynamically
                const responseData = await Utils.saveUploadedFile(
                    tableData,
                    path.resolve('assets', "projectImages"),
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
            const projectInsert = await projectsModel.insertTransaction(insertDataPayload);

            if (projectInsert && projectInsert.errorStatus === false) {
                // delete the file
                await Utils.unlinkFile(insertDataPayload);
                // response
                return res.status(errors.NO_CONTENT.code).json(projectInsert);
            }

            return res.status(errors.SUCCESS.code).json({
                status: true,
                message: errors.SUCCESS.message,
                data: [],
            });

        } catch (err) {
            Logger.error("PRojects Insertions error:", err.message);
            return res.status(errors.INTERNAL_SERVER_ERROR.code).json({
                status: errors.INTERNAL_SERVER_ERROR.code,
                message: err.message,
                data: []
            });
        }
    };

    insertProjectsImages = async (req, res) => {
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
            const projectsImagesModel = new OaadProjectImagesModel();

            const insertDataPayload = [];
            for (const [tableKey, tableData] of Object.entries(resp.body)) {
                // Process file uploads dynamically
                const responseData = await Utils.saveUploadedFile(
                    tableData,
                    path.resolve('assets', "projectImages"),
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
            const projectImagesInsert = await projectsImagesModel.insertTransaction(insertDataPayload);

            if (projectImagesInsert && projectImagesInsert.errorStatus === false) {
                // delete the file
                await Utils.unlinkFile(insertDataPayload);
                // response
                return res.status(errors.NO_CONTENT.code).json(projectImagesInsert);
            }

            return res.status(errors.SUCCESS.code).json({
                status: true,
                message: errors.SUCCESS.message,
                data: [],
            });

        } catch (err) {
            Logger.error("PRojects Insertions error:", err.message);
            return res.status(errors.INTERNAL_SERVER_ERROR.code).json({
                status: errors.INTERNAL_SERVER_ERROR.code,
                message: err.message,
                data: []
            });
        }
    };

    updateProjects = async (req, res) => {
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

    deleteProjects = async (req, res) => {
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

            if (!partnerId) {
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

module.exports = new ProjectsController();