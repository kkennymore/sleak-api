/**
 * @fileoverview Defines routes for user authentication and management.
 * Applies role-based access control via middleware.
 */

const express = require('express');
const router = express.Router();
const { auth, systemMaintenance } = require('../src/middlewares');
const ExcosController = require('../src/controllers/ExcosController');
const CallController = require('../src/controllers/CallController');
const AdminController = require('../src/controllers/AdminController');
const PartnersController = require('../src/controllers/PartnersController');
const ForumController = require('../src/controllers/ForumController');
const UserController = require('../src/controllers/UserController');
const TransactionController = require('../src/controllers/TransactionController');
const MonitoringController = require('../src/controllers/MonitoringController');
const ProjectsController = require('../src/controllers/ProjectsController');

router.post('/admin/maintenance', auth(['admin','manager','editor','engineer']), AdminController.systemMaintenance);
router.post('/user/signin', UserController.login); // login
// Apply maintenance middleware globally to all /api routes
router.use(systemMaintenance);
/**
 * Auth routes
 */

// User routes
router.post('/user/signup',  UserController.register); // register user
router.post('/user/reset-password', UserController.resetPassword);
router.post('/user/change-password', UserController.changePassword);
router.post('/user/resend-otp', UserController.otpSender);
router.post('/user/activate',UserController.accountActivate);


router.post('/user/signout', auth(['user', 'admin', 'member','engineer']), UserController.logout);
router.post('/user/user-update', auth(['user', 'admin', 'member','engineer']), UserController.userUpdate);
router.post('/user/member-update', auth(['admin', 'member','engineer']), UserController.memberUpdate);
router.post('/user/update-data', auth(['user', 'admin', 'member','engineer']), UserController.updateData);
router.post('/user/profile', auth(['user', 'admin', 'member','engineer']), UserController.profile);
router.post('/user/delete-account', auth(['user', 'admin','member','engineer']), UserController.deleteAccount);
router.post('/user/transaction', auth(['user', 'admin','member','engineer']), TransactionController.createTransaction);


// 
router.post('/admin/get-deleted-accounts', auth(['admin','manager','editor','engineer']), AdminController.getDeletedAccounts);
router.post('/admin/admin-update', auth(['admin','manager','editor','engineer']), AdminController.adminUpdate);
router.post('/admin/update-user', auth(['admin','manager','editor','engineer']), AdminController.updateUser);
router.post('/admin/get-roles', auth(['admin','manager','editor','engineer']), AdminController.getAllRoles);
// partners endpoint
router.post('/admin/insert-partners', auth(['admin','manager','editor','engineer']), PartnersController.insertPartners);
router.post('/admin/fetch-partners', auth(['admin','manager','editor','engineer']), PartnersController.getPartners);
router.post('/admin/update-partners', auth(['admin','manager','editor','engineer']), PartnersController.updatePartners);
router.post('/admin/delete-partners', auth(['admin','engineer']), PartnersController.deletePartners);
// pojects endpoint
router.post('/admin/insert-projects', auth(['admin','manager','editor','engineer']), ProjectsController.insertProjects);
router.post('/admin/fetch-projects', auth(['admin','manager','editor','engineer']), ProjectsController.getProjects);
router.post('/admin/update-projects', auth(['admin','manager','editor','engineer']), ProjectsController.updateProjects);
router.post('/admin/delete-projects', auth(['admin','engineer']), ProjectsController.deleteProjects);
router.post('/admin/insert-project-images', auth(['admin','manager','editor','engineer']), ProjectsController.insertProjectsImages);
// forums endpoint
router.post('/forum/create', auth(['member','admin','manager','editor','engineer']), ForumController.createForums);
router.post('/forum/fetch', auth(['user','member','admin','manager','editor','engineer']), ForumController.getForums);
router.post('/forum/update', auth(['member','admin','manager','editor','engineer']), ForumController.updateForums);
router.post('/forum/delete', auth(['admin','manager','editor','engineer']), ForumController.deleteForums);


router.post('/admin/add', auth(['admin','engineer']), AdminController.insertData);
router.post('/admin/add-user', auth(['admin','engineer']), AdminController.deleteUser);
router.post('/admin/get-all-users', auth(['admin','engineer']), AdminController.getAllUsers);


// Call lifecycle routes
router.post("/call/start", auth(["user", "admin", "member"]), CallController.start);
router.post("/call/accept", auth(["user", "admin", "member"]), CallController.accept);
router.post("/call/reject", auth(["user", "admin", "member"]), CallController.reject);
router.post("/call/end", auth(["user", "admin", "member"]), CallController.end);

// Call feature toggles
router.post("/call/mute", auth(["user", "admin", "member"]), CallController.toggleMute);
router.post("/call/video", auth(["user", "admin", "member"]), CallController.toggleVideo);
router.post("/call/screen-share", auth(["user", "admin", "member"]), CallController.toggleScreenShare);
// calls
router.post("/call/record/start", auth(["user", "admin", "member"]), CallController.startRecording);
router.post("/call/record/stop", auth(["user", "admin", "member"]), CallController.stopRecording);
// Group call routes
router.post("/call/join", auth(["user", "admin", "member"]), CallController.joinCall);
router.post("/call/leave", auth(["user", "admin", "member"]), CallController.leaveCall);
// call invites
router.post("/call/accept-invite", auth(["user", "admin", "member"]), CallController.acceptInvite);
router.post("/call/reject-invite", auth(["user", "admin", "member"]), CallController.rejectInvite);
// call record
router.post('/:callId/recording/start', auth, CallController.startRecording);
router.post('/:callId/recording/stop', auth, CallController.stopRecording);

// Excos routes
router.get('/excos/members', ExcosController.getExcos);

/**
 * Monitoring & metrics
 */
router.get('/app/logs', auth(['admin','manager','editor','engineer']), MonitoringController.appLogs);
router.post('/app/delete-log-files',auth(['admin','manager','editor','engineer']), MonitoringController.deleteLogFile);
router.get('/app/metrics', MonitoringController.index.bind(MonitoringController));

/**
 * Binds the router to the application under the /api path.
 * @param {Express.Application} app - The Express application instance
 */
module.exports = app => {
  app.use('/api', router);
};
