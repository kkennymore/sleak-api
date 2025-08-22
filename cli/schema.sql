CREATE TABLE users (
  userId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  username VARCHAR(254) NOT NULL UNIQUE,
  userEmail VARCHAR(255) NOT NULL UNIQUE,
  userPassword VARCHAR(255) NOT NULL,
  userPhone VARCHAR(255) NOT NULL UNIQUE,
  userCountry VARCHAR(100),
  userAddress VARCHAR(255),
  profileImage VARCHAR(255),
  coverImage VARCHAR(255),
  userAccountType VARCHAR(10),
  userStatus TINYINT(1) DEFAULT 0,
  mfaEnabled BOOLEAN DEFAULT FALSE,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE systemMaintenance(
  systemMaintenanceId INT(11) PRIMARY KEY AUTO_INCREMENT,
  systemMaintenanceOn TINYINT(1) NOT NULL DEFAULT 0
);

CREATE TABLE excos (
  excoId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  excoRank INT(11) DEFAULT NULL,
  excoName VARCHAR(255),
  excoImage VARCHAR(255),
  excoPosition VARCHAR(255),
  excoMajor VARCHAR(255),
  specialization VARCHAR(255),
  nationality VARCHAR(255),
  quote TEXT,
  tenure DATETIME DEFAULT CURRENT_TIMESTAMP,
  excoStatus TINYINT(1) DEFAULT 1,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE forum (
  forumId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  userId VARCHAR(100) NOT NULL,
  topic VARCHAR(255),
  bodyMessage TEXT,
  forumStatus TINYINT(1) DEFAULT 1,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_forum_user_user FOREIGN KEY (userId) REFERENCES users(userId) ON UPDATE CASCADE
);

CREATE TABLE forumAudios (
  messagesId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  forumId VARCHAR(100) NOT NULL,
  userId VARCHAR(100) NOT NULL,
  audioLink TEXT,
  isReviewed TINYINT(1) DEFAULT 1,
  forumAudioStatus TINYINT(1) DEFAULT 1,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_forumAudios_forum FOREIGN KEY (forumId)
    REFERENCES forum(forumId) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_forumAudios_user FOREIGN KEY (userId)
    REFERENCES users(userId) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE forumFiles (
  messagesId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  forumId VARCHAR(100) NOT NULL,
  userId VARCHAR(100) NOT NULL,
  fileLink TEXT,
  isReviewed TINYINT(1) DEFAULT 1,
  status TINYINT(1) DEFAULT 1,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_forumFiles_forum FOREIGN KEY (forumId)
    REFERENCES forum(forumId) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_forumFiles_user FOREIGN KEY (userId)
    REFERENCES users(userId) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE forumMessages (
  messagesId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  forumId VARCHAR(100) NOT NULL,
  userId VARCHAR(100) NOT NULL,
  messages TEXT,
  isReviewed TINYINT(1) DEFAULT 1,
  forumMessageStatus TINYINT(1) DEFAULT 1, -- fixed typo
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_forumMessages_forum FOREIGN KEY (forumId)
    REFERENCES forum(forumId) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_forumMessages_user FOREIGN KEY (userId)
    REFERENCES users(userId) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE forumVideos (
  messagesId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  forumId VARCHAR(100) NOT NULL,
  userId VARCHAR(100) NOT NULL,
  videoLink TEXT,
  isReviewed TINYINT(1) DEFAULT 1,
  forumVideoStatus TINYINT(1) DEFAULT 1,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_forumVideos_forum FOREIGN KEY (forumId)
    REFERENCES forum(forumId) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_forumVideos_user FOREIGN KEY (userId)
    REFERENCES users(userId) ON DELETE CASCADE ON UPDATE CASCADE
);


CREATE TABLE listOfSDGs (
  sdgId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  sdgName VARCHAR(100) NOT NULL,
  sdgStatus TINYINT(1) DEFAULT 0,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE memberAcademicAchievements (
  memAcaAcheiveId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  userId VARCHAR(100) NOT NULL UNIQUE,
  degreeObtained VARCHAR(255),
  institution VARCHAR(255),
  institutionCountry VARCHAR(255),
  archievementStatus TINYINT(1) DEFAULT 1,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_achievement_user FOREIGN KEY (userId) REFERENCES users(userId) ON DELETE CASCADE
);

CREATE TABLE memberEduLevelInfo (
  eduLevelId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  userId VARCHAR(100) NOT NULL UNIQUE,
  bscSchoolAttended VARCHAR(255),
  bscMajor VARCHAR(255),
  bscYearGraduated VARCHAR(50),
  mastersSchoolAttended VARCHAR(255),
  mastersMajor VARCHAR(255),
  mastersYearGraduated VARCHAR(50),
  phdSchoolAttended VARCHAR(255),
  phdMajor VARCHAR(255),
  phdYearGraduated VARCHAR(50),
  postDocSchoolAttended VARCHAR(255),
  postDocMajor VARCHAR(255),
  yearPostDocGraduated VARCHAR(50),
  educationLevelStatus TINYINT(1) DEFAULT 1,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_education_level_user FOREIGN KEY (userId) REFERENCES users(userId) ON DELETE CASCADE
);

CREATE TABLE memberPublications (
  memPubId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  userId VARCHAR(100) NOT NULL,
  journal VARCHAR(255),
  yearOfPublication DATETIME DEFAULT CURRENT_TIMESTAMP,
  abstract TEXT,
  title VARCHAR(255),
  authors VARCHAR(255),
  citationsCounts INT(11),
  publicationsStatus TINYINT(1) DEFAULT 1,
  linkToPublication VARCHAR(255),
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_publication_user FOREIGN KEY (userId) REFERENCES users(userId) ON DELETE CASCADE
);

CREATE TABLE members (
  memId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  userId VARCHAR(100) NOT NULL UNIQUE,
  oaadMemberId VARCHAR(255) NOT NULL UNIQUE,
  memberPosition VARCHAR(255),
  memberEducationLevel VARCHAR(255),
  yearJoined VARCHAR(20),
  memberStatus TINYINT(1) DEFAULT 1,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_members_user FOREIGN KEY (userId) REFERENCES users(userId) ON DELETE CASCADE
);

CREATE TABLE membersNewLetters (
  newsLettersEmailId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  email VARCHAR(255) NOT NULL,
  memberNewsStatus TINYINT(1) DEFAULT 1,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE oaadElection (
  electionId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  electionYear DATETIME DEFAULT current_timestamp(),
  electionPositions VARCHAR(100) NOT NULL,
  electionStatus TINYINT(1) DEFAULT 1,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE oaadElectionBoardInfo (
  electBoardInfoId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  electionYear DATETIME,
  electionInformation TEXT,
  boardStatus TINYINT(1) DEFAULT 1,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE oaadElectionContestants (
  contestantId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  userId VARCHAR(100) NOT NULL,
  positionContestingFor VARCHAR(255),
  electionYear DATETIME DEFAULT current_timestamp(),
  contestantImage INT(11),
  contestantBios TEXT,
  contestantCampaignWriteUp TEXT,
  approvalStage TINYINT(1) DEFAULT 0,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_contestant_user FOREIGN KEY (userId) REFERENCES users(userId) ON DELETE CASCADE
);

CREATE TABLE oaadElectionVoters (
  voterId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  userId VARCHAR(100) NOT NULL,
  contestantId VARCHAR(100),
  isValidVote TINYINT(1) DEFAULT 1,
  votedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_election_user FOREIGN KEY (userId) REFERENCES users(userId) ON DELETE CASCADE
);

CREATE TABLE oaadElectoralBoardMembers (
  electBoardId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  userId VARCHAR(100) NOT NULL,
  electionYear DATETIME DEFAULT current_timestamp(),
  electionStatus TINYINT(1) DEFAULT 1,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_electoral_user FOREIGN KEY (userId) REFERENCES users(userId) ON DELETE CASCADE
);

CREATE TABLE oaadPartners (
  partnerId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  partnerName VARCHAR(100) NOT NULL UNIQUE,
  partnerLogo VARCHAR(255),
  partnerWebsite VARCHAR(255),
  partnershipDetails TEXT,
  durationInMonths INT(11),
  partnerStatus TINYINT(1) DEFAULT 1,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE oaadPositions (
  positionId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  positionName VARCHAR(100),
  positionFunction TEXT,
  positionStatus TINYINT(1) DEFAULT 1,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE oaadProjects (
  projectId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  projectName VARCHAR(100) NOT NULL UNIQUE,
  projectNumber VARCHAR(100) NOT NULL UNIQUE,
  projectDesc TEXT,
  projectLocation VARCHAR(255),
  projectStartDate DATETIME DEFAULT current_timestamp(),
  projectEndDate DATETIME DEFAULT current_timestamp(),
  projectStatus TINYINT(1) DEFAULT 1,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE projectSponsors (
  sponsorsId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  projectId VARCHAR(100) NOT NULL,
  sponsorName VARCHAR(255),
  sponsorLogo VARCHAR(255),
  sponsorWebsite VARCHAR(255),
  projectSponsorStatus TINYINT(1) DEFAULT 1,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_project_sponsor_key FOREIGN KEY (projectId) REFERENCES oaadProjects(projectId)
);

CREATE TABLE oaadOtpRecord (
  otpRecordId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  userId VARCHAR(100) NOT NULL,
  otpRecordCode VARCHAR(10),
  otpRecordType VARCHAR(20),
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_otp_record_user FOREIGN KEY (userId) REFERENCES users(userId) ON DELETE CASCADE
);

CREATE TABLE oaadProjectImages (
  projectImagesId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  projectId VARCHAR(100) NOT NULL,
  projectImage VARCHAR(255),
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_project_sponsor FOREIGN KEY (projectId) REFERENCES oaadProjects(projectId) ON DELETE CASCADE
);

CREATE TABLE usersRole (
  roleId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  roleName VARCHAR(255),
  roleStatus TINYINT(1) DEFAULT 1,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE usersAddress (
  addressId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  userId VARCHAR(100) NOT NULL UNIQUE,
  address1 VARCHAR(255),
  address2 VARCHAR(255),
  userAddresStatus TINYINT(1) DEFAULT 1,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_address_user FOREIGN KEY (userId) REFERENCES users(userId) ON DELETE CASCADE
);

CREATE TABLE usersEmail (
  usersEmailId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  userId VARCHAR(100) NOT NULL UNIQUE,
  email1 VARCHAR(255),
  email2 VARCHAR(255),
  userEmailStatus TINYINT(1) DEFAULT 1,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_emails_user FOREIGN KEY (userId) REFERENCES users(userId) ON DELETE CASCADE
);

CREATE TABLE usersMoreDetails (
  usersMoreDetailsId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  userId VARCHAR(100) NOT NULL UNIQUE,
  countryOfResidence VARCHAR(255),
  cityOfResidence VARCHAR(255),
  villageRepresented VARCHAR(255),
  currentEducationLevel VARCHAR(255),
  usersMoreDetailsStatus TINYINT(1) DEFAULT 1,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_more_details_user FOREIGN KEY (userId) REFERENCES users(userId) ON DELETE CASCADE
);

CREATE TABLE usersMetadata (
  metaId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  userId VARCHAR(100) NOT NULL,
  ipAddress VARCHAR(45),
  deviceId VARCHAR(255) NOT NULL UNIQUE,
  isOnline TINYINT(1) DEFAULT 0,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_user_meta_data_user FOREIGN KEY (userId) REFERENCES users(userId) ON DELETE CASCADE
);


CREATE TABLE usersPersonalInfo (
  personalId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  userId VARCHAR(100) NOT NULL UNIQUE,
  fname VARCHAR(255),
  mname VARCHAR(255),
  lname VARCHAR(255),
  gender VARCHAR(100),
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_personal_info_user FOREIGN KEY (userId) REFERENCES users(userId) ON DELETE CASCADE
);

CREATE TABLE usersPhoneNumbers (
  usersPhoneId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  userId VARCHAR(100) NOT NULL UNIQUE,
  phoneNumber1 VARCHAR(255),
  phoneNumber2 VARCHAR(255),
  userPhoneStatus TINYINT(1) DEFAULT 1,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_phone_number_user FOREIGN KEY (userId) REFERENCES users(userId) ON DELETE CASCADE
);

CREATE TABLE userAccountSettings (
  settingsId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  userId VARCHAR(100) NOT NULL UNIQUE,
  lockWallet TINYINT(1) DEFAULT 0,
  muteNotification TINYINT(1) DEFAULT 0,
  mutePaymentAlert TINYINT(1) DEFAULT 0,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_user_account_settings_user FOREIGN KEY (userId) REFERENCES users(userId) ON DELETE CASCADE
);

CREATE TABLE virtualAccounts (
  virtualId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  userId VARCHAR(100) NOT NULL,
  bankName VARCHAR(100),
  accountNumber VARCHAR(100) UNIQUE,
  referenceNumber VARCHAR(100) UNIQUE,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt timestamp DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_VirtualWallet_user FOREIGN KEY (userId) REFERENCES users(userId) ON DELETE CASCADE
);

CREATE TABLE wallet (
  walletId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  userId VARCHAR(100) NOT NULL UNIQUE,
  ledgerBalance decimal(15,2) NOT NULL DEFAULT 0.00,
  walletBalance decimal(15,2) NOT NULL DEFAULT 0.00,
  walletStatus TINYINT(1) DEFAULT 1,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_wallet_user FOREIGN KEY (userId) REFERENCES users(userId) ON DELETE CASCADE
);

CREATE TABLE usersResearchInfo (
  usersResearchId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  userId VARCHAR(100) NOT NULL UNIQUE,
  numberOfyearsInResearch VARCHAR(20),
  researchArea VARCHAR(255),
  researchInterest VARCHAR(255),
  dataCollectionMethods VARCHAR(255),
  problemsSolved VARCHAR(255),
  physicalAndSocialFactor VARCHAR(255),
  toolsUsed VARCHAR(255),
  isLabBased TINYINT(1) DEFAULT 0,
  listJournals VARCHAR(255),
  listCompanies VARCHAR(255),
  limitations VARCHAR(255),
  whichToCollaborate TINYINT(1) DEFAULT 0,
  haveConsultancyExperience TINYINT(1) DEFAULT 0,
  whatServiceDoYouProvide VARCHAR(255),
  yourSDG VARCHAR(255),
  haveWorkExperienceInResearch TINYINT(1) DEFAULT 0,
  yearsOfWorkExperience VARCHAR(20),
  takeLeadershipPosition TINYINT(1) DEFAULT 0,
  whichPosition VARCHAR(255),
  userResearchStatus TINYINT(1) DEFAULT 1,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_research_information_user FOREIGN KEY (userId) REFERENCES users(userId) ON DELETE CASCADE
);

CREATE TABLE userDeletedAccounts (
  deleteId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  userId VARCHAR(100) NOT NULL,
  reasonForDeletion VARCHAR(255),
  walletBalance decimal(15,2) DEFAULT 0.00,
  membershipId VARCHAR(100),
  emailAddress VARCHAR(100) NOT NULL,
  policyAgreement TINYINT(1) DEFAULT 1,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);
-- calls
CREATE TABLE calls (
  callId VARCHAR(100) PRIMARY KEY DEFAULT UUID(),
  callerId VARCHAR(100) NOT NULL,
  calleeId VARCHAR(100) DEFAULT NULL,
  type ENUM('audio', 'video') DEFAULT 'audio',
  isGroupCall TINYINT(1) DEFAULT 0,
  status ENUM('ringing', 'active', 'rejected', 'missed', 'ended') DEFAULT 'ringing',
  startedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  acceptedAt DATETIME DEFAULT NULL,
  endedAt DATETIME DEFAULT NULL,
  duration INT DEFAULT 0,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (callerId) REFERENCES users(userId) ON DELETE CASCADE
);

CREATE TABLE callParticipants (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  callId VARCHAR(100) NOT NULL,
  userId VARCHAR(100) NOT NULL,
  role ENUM('host', 'participant') DEFAULT 'participant',
  joinTime DATETIME DEFAULT CURRENT_TIMESTAMP,
  leaveTime DATETIME DEFAULT NULL,
  status ENUM('joined', 'left') DEFAULT 'joined',
  FOREIGN KEY (callId) REFERENCES calls(callId) ON DELETE CASCADE,
  FOREIGN KEY (userId) REFERENCES users(userId) ON DELETE CASCADE
);

CREATE TABLE callEvents (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  callId VARCHAR(100) NOT NULL,
  userId VARCHAR(100) NOT NULL,
  eventType ENUM('mute', 'unmute', 'video_on', 'video_off', 'screen_share_start', 'screen_share_stop') NOT NULL,
  eventData JSON DEFAULT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (callId) REFERENCES calls(callId) ON DELETE CASCADE,
  FOREIGN KEY (userId) REFERENCES users(userId) ON DELETE CASCADE
);

CREATE TABLE callNotifications (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  callId VARCHAR(100) NOT NULL,
  senderId VARCHAR(100) NOT NULL,
  receiverId VARCHAR(100) NOT NULL,
  action ENUM('incoming', 'accepted', 'rejected', 'missed', 'ended') NOT NULL,
  sentAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (callId) REFERENCES calls(callId) ON DELETE CASCADE,
  FOREIGN KEY (senderId) REFERENCES users(userId),
  FOREIGN KEY (receiverId) REFERENCES users(userId)
);

CREATE TABLE callRecordings (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  callId VARCHAR(100) NOT NULL,
  filePath VARCHAR(500) NOT NULL,
  fileType ENUM('audio', 'video') DEFAULT 'video',
  fileSize BIGINT DEFAULT 0,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (callId) REFERENCES calls(callId) ON DELETE CASCADE
);

CREATE TABLE groupMembers (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  groupId BIGINT UNSIGNED NOT NULL UNIQUE,
  userId BIGINT UNSIGNED NOT NULL UNIQUE,
  role ENUM('member','admin','owner') DEFAULT 'member',
  joinedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_groupId (groupId)
);

CREATE TABLE callGroupInvites (
  id BIGINT(11) PRIMARY KEY AUTO_INCREMENT,
  callId VARCHAR(64) NOT NULL UNIQUE,
  groupId BIGINT UNSIGNED NOT NULL,
  userId VARCHAR(100) NOT NULL UNIQUE,
  invitedBy VARCHAR(100) NOT NULL,
  autoRejected BIGINT UNSIGNED,
  inviteStatus ENUM('pending','accepted','rejected') DEFAULT 'pending',
  createdAt VARCHAR(100) NOT NULL,
  updatedAt VARCHAR(100) NOT NULL,
  INDEX idx_callId (callId),
  INDEX idx_groupId (groupId),
  INDEX idx_status (inviteStatus),
  CONSTRAINT fk_invite_call FOREIGN KEY (callId) REFERENCES calls (callId) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_invite_group FOREIGN KEY (groupId) REFERENCES groupMembers(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_invite_user FOREIGN KEY (userId) REFERENCES users (userId) ON DELETE CASCADE ON UPDATE CASCADE
);

-- forms creation
CREATE TABLE forms (
  formId VARCHAR(64) PRIMARY KEY,
  ownerId VARCHAR(64) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  settings JSON, -- public/private, maxResponses, expiry, enableXLSX, captcha
  slug VARCHAR(128) UNIQUE,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  isDeleted BOOLEAN DEFAULT FALSE
);

CREATE TABLE form_questions (
  questionId VARCHAR(64) PRIMARY KEY,
  formId VARCHAR(64) NOT NULL,
  position INT NOT NULL,
  type VARCHAR(32) NOT NULL, -- text, paragraph, mcq, checkbox, dropdown, date, time, file
  title VARCHAR(512),
  description TEXT,
  required BOOLEAN DEFAULT FALSE,
  meta JSON, -- options, validations, regex, maxLength etc.
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE form_responses (
  responseId VARCHAR(64) PRIMARY KEY,
  formId VARCHAR(64) NOT NULL,
  submittedBy VARCHAR(64) NULL,
  ipAddress VARCHAR(45),
  userAgent TEXT,
  raw JSON, -- entire payload for audit
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE form_response_answers (
  answerId VARCHAR(64) PRIMARY KEY,
  responseId VARCHAR(64) NOT NULL,
  questionId VARCHAR(64) NOT NULL,
  value TEXT,
  meta JSON,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE form_audit_logs (
  logId VARCHAR(64) PRIMARY KEY,
  formId VARCHAR(64),
  actorId VARCHAR(64),
  action VARCHAR(64), -- create/update/delete/submit
  payload JSON,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- Search calls by status and start time (e.g., active calls in last hour)
CREATE INDEX idx_calls_status_startedAt ON calls(status, startedAt);

-- Search calls by callerId with recent ordering
CREATE INDEX idx_calls_callerId_startedAt ON calls(callerId, startedAt);

-- Search calls by calleeId with recent ordering
CREATE INDEX idx_calls_calleeId_startedAt ON calls(calleeId, startedAt);

-- Search group calls quickly
CREATE INDEX idx_calls_isGroupCall_startedAt ON calls(isGroupCall, startedAt);

-- Search by type (audio/video) and created date for analytics
CREATE INDEX idx_calls_type_createdAt ON calls(type, createdAt);

-- Get all participants for a specific call
CREATE INDEX idx_call_participants_callId_userId ON callParticipants(callId, userId);

-- Search participant join/leave status
CREATE INDEX idx_call_participants_status_joinTime ON callParticipants(status, joinTime);

-- Search all calls a user participated in (recent first)
CREATE INDEX idx_call_participants_userId_joinTime ON callParticipants(userId, joinTime);

-- Get all events for a specific call (ordered by creation)
CREATE INDEX idx_call_events_callId_createdAt ON callEvents(callId, createdAt);

-- Filter events by user within a call
CREATE INDEX idx_call_events_callId_userId ON callEvents(callId, userId);

-- Filter by event type for analytics (e.g., mute/unmute counts)
CREATE INDEX idx_call_events_eventType_createdAt ON callEvents(eventType, createdAt);

-- Get notifications for a call
CREATE INDEX idx_call_notifications_callId_action ON callNotifications(callId, action);

-- Search notifications sent to a user (recent first)
CREATE INDEX idx_call_notifications_receiverId_sentAt ON callNotifications(receiverId, sentAt);

-- Search notifications from a user (recent first)
CREATE INDEX idx_call_notifications_senderId_sentAt ON callNotifications(senderId, sentAt);

-- Get recordings for a specific call
CREATE INDEX idx_call_recordings_callId_createdAt ON callRecordings(callId, createdAt);

-- Search by file type (audio/video)
CREATE INDEX idx_call_recordings_fileType_createdAt ON callRecordings(fileType, createdAt);

-- users: optimize login, filters, and reporting
CREATE INDEX idx_users_status_createdAt ON users(userStatus, createdAt);
-- userId is already PK; username, email, and phone are already UNIQUE

-- forum: fast filtering and sorting by user and date
CREATE INDEX idx_forum_user_status ON forum(userId, forumStatus);
CREATE INDEX idx_forum_createdAt ON forum(createdAt);

-- forumMessages: speed up forum discussion retrieval
CREATE INDEX idx_forumMessages_forum_user ON forumMessages(forumId, userId);
CREATE INDEX idx_forumMessages_status ON forumMessages(forumMessageStatus, createdAt);

-- forumAudios
CREATE INDEX idx_forumAudios_forum_user ON forumAudios(forumId, userId);
CREATE INDEX idx_forumAudios_status ON forumAudios(forumAudioStatus, createdAt);

-- forumVideos
CREATE INDEX idx_forumVideos_forum_user ON forumVideos(forumId, userId);
CREATE INDEX idx_forumVideos_status ON forumVideos(forumVideoStatus, createdAt);

-- forumFiles
CREATE INDEX idx_forumFiles_forum_user ON forumFiles(forumId, userId);
CREATE INDEX idx_forumFiles_status ON forumFiles(status, createdAt);

-- memberPublications
CREATE INDEX idx_publications_user_year ON memberPublications(userId, yearOfPublication);
CREATE INDEX idx_publications_status ON memberPublications(publicationsStatus);

-- members
-- userId and oaadMemberId are UNIQUE, no extra index needed
CREATE INDEX idx_members_status ON members(memberStatus);

-- membersNewLetters
CREATE INDEX idx_newsletter_status ON membersNewLetters(memberNewsStatus);

-- oaadElection
CREATE INDEX idx_oaadElection_status ON oaadElection(electionStatus);

-- oaadElectionContestants
CREATE INDEX idx_contestants_user ON oaadElectionContestants(userId, approvalStage);
CREATE INDEX idx_contestants_year ON oaadElectionContestants(electionYear);

-- oaadElectionVoters
CREATE INDEX idx_voters_user ON oaadElectionVoters(userId);
CREATE INDEX idx_voters_contestant ON oaadElectionVoters(contestantId);
CREATE INDEX idx_voters_validVote ON oaadElectionVoters(isValidVote);

-- oaadElectoralBoardMembers
CREATE INDEX idx_boardMembers_user_year ON oaadElectoralBoardMembers(userId, electionYear);
CREATE INDEX idx_boardMembers_status ON oaadElectoralBoardMembers(electionStatus);

-- oaadOtpRecord
CREATE INDEX idx_otp_user_type ON oaadOtpRecord(userId, otpRecordType);

-- oaadProjects
CREATE INDEX idx_projects_status ON oaadProjects(projectStatus);
CREATE INDEX idx_projects_start_end ON oaadProjects(projectStartDate, projectEndDate);

-- oaadProjectImages
CREATE INDEX idx_project_images_project ON oaadProjectImages(projectId);

-- projectSponsors
CREATE INDEX idx_project_sponsors_project ON projectSponsors(projectId);
CREATE INDEX idx_project_sponsors_status ON projectSponsors(projectSponsorStatus);
-- usersResearchInfo
-- userId is UNIQUE
CREATE INDEX idx_research_user_status ON usersResearchInfo(userResearchStatus);

-- userDeletedAccounts
CREATE INDEX idx_deleted_user ON userDeletedAccounts(userId);

-- listOfSDGs
CREATE INDEX idx_sdgs_status ON listOfSDGs(sdgStatus);
-- VIRTUAL ACCOUNTS
CREATE UNIQUE INDEX idx_virtual_reference ON virtualAccounts(referenceNumber);
CREATE INDEX idx_virtual_user ON virtualAccounts(userId);

-- WALLET
CREATE INDEX idx_wallet_user ON wallet(userId);


INSERT INTO systemMaintenance(systemMaintenanceOn) VALUES(0);

INSERT INTO usersRole (roleId, roleName, roleStatus) VALUES 
(UUID(), 'admin', 1), 
(UUID(), 'user', 1), 
(UUID(), 'manager', 1),
(UUID(), 'editor', 1),
(UUID(), 'engineer', 1),
(UUID(), 'member', 1);


INSERT INTO excos(excoId, excoRank, excoName, excoImage, excoPosition, excoMajor, specialization, nationality, quote, tenure, excoStatus) VALUES
('1806ba55-6544-11ef-a0b4-fe9e718f3675', 14, 'Mansuur Husein', 'assets/images/excos/3.webp', 'Assistant Director of Research', 'PhD candidate in Environmental Science and Engineering', 'Lecturer-Tamale Technical University-Ghana', 'Ghanaian', 'Building a self sufficient Africa calls for hard-work & commitment of many competent people; OAAD being a top recognized entity provides an effective point of connection and I don’t take for granted that I’m here contributing my energies in OAAD.', NULL, 1),
('1806c35d-6544-11ef-a0b4-fe9e718f3675', 9, 'Dr. Tabitha Namulinda', 'assets/images/excos/14.webp', 'Assistant General Secretary', 'PhD in Chemistry', 'PhD in Chemistry', 'Ugandan', 'Africa has a long history yet so little to show for it. It’s about time to contribute to under-guarding her heritage through OAAD continental values so our generation can have a message for our children. Volunteering at OAAD is such a privilege and I give my all with no hesitations!', NULL, 1),
('aafc2390-6544-11ef-a0b4-fe9e718f3675', 6, 'Joseph Sakah Kaunda', 'assets/images/excos/10.webp', 'VP Eastern Africa', NULL, NULL, 'Kenyan', 'Being in OAAD has demonstrated to me that when/where there is unity & persistent concerted effort to teamwork, tremendous milestones can be achieved. I’m happy that my roles in OAAD are not things beyond my abilities; I go the extra mile and it is not because I have nothing else to do!', '2024-08-28 09:51:47', 1),
('aafc2a7c-6544-11ef-a0b4-fe9e718f3675', 5, 'Nthabeleng Moshoeshoe', 'assets/images/excos/4.webp', 'VP Southern Africa', 'PhD in Human Resource Management', 'Human Resource Manager - The Ministry of Health, Lesotho', 'Lesotho', 'If given a chance to work hard in unity at a work worth doing, people get emotionally invested; this is my lived experience in OAAD and I congratulate everyone involved in the transformation we are witnessing! As for me, I’m determined to use my tangible and intangible assets everyday to encourage Africans to work together for a common goal of developing the continent!', '2024-08-28 09:51:47', 1),
('2405c18b-6545-11ef-a0b4-fe9e718f3675', 7, 'Dr. Temitope Emmanuel Komolafe', 'assets/images/excos/7.webp', 'Director of Research', 'PhD in Biomedical Engineering', 'Assistant Professor, Shanghai University of Medicine & Health Sciences, Shanghai, China.', 'Nigerian', 'I am passionate about contributing to Africa''s development, and I believe OAAD offers the ideal platform to realize this vision. Achieving this goal requires dedication and enthusiasm, qualities I am committed to bringing.', '2024-08-28 09:55:10', 1),
('2405cb7f-6545-11ef-a0b4-fe9e718f3675', 12, 'Dr. Cynthia Atamba', 'assets/images/excos/13.webp', 'Assistant Director of Public Relations', 'PhD in Business Administration', 'Customer Service Manager at Meltonia Enterprises Pty', 'Kenyan', 'I am committed to raising awareness and building strong partnerships to drive OAAD''s goals. Join us on this amazing journey, making impact and seeing it can be so rewarding! Leveraging everything at our disposal is the deal and together, we are making a difference!', '2024-08-28 09:55:10', 1),
('8a4ad46e-6545-11ef-a0b4-fe9e718f3675', 4, 'Dr. Arnold Landjobo Pagou', 'assets/images/excos/1.webp', 'Vice-President Central Africa', 'PhD in Petroleum Engineering', 'Postdoctoral Experience: Petroleum Engineering', 'Cameroonian', 'In a continent rich with potential, it is our duty as African scholars to channel our knowledge and expertise towards transformative solutions. Through collaborative research and innovative thinking, we are shaping the future of Africa, one discovery at a time. Together, we are the architects of a prosperous tomorrow and it is my privilege to be working hard on solid targets alongside other colleagues in OAAD Global!', '2024-08-28 09:58:01', 1),
('8a4ae276-6545-11ef-a0b4-fe9e718f3675', 11, 'Dr Gohi Lou Gore Clotilde Stephanie', 'assets/images/excos/8.webp', 'General Secretary', 'PhD in Public Economics and management', 'PhD in Public Economics and management', 'Ivorian', 'OAAD is to me the place to work for the materialization of the Africa I always wanted to see; a powerful, competitive continent improving the lives of its children.', '2024-08-28 09:58:01', 1),
('f1f6d086-6545-11ef-a0b4-fe9e718f3675', 2, 'SOLRE, Gideon F. B.', 'assets/images/excos/6.webp', 'VP Western Africa', 'PhD, Applied Chemistry', 'PhD, Applied Chemistry', 'Liberian', 'Even when I’m in a position where no one will ever find out how I’m delivering my duties in OAAD, I stay professional because my actions have consequences. I’m fully resolved to continue leveraging the robust systems available in OAAD for African high-end talents who want to contribute to Africa''s future. In Union, Strong Success is Sure.', '2024-08-28 10:00:55', 1),
('f1f6d766-6545-11ef-a0b4-fe9e718f3675', 13, 'Raymond Eyo Eyo', 'assets/images/excos/9.webp', 'Director of Public Relations', 'Ph.D. in International Trade', 'Ph.D. in International Trade', 'Nigerian', 'OAAD is one of the major stakeholders that will make the Africa of our dreams a reality, so we have to give it our all, and I''m committed to contributing my part to that effort.', '2024-08-28 10:00:55', 1),
('679c7dbd-6546-11ef-a0b4-fe9e718f3675', 3, 'HEBA ABDALLA', 'assets/images/excos/5.webp', 'VP of Northern Africa', 'PhD in Botany', 'Researcher at National Research Centre.', 'Egyptian', 'Whether in the jungle or in the city, the way to power is productivity. OAAD, as a leading organization, is playing a crucial role in the effort of advancing productivity amongst African professionals and I am glad making time to volunteer in service of our continent through the OAAD platform.', '2024-08-28 10:04:13', 1),
('679c856e-6546-11ef-a0b4-fe9e718f3675', 8, 'MGBECHIDINMA Chiamaka Linda', 'assets/images/excos/2.webp', 'Financial Secretary & OMG General Coordinator', 'PhD in Cell and Molecular Biology', 'Health and Environment (Researcher and Diplomatic Analyst)', 'Nigerian', 'My service in OAAD has instilled in me an unshakable confidence in Africa''s potential for greatness. Driven by our shared vision, OAAD holds the key to engineering the realization of an Africa where quality education, sustainable basic infrastructure, and youth empowerment are unwavering priorities. It takes me and you to build Africa as a continent of boundless potential and shared prosperity for all.', '2024-08-28 10:04:13', 1),
('8cd6f1a1-6546-11ef-a0b4-fe9e718f3675', 10, 'Elisha Ochieng', 'assets/images/excos/11.webp', 'Treasurer', 'PhD in Social and Ecological Sustainability of Water', 'Water, Energy, and Environmental Science', 'Kenyan', 'The vision for Africa includes individuals who are skilled, financially literate, economically empowered, morally sound, healthy, and socially and environmentally conscious. Collective action and coordinated efforts are essential for achieving this dream. My commitment is fostering trust, communication, and cooperation to achieve a prosperous and sustainable future for Africa!', '2024-08-28 10:05:15', 1),
('f815c570-6546-11ef-a0b4-fe9e718f3675', 1, 'Dr. Elijah Odii', 'assets/images/excos/12.webp', 'President OAAD', 'Environmental Management', NULL, 'Nigerian', 'My neighbor, just showing up, linking up, building trust and generating mutual benefits through real life projects involving thousands of high end talents of African descent spread across 54 African countries, Asia, Australia, Europe and North America; that’s how we are co-creating bargaining power. Across Africa, we are popularizing large scale agricultural mechanization in line with each country’s competitive advantages and in few years, we are delivering innovative goods and services to global markets while raising in-house billionaires. Many colleagues know the heavy sacrifices we have made but the brighter days we see on the horizon keep us going and I can’t thank you enough for doing your part!', '2024-08-28 10:08:15', 1);


INSERT INTO membersNewLetters (newsLettersEmailId, email, memberNewsStatus) VALUES
('00360635-852c-4980-87ce-b2c84ffa1c0a', 'niynar57@gmail.com', 1),
('005546f4-8a7b-482f-b813-9af57720407f', 'ngokagonwenu@gmail.com', 1),
('00b5044f-1d7e-4e21-bc1d-a12f796c0a55', 'dobemah@hotmail.com', 1),
('017bf8fe-6d72-47e0-b0e8-57fd67ab393b', 'anbello156@gmail.com', 1),
('01861579-dd80-4094-9bee-c86c94a5c8a2', 'ternengesfavour@gmail.com', 1),
('01ee8bbd-9a94-4e9a-bdc8-cbd3c3e457aa', 'shadlimo7@gmail.com', 1),
('0203d82a-6a19-485e-a97c-7203c935479f', 'binmukhtar22@gmail.com', 1),
('0274514c-074c-48c9-888e-66de64879327', 'mekoya1984@gmail.com', 1),
('031d1309-ab66-4387-87c7-fd14acba3ea5', 'dcatalyst1991@gmail.com', 1),
('037a4874-ae5f-42ed-9e4a-be66e57d5e02', 'dorcthegu@gmail.com', 1),
('0429f603-a61d-414f-be20-5c48b68d551a', 'mukhtarlawan@yahoo.com', 1),
('04700e78-ad4b-4543-b1be-1146e4640ace', 'memorepalay24@gmail.com', 1),
('04b7d19a-f5c9-4035-8609-0de49e0bf22d', 'tinubusamuelakinloye12000@gmail.com', 1),
('04c5b033-f8db-45d6-bba0-d885cbcc19c2', 'charleskarimkoroma@gmail.com', 1),
('04c66ea8-1054-4d14-a3b9-6bb26dd0aa94', 'mimazare14@gmail.com', 1),
('04fedd0b-ca10-4e88-aac3-b700189f4511', 'spyglass21@gmail.com', 1),
('0541d87b-1178-4f47-a7ec-7207c297839f', 'sxnZQ9xVhmaMNl+mKhP0An9FtaCwru0BobqzRgJdyCs=', 1),
('0544e3dd-f7bb-43e7-a937-63633a37c618', 'hagansibiri@outlook.com', 1),
('05706cae-d571-4141-8bbc-fe959203afca', 'orhesheywal@yahoo.com', 1),
('057a5354-b8bd-47fe-819a-d1f0d57dbcaf', 'akeemelabor@gmail.com', 1),
('058f42e6-0efe-4c37-a3bf-d8c2b127a05c', 'mustafa@seu.cn', 1),
('05ec03e5-a8eb-4d51-8c13-e54484853134', 'offonde0909@gmail.com', 1),
('06148477-8c77-4d76-8204-5c0774a730ee', 'sam_ukpong@yahoo.co.uk', 1),
('0617f64b-674f-41cb-830e-21971593803d', 'godprovide@hotmail.com', 1),
('06e9ee5d-8580-4e95-850c-da0a7358350d', 'Otobongakan@aksu.edu.ng', 1),
('070140ea-802c-4945-8826-7dfc5ce5ee13', 'MuktarMohammad01@gmail.com', 1),
('07458a0e-ae52-4a68-8a8a-4d27cb5923d1', 'K+H6rrUxLgt9xQWKoH8sE4ivtnmN6b6wPZBAmeTr0qA=', 1),
('074891f9-8640-44ae-bea2-1a432e9d4cd6', 'ikemeesther108@gmail.com', 1),
('07ba0418-cd05-4402-9b3c-2b337d9a37b7', 'kenneth@bcods.com', 1),
('07bcd0f3-7909-42cb-8e99-209d3b693eeb', 'zakariumar510@gmail.com', 1),
('07ca4ede-49d6-405c-97ab-dcfd3eb00ade', 'musaunekwuojoemmanuel@gmail.com', 1),
('07d5238a-70e9-4d85-a74d-3f6d0c4d4296', 'abrahamojames20@gmail.com', 1),
('080923d4-c705-4761-bb69-e7d1c68443a0', 'Ogbukevinardc@gmail.com', 1),
('08acaec2-a588-4b64-b656-68128b59ab6d', 'victoriauyanga21@Yahoo.com', 1),
('08b41711-3c92-432d-8c26-7073453c077a', 'benjaminmanirakiza500@gmail.com', 1),
('090ddd7d-43ab-440b-ad0e-5e26424e4f8a', 'john4dday@gmail.com', 1),
('094a189b-a348-40a5-ac20-c0404af5e044', 'adafeliciajanefrances@gmail.com', 1),
('0965e766-10c0-45a6-a523-551e2be7cc88', 'abdullahitilde@gmail.com', 1),
('0989ec23-10ce-4777-a6ee-9dcef34d6e62', 'Jamesabraham94.ja@gmail.com', 1),
('09f00ec1-9274-4335-ac11-d2aab741350b', 'abduljiks143@gmail.com', 1),
('0a203196-c61f-4253-a561-6aef26200e66', 'muhammadabkr55@gmail.com', 1),
('0afd48a3-25b3-4cea-86ab-366f33ccd3c1', 'ochemejohn1211@gmail.com', 1),
('0bbdeeab-14b2-4748-8c0f-59fd5842ab43', 'aibrahimgana@gmail.com', 1),
('0be84aca-dd14-4618-a1dc-82b6cca31b42', 'Kaisamjp@yahoo.com', 1),
('0c262d0c-28fa-4298-adce-9566b1228753', 'umarsanitsoho168@gmail.com', 1),
('0d3ff921-4f66-41df-95b4-86cadb65d4bd', 'iriah.victor6@gmail.com', 1),
('0d7bc186-6893-45a2-8411-6b69021b7fe2', 'alexdesoejr@gmail.com', 1),
('0de8cee1-6bb9-4051-b540-722b9b87c9da', 'Abdulfagge84@gmail.com', 1),
('0df25bea-3bd9-4ca4-b50d-bb042d3642d6', 'kgbusari2000@yahoo.com', 1),
('0e19d6bf-5113-4af1-ba28-570723a60a68', 'Hamzamujittapha2@gmail.com', 1),
('0e3c92a9-b3ef-42a0-bd97-0052b16d71d9', 'etope61@yahoo.com', 1),
('0e6bd154-a824-444e-ab19-6b696c74a2ab', 'micayoconsult63@gmail.com', 1),
('0eae58e4-a5c1-4639-ae96-bf2e623819bb', 'atimniraye2013@gmail.com', 1),
('108d5bff-3144-4df7-9b80-5793c558237e', 'yuHPHrNFeZpXlTBvC6bI9Q==', 1),
('1130d554-ade0-44c8-ad8f-04ac762ad59d', 'abbahussaini015@gmail.com', 1),
('114de2ad-40af-41c4-a6a2-72ac98dfbbc9', 'S.tim.ope@gmail.com', 1),
('11995054-26b3-4c50-8ba6-d089cc0a06fe', 'nimelydennisr@yahoo.com', 1),
('1242d322-0e95-4d33-a3d6-03712762fbaa', 'anchawaconsultancy@gmail.com', 1),
('12d8e1e1-7e42-44e1-9a25-cfad5e4668c1', '2475553954@qq.com', 1),
('1359242f-78a3-47a1-8757-67b6f628046f', 'nekxir.kaylese@gmail.com', 1),
('139ee5ec-d1cc-4f7b-9e66-3d9825967d06', 'Fabfem2000@yahoo.com', 1),
('143cc777-f54b-40c2-b93b-b611b6860c3d', 'narteymoses@gmail.com', 1),
('143df382-372b-4515-a03d-bd0e35a890cb', 'adenleabraham@yahoo.com', 1),
('14486df6-b337-4ded-9b7f-af3be7827b8b', 'mabeya.ke@gmail.com', 1),
('14621962-1e03-4213-a84b-597d50f6a159', 'ojoleke4real@gmail.com', 1),
('1494ab61-4f46-41d7-927c-d6031cf8475e', 'ismailidris782@gmail.com', 1),
('14b8b7bc-e091-4bcb-93d9-944b160f2c93', 'HBeWtZ/zqBjD2l7hbvy0guCimSLNEpYwUJZ2jQydlr0=', 1),
('1527ab3d-1412-4e14-8d69-f63a09d0e008', 'Oliver.Asante22@student.xjtlu.edu.cn', 1),
('1550cf73-e367-45e9-b915-62cc5ab5e05c', 'nittakeculah1@gmail.com', 1),
('15dc6be0-c92a-4eb3-9aba-a9ca5577c994', 'nkohjackson@hotmail.com', 1),
('15e8cfae-a27f-4f74-b96d-b4db3bf340e6', 'patricksenu2014@gmail.com', 1),
('16206b17-11bd-4e42-b729-5af2b1e4b5ff', 'nanahafsatumar@gmail.com', 1),
('16578bb4-c4c4-4702-ae4e-cd574ad006af', 'Tommylife4u@hotmail.com', 1),
('167338b4-9cc8-41e5-9139-bd81884f710b', 'abdullahiyello2@gmail.com', 1),
('16bf575a-0749-47a2-8631-ce15283a6dcd', 'longwarali@gmail.com', 1),
('16ee9ebd-9a4c-45f9-bbba-9cfccfd3c063', 'gassimulebbie@gmail.com', 1),
('1749ff0d-3de7-46a9-b3f3-02147fb8ad02', 'ndipba@gmail.com', 1),
('17a66785-38c2-4880-8a79-e51c1a442280', 'adewaleanwoadeboye@gmail.com', 1),
('17c565b6-2b79-4fba-ad24-697d77d78651', 'safiyyaismail95@gmail.com', 1),
('18179c0b-9d55-4683-8601-1363fe9dd8d5', 'dennispadec@yahoo.com', 1),
('188601da-2ff4-4964-9e33-a9bc1d186a1b', 'mabdullahusman03@gmail.com', 1),
('18888fc5-bdcb-460f-8725-2faae5d8b786', 'touamare03@yahoo.fr', 1),
('18a93f10-0eb3-4ada-9980-13f648015f8e', 'unyimeumoh@atlantisoceans.org.ng', 1),
('18ac9e85-9afe-49dc-a3ce-80fce682e5e6', 'zifrpat@yahoo.fr', 1),
('18aeb5ed-0b9f-458a-9248-2eef2a33dec9', 'sadeeqasy3838@gmail.com', 1),
('18db35cf-32df-4852-8712-6c374f42fdbc', 'akinbadeelizabeth@gmail.com', 1),
('18dd223b-8dfc-486d-952d-8c2317b7e2e6', 'peYPSexNIKxQuW8CI07XSFXXGmsQ6B3NZnSzLg2y0oE=', 1),
('18e0f55a-4f0d-4a27-878a-0a9af483d395', 'ibrahimhabibullah8877@gmail.com', 1),
('19389c9b-73e2-40c4-827b-4cf5ab41a6da', 'ayobamidaniel37@gmail.com', 1),
('19ae7f9c-8267-4d31-a6a5-b2bcdbd7c34a', 'femmaleye@gmail.com', 1),
('1a002842-cb21-4815-b10b-d68263ca81e3', 'ebenafriyie@gmail.com', 1),
('1a0d3588-4fb2-46c1-808f-fc19fd24b576', 'wP/YLeoGh06SEFLyBFOE81YHCBO56AtNHCyxxZUlTbA=', 1),
('1a4de644-2dda-4e36-889c-ea52f6d02356', 'ap54533341@gmail.com', 1),
('1a96734b-c8d4-4d33-8e5f-eec91a7cb58f', 'olayinkaogunniyi0305@gmail.com', 1),
('1bb25d76-14fe-4407-8189-2ed6e80ccd09', 'aimuhammad.age@buk.edu.ng', 1),
('1cd4287b-809d-46e0-9ef4-9bcb0e8dfb82', 'yahayaabba353@gmail.com', 1),
('1d0272ed-3465-4b36-914c-c7be3f481c55', 'HBeWtZ/zqBjD2l7hbvy0guCimSLNEpYwUJZ2jQydlr0=', 1),
('1d26f97c-71f3-4ecf-99d1-590e79de8649', 'lastvitus@yahoo.com', 1),
('1d6bccce-b7f7-46e1-8385-80f122a94a64', 'nabilachouaibkante@gmail.com', 1),
('1d9bc66e-b2a1-42d0-bad1-67fcff8e9db5', 'tologunada6357@stu.ui.edu.ng', 1),
('1d9d7f35-7514-4b41-9c24-2490753cf35c', 'ababuayayu2012@gmail.com', 1),
('1e173ff2-f49b-4e71-b16b-e9cc1ad0b71f', 'fulgence.dione@ucad.edu.sn', 1),
('1ee0653a-69d8-4efb-8b00-b7a5a7455cc8', 'abigailaddobea@ymail.com', 1),
('1f041a1b-fa34-4968-8dd7-670a45501cfc', 'HBeWtZ/zqBjD2l7hbvy0guCimSLNEpYwUJZ2jQydlr0=', 1),
('1f27523a-a4b0-4138-86dc-6a7b9154ec20', 'bilyaminuibrahim952@gmail.com', 1),
('1ff74565-d40a-4386-9cdc-6d8f1058a446', 'mubbil2010@gmail.com', 1),
('20418b54-4bfb-4362-9c48-68f0b0653efd', 'salakooluwatopejoseph@gmail.com', 1),
('206587bc-67ac-4d95-8b67-8f17220d6ec2', 'nnanna.ikeh@unn.edu.ng', 1),
('206bfa7e-e229-41f7-8cf2-c0db8a9dcd23', 'Kennyades21@icloud.com', 1),
('20c59a74-315b-42e2-86a7-3142b3c71b59', 'omowayeesther64@gmail.com', 1),
('20db45e5-8cbb-49fe-a971-fb93b7e96832', 'hypolitheiranzi@gmail.com', 1),
('20dcb39d-9332-412c-8996-f79de447ac0c', 'Feruntab@gmail.com', 1),
('21cce96d-483b-42c9-b8d3-d04a599e9e02', 'mdamulira@yahoo.com', 1),
('21feef6e-5d90-4535-9f8c-97cdd494222c', 'Jibrilmuhammadlabbo@gmail.com', 1),
('221fe4ba-c87b-4248-afa9-499089ac8c89', 'doumbouyac16@gmail.com', 1),
('2224f3ad-9278-4d1a-81c0-357578823e09', 'olanrewajukazeem.ko@gmail.com', 1),
('227a8fff-69e9-4d4f-b562-049ba7d4bafb', 'narh.alexander25@agmail.com', 1),
('22e1bc59-fbfd-42ad-ae57-de7a5aed66a2', 'ajayiisaacwealth@gmail.com', 1),
('2313b0e9-5e88-4eb7-8cb3-047a81a8b8ed', 'oyimbadaniel@gmail.com', 1),
('233cb71a-505e-43cb-9e0b-f70965c8c77a', 'jonathan.ayilaran@gmail.com', 1),
('23dc2c9f-d09b-4c2e-a9bd-27bb985e5005', 'Chukwuenyemokoye@gmail.com', 1),
('24b48b19-ed56-4a98-bfb5-8335164846c2', 'WEZONIC33@ZOHOMAIL.COM', 1),
('24b69dcb-64c4-4ab8-9f5b-3f182e6568c5', 'ismailsabojahun3@gmail.com', 1),
('24bfe5e5-3081-4ce7-806b-b4ac9f67ad43', 'umardanhassan@gmail.com', 1),
('250767fd-995e-446a-9d59-d349a080d9fc', 'okeshipegospel@gmail.com', 1),
('25acb9e2-5ea3-4d35-ad38-3178f5f91029', 'dabdramane86@yahoo.fr', 1),
('26538a44-d013-4e4a-8d90-cf3c20bef40f', 'muhibbdeen2@gmail.com', 1),
('26a880bf-a01d-4f01-957e-dae688c3615e', 'almusby@gmail.com', 1),
('26cc96ab-502b-4be7-9492-fb239cdd7c0e', 'emmanueldavi6@gmail.com', 1),
('27d717fe-da0c-40e6-93e5-3cc2b8c05671', 'hltytah@gmail.com', 1),
('28551e86-0a98-45ba-b873-35ce294e84dd', 'nkuriyeric@gmail.com', 1),
('28e6f57c-cbf8-45e5-80a7-84fe2ed28931', 'hafizhassan1442@gmail.com', 1),
('297d4a6a-4974-437c-a28c-5f9786855887', 'ramlatuabubakar22@gmail.com', 1),
('29db6cdb-860c-428c-9fbb-fe11e853a779', 'Khaisul91@gmail.com', 1),
('2a57a0c5-5b88-421b-89a9-a49c86dc04c6', 'madukachineche@gmail.com', 1),
('2a7ce8c0-7dc7-442d-ac6e-b3d9596a9cd3', 'Paul.idowu01@gmail.com', 1),
('2a949ade-30bb-4c07-b728-d05a976c9c8a', 'obalolu118@gmgmail.com', 1),
('2ad5acf2-5b45-42f1-b8fd-aa1876b032a4', 'lukmanyola2003@yahoo.com', 1),
('2b0377a5-aee6-4192-800a-58fc2ed9425d', 'khetsi.tf@gmail.com', 1),
('2b44447a-6aee-462a-b40a-53c62b46ccb4', 'cjondjaa@163.com', 1),
('2ceaa1e6-8e2d-4e46-8f6b-571614ce4dee', 'pfophB5F8mjSD1QNq703dmLGglUXSJBXSJYt5BMGHhWRdFA=', 1),
('2cfc7128-b301-4807-b124-a318db2e17e2', 'Emereze90@Gmail.com', 1),
('2d318dac-afc8-4294-910a-e6cc34107a3d', 'Damyolan@gmail.com', 1),
('2d755271-7fd2-438d-b6e7-5f889854c5c6', 'Queen.modestus@yahoo.com', 1),
('2dd1850a-593b-4f69-9951-086097cb8777', 'bundorthomas@gmail.com', 1),
('2e28b960-c357-44fc-9493-76eb5b0a6385', 'Mujeeb201@gmail.com', 1),
('2e89aa6d-9117-401b-b302-60cc56e2c89f', 'peterbouda@yahoo.com', 1),
('2e9efc88-843c-43d2-8461-421972138227', 'omogeadeyemi@gmail.com', 1),
('2ea93676-0620-4933-9116-405d59799597', 'stevezehassam@hhu.edu.cn', 1),
('2ed2095b-0744-4bc1-9e29-16ceadfe4e47', 'kelvinraymond733@gmail.com', 1),
('2efd3592-91ae-4e0d-b9cb-0b12862cffdf', 'yusuffatihu@gmail.com', 1),
('2f93dc44-bb64-488c-982f-efb7afd298ce', 'kamaldebony@yahoo.fr', 1),
('2f9630e8-e0c8-4fc8-aae7-4326d9d6e984', 'Funmitia@gmail.com', 1),
('2ff52a1c-6e8c-410b-ad10-67407316dc09', 'abdurrahmanmuhammad0223@gmail.com', 1),
('30ac7ba8-ea26-44fa-86e3-ebe997f83f78', 'arimerc149@gmail.com', 1),
('30c9a21a-503f-450f-923d-0020bfe8ca5b', 'bawalemuhammad3@gmail.com', 1),
('30e14962-ec14-43b6-bf14-11c6966413f0', 'ayomideoloye2016@gmail.com', 1),
('30f6eefe-b55b-47ba-82c7-74b5d279962a', 'hamzaabdallah446@gmail.com', 1),
('31b296f4-318b-49b8-913a-e67710bfee33', 'wisedatamatar@gmail.com', 1),
('321b285e-e2e9-4a05-87eb-a06be0ab7014', 'unyimeumoh@tongji.edu.cn', 1),
('3237913f-33ec-4655-ace3-fdabef3872fd', 'dagfPWzZwEnRaTy7l6XYbvllZ1Dpm5VQxwOz8/0uxUQ=', 1),
('32e3f227-6ea2-40ff-944f-a3ae7d2bb05d', 'drnafada@gmail.com', 1),
('330625ec-903a-4a25-a690-6ec602b09801', 'emoriental@yahoo.com', 1),
('333dbcc7-d55c-43ee-9d29-e58fa36043ae', 'ikfavour20000@gmail.com', 1),
('33b2d68d-a732-4b7e-97e2-842a155bf7cf', 'MEDNSJKXZKgJnTFi91Hmtg==', 1),
('33f54961-258f-44df-8d14-cf9cd35e57a6', 'Hamzaismail6189@gmail.com', 1),
('33fbdcd1-bf10-4363-bcf3-f4c7ab1035ba', 'abubakaryahaya8800@gmail.com', 1),
('34215618-3a3c-4ff6-a823-03497fb70111', 'may.bambi@yahoo.com', 1),
('34de289a-701e-443c-9e23-98c3ac8adda3', 'Muhdzakariyya4@gmail.com', 1),
('35742541-5357-48de-b853-45b4c2a99632', 'wgczMyscS2RES62TPK4kXw==', 1),
('359aea2e-4bd3-4d4b-a0a5-34c793e90e2d', 'yusufibrahimgiwa2@gmail.com', 1),
('370059a3-54a6-4b92-b0f8-2852896539ae', 'fullyfundedscholarship2022@gmail.com', 1),
('377805d6-1f56-4982-af1f-4261600c3931', 'oregejoshuaiseoluwa@gmail.com', 1),
('38179ae5-f35b-40bd-b5c5-42a4e800bbb6', 'bankoleabayomi3@gmail.com', 1),
('38329359-960a-4d2f-bf70-363c12475f54', 'Moxiemeri@gmail.com', 1),
('383754e7-14bf-4555-87c3-6e8873e40fa1', 'Layloosh1@gmail.com', 1),
('3885324e-0ff4-4d15-8c57-8792a7f81833', 'Krakhwe@yahoo.fr', 1),
('392b517d-04d5-4a4e-859d-24c9f03b76be', 'kabiradamu@ymail.com', 1),
('39ab46be-8229-4499-a071-d702fc74e32b', 'z8kcCQu6zmTHAHxXPFMS8olAwD6gr3oUHHV5YkvqEU0=', 1),
('3a7af170-f177-49d9-89dd-6ad7fd4519ed', 'Aliyuabdullahifirdausy@gmail.com', 1),
('3abf87a6-b9f5-4c26-88da-4d92045488ce', 'lkdahn1210@gmail.com', 1),
('3af5d8a5-b7c5-48a3-aed8-8e7d76a01c2e', 'oluawoyale@gmail.com', 1),
('3b285c01-caba-4224-8e0e-040f81e10114', 'tunjialu@yahoo.com', 1),
('3b3e25b0-f718-46c6-ac08-67339472a345', 'teljoeofchrist@yahoo.com', 1),
('3b7e39be-861d-4dad-b651-18b015cb672b', 'miraiye@yahoo.fr', 1),
('3b9692a9-d3eb-43e1-bcb4-d638fcc0b0a7', 'Sahalsheikh1999@gmail.com', 1),
('3bb2efa1-fc0c-49d1-8cc0-66708891ce70', 'sadiq.inuwa@umyu.edu.ng', 1),
('3bcd7928-1476-40bc-8ed8-5bfcb7421bfb', 'elijah.odii@unn.edu.ng', 1),
('3be2f1b8-da98-4a32-978c-ef18c687481e', 'Okonkwobright375@yahoo.com', 1),
('3c158482-a1ce-45ea-b0f9-abd6599b990b', 'dr_makanga@yahoo.fr', 1),
('3c20daa9-edfa-479b-8efb-25f99fc1027f', 'ahadhussain@aup.edu.pk', 1),
('3c887ea0-c65e-4933-96fd-44cde482b2a9', 'ahmedabubakar096@gmail.com', 1),
('3cd6f2ca-e5f9-43c6-ab56-caf1a39de28f', 'faderinsoye@gmail.com', 1),
('3ce31832-d6d1-490a-aa7d-8d2a4d7a3a3f', 'drtimmylee@gmail.com', 1),
('3d42a912-2278-4733-818e-1dd12052ce9a', 'alexisnshimiyimana2020@gmail.com', 1),
('3d6f9b65-7f42-4000-af44-28b36ab1caeb', 'marembomicheal@yahoo.com', 1),
('3dd2a0be-4681-437f-ab21-79293a778c56', 'emmanuel.okeke@unn.edu.ng', 1),
('3dd7808a-e38a-4af8-8010-254394f87004', 'stephenenosa91@gmail.com', 1),
('3dfbf7cb-195a-49d5-b42a-f09dac6e3ef8', 'fr6qw4TcW+cAe4rBK8dRmw==', 1),
('3e2dc905-6881-4e1b-bf78-48cd26ee45e6', 'raoufiabdou1@gmail.com', 1),
('3e3d79ae-9a6a-4993-8779-2f4d1ac8093e', 'HBeWtZ/zqBjD2l7hbvy0guCimSLNEpYwUJZ2jQydlr0=', 1),
('3e89a571-0cf8-4c98-a283-7f0692223aa2', 'ibm.zakariya@gmail.com', 1),
('3ef5decd-249d-42df-b913-15e84c033692', 'georgeufotglory@gmaigmail.com', 1),
('3f030163-5f31-4212-91f6-77a0ac27962a', 'scholarmusty@yahoo.com', 1),
('3f3f0cff-40b9-443a-bf27-cd5433c4c5a4', 'amobifabian0@gmail.com', 1),
('3ffd0028-2a39-4c2b-b586-fc6492c5e59e', 'namuhammad03@gmail.conm', 1),
('4047a6c1-b7e4-41d2-85da-bc97a158a485', 'Humranabubakaribrahim@gmail.com', 1),
('40c018e3-0547-45d4-accf-8ee50d49562f', 'promisesas07@gmail.com', 1),
('40df534b-c7ef-4a36-8cc5-7eeb7a5929b0', 'perpetua.odo.201604@unn.edu.ng', 1),
('4106ba3a-5d28-4135-b401-848fc531ffad', 'chrisbangaou@yahoo.com', 1),
('417527f6-5c61-4753-b7c1-127dd52afe71', 'yahayamuhammaddaawa@gmail.com', 1),
('418bf5ee-473f-4024-98d0-5131294366bd', 'tahirmusaaminu98@gmail.com', 1),
('421e8f25-0b11-480e-929c-beaf8824884a', 'togo_manuel@yahoo.fr', 1),
('42526f70-02e4-462a-9706-7da157e860b7', 'ojiphd@gmail.com', 1),
('4286c8a1-515a-422b-8f8c-c65ddf0b29b8', 'edoekata@gmail.com', 1),
('42f7c57b-8856-4c81-aa62-3b90b9618a6e', 'Fridayagada5@gmail.com', 1),
('434549dc-5323-481c-a8d1-40fa6fb88d13', 'dabohibrahim93@gmail.com', 1),
('436ed56b-d8e5-404c-8254-535e421aa685', 'tasonboy99@gmail.com', 1),
('43761fe3-2dbb-471e-90c9-5db4b20202f5', 'kingsleyvictory01@qq.com', 1),
('43b20857-fe91-497b-9a54-a623b1361445', 'valentinekioi0@gmail.com', 1),
('447d85b5-a600-4831-bc44-07ec6187bfe9', 'adeyemi.sb@unilorin.edu.ng', 1),
('455141ba-abf3-400b-90ac-a8659c9456a9', 'Test@test.com', 1),
('457b59b3-dcb7-47b5-8187-fb6027f4f1b5', 'smetchie@yahoo.com', 1),
('458b9740-2402-4b63-8e5c-ee665aee22eb', 'senserltd@gmail.com', 1),
('459f90f3-3cea-4089-bd10-b5f0bce23beb', 'smmsadiq@gmail.com', 1),
('45e86d8c-90f4-4f8a-bc65-6b1df291b1fb', 'z8kcCQu6zmTHAHxXPFMS8olAwD6gr3oUHHV5YkvqEU0=', 1),
('46562c4f-50ea-4b4f-86a8-fded492494f6', 'danielsandrah@gmail.com', 1),
('4724e76d-c4bf-4643-b95f-14201caa8cc1', 'maryolatona@yahoo.com', 1),
('474d3bad-d9d5-43f9-b14b-d83d9f5d8986', 'otooester15@gmail.com', 1),
('47b1c10a-f350-4e9e-8d68-db3d8a3e9975', 'salakooluwatosin61@gmail.com', 1),
('47b4274b-a26e-43ab-b5ce-6027855119f5', 'luqmti001@outlook.com', 1),
('4819e411-f73e-4e22-8af6-79cc040ce1d7', 'gEjdX8i4jdKG2WUHrIOFatCGIffAqzjQVCmTRz4RYTY=', 1),
('48345c58-ba33-478f-b52b-c1c56d456cb9', 'nadjak.alex@gmail.com', 1),
('49087ff7-0dd7-4735-b607-bd296ce9e1dc', 'nwegbubuchi@gmail.com', 1),
('4944017b-7243-4c72-b28e-5bb103deddd0', 'benkarikari1@gmail.com', 1),
('4944b9d9-0af4-4d21-bb52-7e85eae82eae', 'saggyxares@gmail.com', 1),
('49754433-7f97-4676-bdeb-6c211f11ab70', 'christopherice89@gmail.com', 1),
('49f4032c-d34d-472e-bc2d-befb6a9aed27', 'narh.alexander25@gmail.com', 1),
('4ae18703-b4d7-426c-9a20-0202992977a8', 'preciousaribisala66@gmail.com', 1),
('4af42258-1503-44f8-a0c2-edf1084346a2', 'enyiomapaul97@gmail.com', 1),
('4b2e9749-e4ee-44a7-8127-b105955d12a6', '2038316439@qq.com', 1),
('4b335460-7715-4c47-a39f-e33a8eb704fc', 'Hmuntadher1@gmail.com', 1),
('4b354e5f-cbec-4e5c-9aa4-e03085b92ac9', 'promise0979@gmail.com', 1),
('4b7a6f70-7bf6-4ca3-a2e1-b340f30cd12a', 'abbanfatimat@gmail.com', 1),
('4bbddbd8-4652-44b6-ae89-10ec7c60ee65', 'kellyokoro51@gmail.com', 1),
('4bcb4996-a1d2-4fe1-b1b8-f8ea386ef964', 'jamilumusa195@gmail.com', 1),
('4c0c1d05-f7d4-4d7b-ad9c-14964eacf6c6', 'yahayasulaiman174@gmail.com', 1),
('4c4282a8-0676-4a7f-aff4-15d57069056a', 'vincentgesanda@gmail.com', 1),
('4c52dd41-c5cb-4464-b9c0-c7e61fe389cf', 'tolu@siat.ac.cn', 1),
('4cfc6d81-dfeb-4c60-bf93-22a6f1b8044b', 'ibraheemjafar778@gmail.com', 1),
('4d27d63b-0aa6-43e0-983c-75df7863047b', 'wP/YLeoGh06SEFLyBFOE81YHCBO56AtNHCyxxZUlTbA=', 1),
('4d3532f9-0d46-4225-8e1c-89c7c4d2b136', 'AUOo1M7I/b0Kwgy9XuLzvxEkEawQ3hsiK6f29AqvXs0=', 1),
('4d4ec6a4-da0e-4049-9a48-87dfca38136f', 'canicemicheal@gmail.com', 1),
('4da464e2-560c-4a42-a69c-9785c9c8bedc', 'stephendavid55@yahoo.com', 1),
('4f551771-337f-4595-b43e-8da696a866f3', 'drsunny3030@gmail.com', 1),
('5097f19c-fe53-409c-b9ab-6a45431300c1', 'adelaluk@yahoo.com', 1),
('510c3fbe-f26a-43be-8388-8c84f2f41792', 'yfhamza@zju.edu.cn', 1),
('5162bcc7-7bf4-42e8-9f2d-3b75f10cbdd9', 'ayepekuisrael@gmail.com', 1),
('517a47f7-b94f-4e57-b23b-feb3bd76106c', 'dagfPWzZwEnRaTy7l6XYbvllZ1Dpm5VQxwOz8/0uxUQ=', 1),
('51fcfd3b-f2a5-4ab5-875b-60406407b15f', 'Shangjiaqi123@gmail.com', 1),
('524b6c20-f007-4f0e-8fa6-ae59bd21230d', 'isiegun@yahoo.com', 1),
('526cb89b-1983-4166-bc15-2c7bc45f9d4d', 'infojwilcox@gmail.com', 1),
('5364a41b-5b89-4229-9a8b-88d7d7fd1e21', 'kashmanallieu6@gmail.com', 1),
('5393497a-d7eb-4d3c-9d87-8ba436963d7e', 'akintunde_olayinka@yahoo.com', 1),
('53a18937-196f-4b97-80d9-4cabf604e449', 'otobongakan@aksu.edu.ng', 1),
('53adf96e-75ca-42f6-a82d-c0f7de067aaa', 'libertyuni.uk.org@gmail.com', 1),
('53bef9b4-acea-40b2-b4f6-cf5c7695a982', 'sulsalam@yahoo.com', 1),
('54cfad6d-e739-4057-b168-9df32d4ef811', 'samson.aina2020@gmail.com', 1),
('55243f4b-6c82-40a9-ba06-38e49a567826', 'hmasud@mails.ccnu.edu.cn', 1),
('566ee5a7-ff03-4c58-8369-93f31ce8672b', 'rking666@yahoo.com', 1),
('56739538-edae-4c63-9b0f-2c1fdd578ba8', 'Josephthullah12@gmail.com', 1),
('567a9506-8c76-452d-b542-e03f1bb96b88', 'aminulano@gmail.com', 1),
('56cd0845-3284-468b-8ba6-cd3ad20c98b6', 'munzaliibrahim2020@gmail.com', 1),
('56f9762f-b68e-4981-971b-95fc653a3784', 'banguradaviddd@gmail.com', 1),
('571f7098-61f2-4adb-bf98-91ff098a3d30', 'simiyupr@yahoo.com', 1),
('578eeca7-9a4e-4407-8f2b-ee4e9f5fabce', 'yinkaoderinde@yahoo.com', 1),
('57a2bbbd-7e0c-4f23-9594-d0d16240dcaf', 'akintaroseyifunmi@gmail.com', 1),
('58d91931-5ad4-4a98-8ec4-b49510131ea3', 'mubi2300@gmail.com', 1),
('58e7563f-27d7-4e3d-b7bc-b234cc035cfb', 'Mike98626@gmail.com', 1),
('59265cdb-9e4a-4acd-8979-7d38b131b609', 'salmantj99@gmail.com', 1),
('5978336f-e552-49d9-92f0-2577d9c4c5d8', 'emilianchinemerem@gmail.com', 1),
('59b3a66d-f6ab-40b8-9b23-64f2238b7c6d', 'hhassansimai@gmail.com', 1),
('59d14c6a-44da-4b83-b59a-34f5b3808c22', 'oyefavour@sjtu.edu.cn', 1),
('59e71dc9-8822-43e5-8143-afdf9283343c', 'soloatom1234@gmail.com', 1),
('5a07b3c1-e6c9-4f26-ab2e-94354cfc1b32', 'blamobenjamin@gmail.com', 1),
('5a71310e-4ee7-43f2-9d15-1fc3e76d6fe8', 'sahalsen11@gmail.com', 1),
('5b01dd5e-1dd5-4dfc-9e56-d2d683120199', 'vhbthomas@gmail.com', 1),
('5bc1ed2e-e1aa-4b80-8261-6a613334261a', 'onyijerry1992@gmail.com', 1),
('5cb24a2c-a622-485b-af47-c6714779a133', 'oyebanjokulex@gmail.com', 1),
('5ccba544-ccab-4a1e-8997-1de19277fbff', 'haskam2007@yahoo.com', 1),
('5cd8a3c0-f339-412a-8a94-92eafd6bd0d4', 'ap5453341@gmail.com', 1),
('5d441200-9082-4e89-83c0-bd81e8b269f5', 'princessngekia@gmail.com', 1),
('5d4608f0-5c94-4765-a3b0-76fbe6932a7d', 'yusuflamin17@gmail.com', 1),
('5dcd09f1-b819-4988-88b3-f3b47108ed74', 'patrick.nwaefido@gmail.com', 1),
('5df34a14-c7d9-4c45-98ea-29a1723c3116', 'kgarway2018@gmail.com', 1),
('5e008383-d945-4bf6-8da2-97a181416d67', 'yondafasae@gmail.com', 1),
('5e0e679e-d553-4eee-b4ae-b4d1b743bee2', 'dkaki77@gmail.com', 1),
('5e5017fb-9701-4b3b-bccf-5759e2ef9c68', 'ibrahim3836@yahoo.com', 1),
('5e54cbbb-da94-4bb6-91d3-7637ce9411b9', 'binessiedouardifon@gmail.com', 1),
('5e9183ee-5159-41a7-bc73-f2fff8d07130', 'QluPbF434PX9bes/zQPiReawoqyxnbDB43VCbce6z9o=', 1),
('5ed95abc-47df-4b5a-b041-15582e46d4a8', 'Yzakariyya380@gmail.com', 1),
('5f1b641f-062c-4c3e-b06a-5a156c503b31', 'abdullahiamiraliyu@gmail.com', 1),
('5f56f471-64b6-4d0a-ae30-c23c2f61a3e0', 'abdulrahmanusman421@gmail.com', 1),
('5f7550d7-0123-4e0a-9c7c-1c18dd033135', '3258933502@qq.com', 1),
('5f784ce2-ce99-4082-bb02-0352dcd0f793', 'loachia@yahoo.com', 1),
('5f92a902-d195-4542-baf6-139e8af1d6ba', 'sesaymohamedsenesie@gmail.com', 1),
('6021b061-b729-4781-a91d-50a68fe6b114', 'mujittapha.wawo@yahoo.com', 1),
('6082bf11-caf4-437c-8afe-c0d816087861', 'dagfPWzZwEnRaTy7l6XYbvllZ1Dpm5VQxwOz8/0uxUQ=', 1),
('612b864d-89a4-43d9-a51f-e7f2a5bcde22', 'imadefrancis@gmail.com', 1),
('61a397ba-ce71-448b-aaf3-2de9dabf5b1a', 'fodekhe@gmail.com', 1),
('61faefce-3b68-412f-bd88-59d8ef4ba98b', 'okekebenita5@gmail.com', 1),
('626903d0-3ce1-4fb5-9337-b75bbcb04cfc', 'daramolasamuell@yahoo.com', 1),
('62bb3731-2ccb-4a62-beba-20d3e8a3f700', 'kiboijapheth27@gmail.com', 1),
('62dfd034-def3-4f42-a027-170352d38fa8', 'festuschiz@gmail.com', 1),
('62e5dd8f-33a6-46cc-b7cf-7527b7740d4e', 'abbakarkibia@yahoo.com', 1),
('638fd738-521b-4226-bcd4-e477f17c3d89', 'Jevansndebeh589@gmail.com', 1),
('63a1383b-02e8-43a2-80b2-fd146727bf68', 'aliyudk01@gmail.com', 1),
('63ad4045-31ba-4799-99e2-3aef6d125e1e', 'Drsaleh1992@gmail.com', 1),
('63b0c302-c65a-4992-84d1-b6ab7b70bcf5', 'budtQ3iqaB9TpVXbORX4Bg==', 1),
('63c97069-6694-4089-a4d1-73fb7905f7c0', 'alilulahiazeezree@gmail.com', 1),
('63f4f658-0508-43ce-afca-36b19ef43f9e', 'mosesgborie1994@gmail.com', 1),
('646ae212-6d9f-4a94-92cb-86622069b923', 'innocentdorvlo@gmail.com', 1),
('6520f086-0bcc-491c-91ef-dfe2a5d70de5', 'jnckay@gmail.com', 1),
('65470d65-1c6d-40e4-94fe-29f6934bc459', '123456098@sina.com', 1),
('65778bbd-4401-462b-b414-c80f215f26a9', 'akpakpanee@fuotuoke.edu.ng', 1),
('65dfbeba-9770-4e04-a520-2355b66a5a8f', 'eliaselizabeth93@gmail.com', 1),
('666a3f06-8bbe-4d27-add5-58f4fb268446', 'greateroyejobi@gmail.com', 1),
('66bde522-ba2c-4d91-ba6b-9b39a5d490e4', 'monika.shifotoka@gmail.com', 1),
('6708b05b-aeed-4315-bac0-d3dea62fc605', 'Sylviachebet100@gmail.com', 1),
('672a8a54-fbca-4b15-a981-89f152430b05', 'giwasegun25@yahoo.com', 1),
('6761a922-771c-43ca-9084-884d288da388', 'kojodarkwah1986@yahoo.com', 1),
('67dcabbc-af61-4157-b122-e7e6c047bac7', 'youchaou2035@yahoo.fr', 1),
('68233a42-b58e-4788-afbf-3d2626cb77ac', 'toheebb85@gmail.com', 1),
('689ffcc6-03dd-4bc5-9c21-af57aeb6bd32', 'samuelotisikalu@gmail.com', 1),
('68fc9685-e184-4efd-9c8e-faded75055d8', 'HBeWtZ/zqBjD2l7hbvy0guCimSLNEpYwUJZ2jQydlr0=', 1),
('69737d73-3dfe-4b3e-a451-e58ff308e4c6', 'Adekunle1902@gmail.com', 1),
('69c8ddda-60e3-443a-865a-947a308f0e88', 'taha.hm99@yahoo.com', 1),
('69d81db3-0e95-438b-8c58-95b3baae3238', 'mosemoru@yahoo.com', 1),
('6a475447-4085-477a-94d5-a5c50a95349b', 'FNpJfWzu6avIx7kDsQpiHXpHEL+2+KKWj8qY98nLnCo=', 1),
('6a91acfe-f133-4a0b-b926-228c6136676d', 'oladosugbaduraoluwafemi080@gmail.com', 1),
('6c007431-87ff-4449-818e-955add3480d6', 'yekeenaa@mail.ustc.edu.cn', 1),
('6c9a1386-0cbe-4fee-9ed9-bc9071210a62', 'karfeviktor@gmail.com', 1),
('6cebd9bc-f594-4301-84ba-550d07554e65', 'adejorofemi@yahoo.com', 1),
('6d9718b4-dac0-401c-974a-6557eabe7d7b', 'kabirabbati@yahoo.com', 1),
('6de6b961-f3fe-4a6c-b2d9-643328f353de', 'adamubashargulma@gmail.com', 1),
('6ebf0e6f-5502-49f1-92a9-145bb187a5e7', 'wP/YLeoGh06SEFLyBFOE81YHCBO56AtNHCyxxZUlTbA=', 1),
('6fa609d5-3b5f-436b-a917-86d4f7c97189', 'quayikeh@gmail.com', 1),
('6fc82978-b4e6-4624-a4e1-1b49abd54ffd', 'C1E3x3hXYzYaKV5k4kidoIhivLnqkgpMYXUW6gSzEOs=', 1),
('6fe2d99f-6938-4a2b-87f2-e96f829a26e2', 'olojedejephthah@gmail.com', 1),
('7014c887-f494-4051-9e98-4b9952c060b4', 'wP/YLeoGh06SEFLyBFOE81YHCBO56AtNHCyxxZUlTbA=', 1),
('7050af2a-88b3-4dfc-9bbd-61c2305ea6d6', 'adebayoismaeel@yahoo.com', 1),
('70a66068-ab46-460b-9342-6895d91de1c9', 'triplrt852002@gmail.com', 1),
('70d482de-3776-4d5c-a60f-cd24b548b38d', 'Sheilagislaine@yahoo.com', 1),
('70f59252-c899-4d7d-a589-b372b043cbcb', 'wabubakar27@gmail.com', 1),
('715af180-5428-4f7a-a49f-c7b52720e79a', 'africankenneddy@gmail.com', 1),
('7189be28-1e80-49d6-b96c-1789f15ace12', 'stellachizzy0@gmail.com', 1),
('71d57b21-fa78-427d-8d9c-b4d0dc941161', 'bamideleadeniyi21@gmail.com', 1),
('71d62f37-ba06-4073-8a40-7fab653abf71', 'bukolatesti@gmail.com', 1),
('71efe2db-112f-4880-88da-91c10a31aa3d', 'zsissou@yahoo.com', 1),
('723907a9-0beb-4db2-baa3-d9e2ef24518e', 'edybass1506@gmail.com', 1),
('72661442-9c03-4b76-9680-6fee9ccb36f2', 'ayaabafrancisawondo@gmail.com', 1),
('729e086e-8cb1-4218-aac8-4eb6035f5724', 'syfreeman1992@gmail.com', 1),
('7314b68c-fa67-4b40-a2c8-04bfc44589e1', 'sakah@ynu.edu.cn', 1),
('7340f54c-c84e-446d-b584-6cee386ad517', 'isaiah4greatness@yahoo.com', 1),
('738f3845-1b5f-452e-90f6-3d87dd112209', 'Oladipoadeyeye@yahoo.com', 1),
('7397e13d-20bb-4ec0-950e-ca4e8e28b118', 'tevezkanzo@outlook.com', 1),
('73a497b5-21c5-47d0-bff8-ed6c4d9d32c7', 'roscoma.device@hotmail.com', 1),
('73b424bc-223f-4343-ac94-9c4bd0bb6dc6', 'asldikvin@yahoo.com', 1),
('73b8335e-b653-44cd-b31d-2dd6c735d1de', 'Alabisemmanuel@gmail.com', 1),
('73c83eea-6985-414b-a854-ca6516d8eb7a', 'toibraheem@gmail.com', 1),
('73d23931-3b8e-4871-a4d4-d508db0effe6', 'balaismailadamu@gmail.com', 1),
('7455ecdc-a277-48f5-9819-eb97a2f289d7', 'maidoki09@gmail.com', 1),
('74676699-84fd-4250-8ccc-35fcf31aad3f', 'houssoou09@yahoo.fr', 1),
('74d94e32-51f3-4777-8465-c04c0038f261', 'rexforce29@yahoo.com', 1),
('75be5c22-590a-4c30-8bc4-000b190acc74', 'Niyigenamarc25@gmail.com', 1),
('75c8beb6-46cc-47eb-b6fc-85e1fc599049', 'adeolaayoola52@gmail.com', 1),
('764e5f39-9406-4e58-a462-4bb757ac7d48', 'au127921@gmail.com', 1),
('766f390d-d1a2-474e-839b-832229af8255', 'Afodexzy@yahoo.com', 1),
('76c745f5-8650-4057-8df7-d63d052e8ec5', 'miapeh.gonlepa@gmail.com', 1),
('7703fc12-171b-4bec-a5be-e17e3dbf2379', 'Wisedatamatar@gmail.com', 1),
('7786bb54-8004-4a86-ab24-f0a241b14689', 'josiahambrose1@gmail.com', 1),
('77e82c98-ff76-41b0-a1a8-adac43167895', 'ekerekeernest0@gmail.com', 1),
('780d44b5-8a7e-4f42-9e23-3b73588c5dd4', 'tebelloles@gmail.com', 1),
('787b5b12-4f97-4397-bcad-c55faa1105d8', 'mdkazaure77@gmail.com', 1),
('789c3b60-f347-4791-b0a0-5cd033c07d4f', 'Samkoseku@gmail.com', 1),
('792d967b-d777-4fca-b3af-7cc882d10eb7', 'salihuluqmanluk@gmail.com', 1),
('79bd6cb2-77b4-4ce8-9c43-54f99ee81e0c', 'teakomo@mail.ustc.edu.cn', 1),
('79e78ca5-f0a1-4c78-9d38-59c1fc78b3c5', 'chisomezinnne@unn.edu.ng', 1),
('79ea582d-0d23-4da9-9aa7-bd9b6314083b', 'ediomiudoh@gmail.com', 1),
('79f4bbad-189d-4cca-b3bd-f7f42a95fe3c', 'akanjames25@gmail.com', 1),
('7a2e761b-2327-4480-b8b5-b4444142938f', 'shamsuddeenmahmuds658@gmail.com', 1),
('7a413f48-56c0-4b62-a767-a68a88e51f3e', '9ntdnHGU7sGDNC/ydqsS169SMA83sAnu3hl4zKM35fE=', 1),
('7a61099c-d5c6-417d-be90-b120770b5239', 'UApunxcU19S4w8dRsjFScJ9JhoJ+OPUkAK+INFDZgZU=', 1),
('7a66d671-7639-4174-a944-ab6da7ef4a01', 'kell2108n@gmail.com', 1),
('7aee4b57-fa34-4ba7-b33b-4dafce0145c8', 'josephinetokpa@yahoo.com', 1),
('7b826801-9c77-4385-b736-cdd4d065dac4', 'bmomnang@gmail.com', 1),
('7be884fc-e6a4-4846-af91-d1429ce88350', 'ayindeolawale@njust.edu.cn', 1),
('7c0ea9a1-aa2f-4041-a3c5-d6b84aedbc3c', 'davidajigi@gmail.com', 1),
('7c2686cc-ba84-43ae-9a63-8738c3da8f68', 'abdullahisaminu665@gmail.com', 1),
('7c3fc87d-48a6-4dac-a76a-240bdba72fb0', 'mnaziru.yahaya@fubk.edu.ng', 1),
('7c539904-a8e4-4fca-bd69-66cbb14bb18d', 'felixadewole16@gmail.com', 1),
('7d22378d-3f3c-4bff-8c8a-f4f111c0d86b', 'angonzuwe@gmail.com', 1),
('7d99b257-510d-44be-a465-d00069292c57', 'lifted4victory@gmail.com', 1),
('7db4c9e4-0ac8-4308-bed2-138823db01d8', 'sinkemani@hotmail.com', 1),
('7dd44ea1-f911-47db-9566-fc16aec93426', 'danieljevah@gmail.com', 1),
('7e36821f-4f58-4fa0-bee2-ecae91bc9325', 'Pmbodo@yahoo.com', 1),
('7eaa4c4e-4563-45ca-9254-e2910d68e96a', 'agapereality@gmail.com', 1),
('7ec14cb3-1bdf-4480-983a-82c8ec0805e9', 'Mujeebazeez201@gmail.com', 1),
('7ec19392-af50-4b95-beea-5285df6d225e', 'millyjeps02@gmail.com', 1),
('7f165cbf-227f-4984-bc75-755b7b32a9dc', 'marminat2006@yahoo.com', 1),
('7f7226b8-1a13-4893-a9c3-4e4d532561f4', 'Kabiryusuflmam350620@gmail.com', 1),
('7f7b8412-bf05-46a2-a563-3ab33c0e8ce1', 'francisedem407@gmail.com', 1),
('7f900681-b51b-4622-addd-e621bcf92b8b', 'Vtf7Z8BdI7+M/64LRaR/vbbGtoTxc9th1SuFzYVFif0=', 1),
('7fbbee27-27a9-4e17-bd5b-eb0d842f4eb0', 'faith@bcods.com', 1),
('80da490c-444e-4d92-a11f-122cc2752cb2', 'Jemixblaze@gmail.com', 1),
('8171166b-e1ce-40d6-a989-8b9b18081dc4', 'nzulapa@outlook.com', 1),
('81f2d45d-55b2-4b6d-8db0-0d04a4a01ccb', 'muslimmusakurawa@gmail.com', 1),
('8261f017-908c-40d1-84b5-2223a0029ae8', '2020779816@qq.com', 1),
('8347a3ee-6a3d-4d42-a7cf-bacdd92f86f1', 'acklo001@gmail.com', 1),
('83645136-5421-4baa-8120-d07f2f118843', 'Mwapensama50@gmail.com', 1),
('83a65dcb-e56b-4974-a787-8f2963b27b0b', 'asenso7@ymail.com', 1),
('840ee0e6-caba-4f1d-b3e7-8cfd96ec4bef', 'mgray4450@gmail.com', 1),
('842db8fb-75de-41af-af03-07dabe7063e5', 'adeoyeabeeb1@gmail.com', 1),
('84fd28c2-395a-445d-b22d-6836cd73c5a5', 'kipletingmicah@gmail.com', 1),
('852a4af5-9180-4e0a-9d9e-c30ca9606d12', '43qFaHvuOMaUJBEctWXT8b272hIugqRBbf+WZRz/SGk=', 1),
('8558f269-dda8-466c-ad62-97ffb6d096a6', 'ayeniemmanuel11@gmail.com', 1),
('85a5d19d-1918-410e-9660-ca4cf202f38e', 'josephhenneh@yahoo.com', 1),
('85f33efb-8217-4193-a184-658c4617d1cf', 'Safiyanusuleimanshuaib@gmail.com', 1),
('866e403f-7c2e-4ecd-bf5f-0fb70e92f267', 'mikebamosho@gmail.com', 1),
('86dd12e7-5cda-4206-85de-3d7c65cf84f3', 'abdulhamidadamu1691@gmail.com', 1),
('86ef8930-7996-4c51-b3a1-cd83fbce8d0e', 'oluomachiblessing98@gmail.com', 1),
('8783f24b-95e0-4b0a-8de3-ccbb880aa9a7', 'Preciousprecious701@gmail.com', 1),
('8788d34a-ce54-4c1a-8074-d7ba8d39ed6c', 'yomitaiwo2012@gmail.com', 1),
('88011665-ee48-4d42-bca7-433facea8cd8', 'danielogale88@gmail.com', 1),
('885d120d-913b-4d0c-88ee-088ed90226d2', 'CHISOM.OGBUANYA@UNN.EDU.NG', 1),
('886963c6-3019-4c7a-807f-ba068697e68f', 'otachinonso@gmail.com', 1),
('8897a1cd-78f4-40e0-abd1-f71eb3739da2', 'josephkelechi528@gmail.com', 1),
('89f1dcc0-29db-4191-8ca3-83be08d0d71b', 'oshonekan@unilag.edu.ng', 1),
('8a24b1f5-dad9-4422-85d6-fec7c6b0142a', 'udonsuklawrencia@gmail.com', 1),
('8a47323a-5d90-4cdf-9c63-70c5d65c952e', 'atienolilliane03k@gmail.com', 1),
('8a5f588e-dd1c-428c-818f-fcf622a532ff', 'demejnr@gmail.com', 1),
('8a60995f-8250-4550-b9b6-7186cfd29640', 'ibrahimsulaimanabiodun@gmail.com', 1),
('8a9ee5c4-3c10-4023-921d-67c103568b5f', 'ongondoomondigeophrey@gmail.com', 1),
('8ac31ec6-23bc-4489-87ad-ed4940d8ac13', 'binthafavour@yahoo.com', 1),
('8b0ced98-5e09-4c55-955f-178da749a6f4', 'chukwuma.mgboji@unn.edu.ng', 1),
('8b37c33a-a02e-4595-a48b-f3cd9e047d7d', 'houssou09@yahoo.fr', 1),
('8b717341-b8b6-4d5b-b92e-f574c3457acc', 'olaniyanayinde@gmail.com', 1),
('8c412ac8-ba78-42f6-aec4-169b4fb039f2', 'hopemorison8@gmail.com', 1),
('8c599211-6c96-4770-8228-99c7e39032dd', '1538991676@qq.com', 1),
('8c663787-8178-411b-b54a-9d15db49c21e', 'nzeyinina98@yahoo.fr', 1),
('8cc40a68-b0d2-435d-b430-d163e5368fde', 'esomchukwuamos@gmail.com', 1),
('8cff30f3-effb-4e40-ae52-b977c7240f29', 'abubakarbest16@gmail.com', 1),
('8db02008-8da1-4a69-8202-b44555d0ecbc', 'ayeeshahussain96@gmail.com', 1),
('8e729fc7-c716-4524-9e06-83d9a3cff774', 'oladimejiolawunmiganiyat@gmail.com', 1),
('8ebb59d2-ca9d-4a2e-94d1-ec2a9f55c857', 'nanaakua795@outlook.com', 1),
('8f05be40-2dad-43b6-9fc0-ebf7dc6916f5', 'ahmadnahannu@gmail.com', 1),
('8f5d6276-8989-4783-94ac-8d523948a934', 'wP/YLeoGh06SEFLyBFOE81YHCBO56AtNHCyxxZUlTbA=', 1),
('8f88e2e1-f768-4ca6-b709-d48279c57565', 'ubulomsimeon@gmail.com', 1),
('8f9fc2eb-81d8-4103-8667-4e6ea899d001', 'Oluwatoadebowale@gmail.com', 1),
('8fb696cb-0a5e-4e01-be93-4508bd059e38', 'HBeWtZ/zqBjD2l7hbvy0guCimSLNEpYwUJZ2jQydlr0=', 1),
('8fcabb8f-048e-4d52-b07e-72282e4e606a', 'Rialovesart@icloud.com', 1),
('90921bc8-d64c-4928-a4b8-b741a142599d', 'otsibah92@gmail.com', 1),
('90a5ba9e-af10-43e7-a488-7bc519b63d4c', 'ebubechi047@gmail.com', 1),
('90a88425-be0a-48e0-b6b6-30a468974004', 'Marpet015@gmail.com', 1),
('9113550b-d34e-4c0e-ae9b-0c187e523176', 'ruthtobby88@gmail.com', 1),
('916b13f5-01c7-4b9f-a938-9443f68314b8', 'talphauthman@gmail.com', 1),
('91942295-8b39-4af6-a354-f6050bfc6988', 'lanrex2010@gmail.com', 1),
('91d9b970-e076-46e8-abc4-7e743f54057e', 'ima2040@outlook.com', 1),
('91df0ff1-347c-4f4a-9537-a4eb5442d3ce', 'traceyokumu19@gmail.com', 1),
('91fd9515-9369-4d0c-9521-f1b16458f5f4', 'ayugi.o@gmail.com', 1),
('9251be19-6886-4f5b-bc3d-4011d25d6b0b', 'fulgence.dione@hrbeu.edu.cn', 1),
('928e1503-a0c8-458a-b3c8-57d5de25f78c', 'aoesan@lautech.edu.ng', 1),
('92b58695-066e-4f98-80fe-d9c6897b6cd6', 'saheedraheem72@gmail.com', 1),
('930ee472-9c31-4283-b0e4-858530302f3a', 'suwidiado@gmi.com', 1),
('93664bbe-4fc0-4c25-baf3-38a37f0f00a9', 'wunijamaldeen@gmail.com', 1),
('9373ea73-2c92-4b7d-afb1-6df21eba172f', 'johnfelixipcr@gmail.com', 1),
('93f4f4d2-793f-4ab4-aff3-e7fda5f8a137', 'oladiojoshua@gmail.com', 1),
('93f52451-5808-4560-87b2-6f20a6afc328', 'namuhammad03@gmail.com', 1),
('93fbde3a-4222-4a8d-afa6-28714c3921d9', 'Adejumojoshua044@gmail.com', 1),
('9466d3ed-c0a0-450c-be8b-ac5c57a9183a', 'murtalamansurimam@gmail.com', 1),
('947780f0-3bc8-4b29-b6bc-073e8383a714', 'dennisochengo@nuaa.edu.cn', 1),
('94b3553d-2487-448d-9b1e-895f6c628757', 'beguabor@yahoo.com', 1),
('94dd3fca-b157-4195-8db3-c4fecd66f523', 'sandorarthur@yahoo.fr', 1),
('94e76824-a476-4836-8b38-c1a98362c0e8', 'hsherif761@gmail.com', 1),
('95305fb7-42d5-44c6-8ae6-d943916967b6', 'id.ekanem@yahoo.com', 1),
('954040ef-e619-40d1-8add-8b0a1b103de1', 'yousifabdalgadir3@gmail.com', 1),
('95c2270d-951c-4a2e-abd6-1f327c8b81cf', 'chisom.ogbuanya@unn.edu.ng', 1),
('95e51a2b-455c-42a3-bb3a-9b22cb7e0970', 'mushianat@gmail.com', 1),
('95f47866-2a82-439f-85b9-6aaa33879525', 'omondiwyckliffe14@gmail.com', 1),
('9628a035-9b07-49cd-a12f-5c89ac8470c8', 'ayubam103@gmail.com', 1),
('963d0089-3c00-4d07-80c1-5cd2ef082ae6', 'patrice123china1@gmail.com', 1),
('96843a78-f36a-472c-86a5-fe44cf1b4a8d', 'mohammedbakura13@gmail.com', 1),
('968ebcb2-f54c-4c09-bdef-fc1703176670', 'nnabuikechidiebere92@gmail.com', 1),
('9698477e-02ae-467c-9f22-a5d68d016cf1', 'ogunladejanet46@gmail.com', 1),
('9729c038-bb9c-49e3-a196-af990fdbcd80', 'gezahegn.abdissa@gmail.com', 1),
('97312f1e-a751-46c1-b5b1-a4c0147dd586', 'bolpaulontop@gmail.com', 1),
('979cc649-4920-4117-a5ec-0b5bf9996ee1', 'ogofaustin@gmail.com', 1),
('97c4b488-3581-4af1-98fa-17b5f349f68b', 'abbaauwalharuna33@gmail.com', 1),
('98476c5b-fd55-4a87-906e-875164204f89', 'abimbolaadesunloro12000@gmail.com', 1),
('985792c4-f999-4436-9b28-67263155b465', 'tituskamanda726@gmail.com', 1),
('9948da48-fc3c-420b-9272-f9af79b8cf06', 'ezekielhenneh@gmail.com', 1),
('9a5f6531-d0b8-4079-944d-d40bffccfe3b', 'eyorgri@yahoo.com', 1),
('9a920cf4-a0e2-4f62-bcdd-6bc285cea98d', 'sharonmanura@gmail.com', 1),
('9ab887fa-62ba-4347-b2a5-d5bd64434440', 'senatormao6@hrbeu.edu.cn', 1),
('9ad1e187-8035-442e-90c5-e53d11c2e093', 'ibrahimabubakarsadeeq2022@gmail.com', 1),
('9b5516d7-8632-4472-9c22-b4205a3f4cef', 'latjaylove1591@yahoo.com', 1),
('9b68ebab-32f5-46d3-9ee4-03aa3c3aad47', 'eng.m202091@yahoo.com', 1),
('9b99fad9-d461-4879-b15f-f9bb0a48275c', 'bemahorlandov@gmail.com', 1),
('9c109bff-9fcf-4062-8ab4-17f34e2ad32d', 'ehkhomokon@gmail.com', 1),
('9c26623e-36ef-4a0d-bbb8-8f35b9c5d714', 'triplet852002@gmail.com', 1),
('9c580882-466a-4bc8-8d43-1d0cb436a7c2', 'mvinord41@gmail.com', 1),
('9cc8af5d-7fd9-4ced-a6de-4310f1f976b1', 'janechebet2021@gmail.com', 1),
('9d026805-a7b9-4f40-89be-aa62d59188a4', 'Oluwafemitojo@gmail.com', 1),
('9d3185f8-1bb9-47ac-a75d-20f8bb25e626', 'abubakarabbasu00@gmail.com', 1),
('9d6fdaa4-9f5b-44a6-90fa-85915ebeb6bd', 'Adenleabraham@yahoo.com', 1),
('9daea6c8-7451-4d8e-a796-f2a9ce551878', 'nagahiribis@outlook.com', 1),
('9dc37a72-ea50-45ea-8888-ed64f61ebd39', 'Lambolaide2015@gmail.com', 1),
('9dc488d4-53fb-4cb4-a9d6-489ce0b2a943', 'gafarkarimou@yahoo.fr', 1),
('9e47e7f1-fb0e-4804-b84c-5d4f209c3193', 'kantyfayia@gmail.com', 1),
('9e8ab2ec-db79-427c-be56-9f6c891007ec', 'faithful0703@gmail.com', 1),
('9f26841a-a9c1-4eae-830f-4929b1eaae23', 'wP/YLeoGh06SEFLyBFOE81YHCBO56AtNHCyxxZUlTbA=', 1),
('9fcbb49c-deb9-4138-af94-44ab95ba0681', 'nnauwaoma@gmail.com', 1),
('9ffa638d-7493-4f92-8008-00fedf0538e6', 'butodos9262@gmail.com', 1),
('a00e8e7d-3797-4c15-be63-ec59dbb0f866', 'edie_atakpa@yahoo.com', 1),
('a0e30902-0ad3-4e21-9da0-609cb361974c', 'eniolaolade@gmail.com', 1),
('a0fc83f4-8de2-4621-8155-4cf11727d0b4', 'komolafe@zjnu.com', 1),
('a1369738-5f23-4820-980c-ce0a190bb21e', 'newtinaahforde@gmail.com', 1),
('a1672b69-c970-4e51-849a-25b8a2886d2b', 'ephremgg3@gmail.com', 1),
('a1696932-c265-4c92-b0b6-6259aad13227', 'stevezehassam@gmail.com', 1),
('a1cc3f9b-8118-4527-a116-6364da03bd36', 'Owoolagrace@gmail.com', 1),
('a31ba574-e221-4f38-af0f-34959c1f83ed', 'Gbojerinde@gmail.com', 1),
('a321308b-0365-453c-b31d-0bd29eb6b362', 'lionelmbanda@gmail.com', 1),
('a3575060-3b29-418e-9ef5-9e0c2637ecb4', 'boyesky@yahoo.com', 1),
('a38f33e9-03fc-43ce-aae1-dd9f02db3043', 'bakaresopefoluwa@gmail.com', 1),
('a39f7cd9-c20c-45ea-9b23-c692e374da8d', 'sabiuahmad381@gmail.com', 1),
('a45cc2c9-2ef1-4569-b3d6-01fce76c4920', 'odhiamboedwin2@gmail.com', 1),
('a47ceddf-171a-4922-9320-f170e802ec0f', 'toadefehinti@gmail.com', 1),
('a4d200f6-76ab-409c-a312-2e0d9bbedb24', 'uwihanganyesylvain26@gmail.com', 1),
('a4dc97c5-6456-4dd6-a47f-a9364d19bfd7', 'leye4wisdom@gmail.com', 1),
('a4e33b1d-5ec7-4c34-990a-755f56835954', 'bdkm.musa@gmail.com', 1),
('a4fa3656-3f13-4000-8ed6-25398ef63baf', 'abubangaje@yahoo.com', 1),
('a50d3b3b-257a-4f53-95c6-1790caf6cad2', 'grace.adambo@gmail.com', 1),
('a56c6b53-60a5-4af2-bcbd-f7dc02abf81d', 'Sanusimato@gmail.com', 1),
('a637e4e6-628a-45dc-a53d-479cd898c0c3', 'setheducationmail@yahoo.com', 1),
('a63cf04a-5898-47d0-954e-72bfa0fb76e0', 'frimpomaaafia@yahoo.com', 1),
('a642e47e-f26e-4c3b-bdfa-163e7f52172e', 'maxipriest26@yahoo.com', 1),
('a65971b5-8ec1-45c1-85f2-85ec467c4236', 'sbkosoko@gmail.com', 1),
('a6fa462e-1cd2-4426-b189-ac2d3ed3fc45', 'Phadeematu@gmail.com', 1),
('a760d816-d27e-4307-8906-ba49933c46da', 'Onyebuchukwupreciousc@gmail.com', 1),
('a80e0984-e697-4f45-96f6-8e0ae33e2fe6', 'olasehindekehinde44@gmail.com', 1),
('a8737842-b6a8-4909-b74d-659bea586906', 'jyksnex@gmail.com', 1),
('a8fc5ef8-34ae-4e2a-bd5e-258c4dbd8105', 'mahmudjilaniadam@gmail.com', 1),
('a922d48a-aced-4b5d-bcec-e61995e620a6', 'eneamaodey@yahoo.com', 1),
('a954eee0-c69d-4a25-b1ad-4af97496c1a9', 'aniefiokinyang@yahoo.com', 1),
('a9774de0-6557-4685-a261-d8c15dfe1b30', 'musbahukabirzangina@gmail.com', 1),
('a9cfe79c-5b3d-4e3d-a1c5-389ba1c42d11', 'nalukengeprecious2019@gmail.com', 1),
('a9fc139e-f02d-451c-a7e5-83aa8fe585fb', 'charles.okoye@unn.edu.ng', 1),
('aa08f3cb-6fc3-4c2c-a936-0489d6d063ab', 'danielraymond883@gmail.com', 1),
('aa59daf8-8650-41bc-81db-b719ceba0c16', 'contactegongegong@gmail.com', 1),
('aa98ecce-8e63-470e-8cca-295ce1d11749', 'vanessa.carpenter@hotmail.com', 1),
('aa9dd59e-f0d0-4837-b50e-78c0b21839c1', 'dagfPWzZwEnRaTy7l6XYbvllZ1Dpm5VQxwOz8XSJ0uxUQ=', 1),
('ab07e604-448f-4c8f-97b3-5409f36ee5b9', 'timitex92@gmail.com', 1),
('ab58ff5a-12dc-4e50-8ce1-c5a1efb25c8d', 'contehbrima30@gmail.com', 1),
('abcdb4f1-0dff-448e-ae49-d7344ee20b6a', 'Gambariijr@gmail.com', 1),
('ac2d0836-8685-4995-8f55-6d673b4f90a5', 'amudaak@gmail.com', 1),
('ac665b5a-9e4c-4c6f-a2b5-5a065b9a6764', 'fcfatherray2010@yahoo.co.uk', 1),
('aca3c23f-2e0b-4f9a-830f-a42f86d75310', 'shef.bash@gmail.com', 1),
('acb6bceb-a301-4d72-9675-12ca384479a9', 'Alhajiidriss123@gmail.com', 1),
('acbad241-6995-41a1-91c6-724704a39e68', 'V6IfKRLxiynEikk2SM8IYQ==', 1),
('acbca7af-07c6-4828-898f-516768bfc2f4', 'lanzoalkam@gmail.com', 1),
('ace6891f-6ff8-4f2b-b5b5-d4a03a21589f', 'jamilshuaib659@gmail.com', 1),
('acf0fc79-e90b-430c-8124-8cef283510a2', 'aminualiyu2179@gmail.com', 1),
('ad0b742b-b603-4e31-9128-08735ae4794f', 'sundaychibueze656@gmail.com', 1),
('ae4993b8-3817-454c-bf62-dbf5d75f8ed6', 'olusolaashiru@gmail.com', 1),
('ae95dac0-b964-493d-bf4d-5d430653d894', 'Richardugo10@gmail.com', 1),
('af23fd97-9716-43c7-80a2-d54335766565', 'domilaoyee@gmail.com', 1),
('af36e7c9-2f80-48eb-aeea-0248bb6c54ba', 'Edybass1506@gmail.com', 1),
('af7b4feb-b377-4562-adae-7942650ae036', 'czarjet@gmail.com', 1),
('b09f83bf-40d7-4716-8e73-bc4adb104509', 'John.Sadauki21@student.xjtlu.edu.cn', 1),
('b0ce85bc-d46b-4d2b-ba10-4acaa18f61d0', 'sulaimanfaisal08@gmail.com', 1),
('b0e52b69-242e-4890-8efc-d2cb5c20113e', 'shuaibu8280@gmail.com', 1),
('b11434eb-b7ba-4a7e-b62d-ddc3555f2732', 'mwangianselim@gmail.com', 1),
('b1ec3586-2d87-456e-81c0-95fd5c2abfb5', 'felixymotciccy@gmail.com', 1),
('b20a7510-42b1-455f-94a3-fdd0318817c4', 'ndebugrestephen07@gmail.com', 1),
('b234bd6e-7a90-4510-9f17-118cc919dd32', 'Panashemarshalfcs@gmail.com', 1),
('b25ba4e1-57c6-4b22-a421-3bcd5dd2a19e', 'sanikabirinuwa@gmail.com', 1),
('b2863faf-6eaf-4a3c-bddf-c6cc21fc0b1b', 'oeolaleye@gmail.com', 1),
('b32fd7d6-43ca-4933-ac41-f27bd3eaf181', 'Atyku1995@gmail.com', 1),
('b3431f10-7a80-4d74-b08e-ab469468dfd7', 'aimad07064@gmail.com', 1),
('b3513489-774e-4047-b81a-ac29837ae21b', 'madangalan@gmail.com', 1),
('b3620405-04bf-4856-8a80-5c2cd38c96b8', 'sohlandry@163.com', 1),
('b37c0c6f-13bb-4f61-8d22-30d25f636731', 'OOuM49dpyL4ekYpf37wX2Q==', 1),
('b43088df-f9a7-4c16-858f-a4b0f720fc39', 'wP/YLeoGh06SEFLyBFOE81YHCBO56AtNHCyxxZUlTbA=', 1),
('b4f619da-c095-4d44-a77b-d0cb368d4646', 'VZ26sojprI8fNaaoO6Okzw==', 1),
('b4fc90c2-a01b-4f7c-b4fb-db948647f466', 'demejnr@mails.ucas.ac.cn', 1),
('b52e220a-7fc4-4600-8b46-6a28477b57c4', 'mahamagifty72@gmail.com', 1),
('b57ae6f9-1ebb-41f8-a5a7-284cb43870bf', 'oluwagbenga44@gmail.com', 1),
('b5862013-f762-4d02-a8f1-11dcf3b6afc1', 'jamjameelerhmuhammadnasir@gmail.com', 1),
('b5e626e5-65e8-4f0d-aebe-d0ca054fa739', 'nouraldaim777@yahoo.com', 1),
('b653bea7-934d-468c-be0f-2d1dcfe75a02', 'azifideel@yahoo.com', 1),
('b6759c98-7c5c-40ef-baed-6ae635329dd1', 'askbalausman@gmail.com', 1),
('b6cd3e62-3787-4cbf-92b4-d0a4a7f86551', 'abdulsamadbashir2023@gmail.com', 1),
('b6e2476b-4ec0-4113-9056-dba98a74fcad', 'kaythwemoe611@gmail.com', 1),
('b7310eac-cd7e-4bab-afca-aa12732ed507', 'CIjFyACsTHAp/uaOSIjC3w==', 1),
('b73466c8-3ea0-4f37-8ff3-a2d8482106a2', 'aliyuamuinat@gmail.com', 1),
('b7d4658a-2484-4e75-8b1f-9cf8136955eb', 'felixaddo@hhu.edu.cn', 1),
('b864f402-3247-4df6-aaad-3584d3a1721b', 'ziyaddeen819@gmail.com', 1),
('b8f39dd6-bddf-4ae9-96cb-c0f340e0f627', 'HBeWtZ/zqBjD2l7hbvy0guCimSLNEpYwUJZ2jQydlr0=', 1),
('ba42c1cc-e40e-4338-a351-0645d8d02047', 'Idrisabubakar9061@gmail.com', 1),
('ba74231a-d56f-41b7-ad8c-3ca3f0f71e7e', 'aicha2diallo@gmail.com', 1),
('bb404841-6a0b-4065-a722-ee84bdccd768', 'raphaelizama29@gmail.com', 1),
('bb9b60be-fd37-4145-a1fc-b5c659a98ca3', 'iigwe@fudutdinma.edu.ng', 1),
('bbd0e671-b90e-4d86-994b-7aa8e4983afc', 'winniechepkirui86@gmail.com', 1),
('bc4eb74c-1f20-4013-ab8a-97259ad3ac00', 'mbuguisally2@gmail.com', 1),
('bc66906a-22e0-4ad6-bc3d-727192d3b736', 'etubijude@gmail.com', 1),
('bc832cce-dcf3-489f-bac8-cf522171f57a', 'abdulfatahbashir001@gmail.com', 1),
('bcf39e3c-f4f4-44b8-bab4-0e57d022faf1', 'armstrong4onomsky@yahoo.com', 1),
('bd189fcc-c866-4a1e-8f90-273c9e0c26db', 'abdelrazek.elnashar@cu.edu.eg', 1),
('bd255ce1-329d-4b0b-b81f-70e944708a75', 'olatunji171@gmail.com', 1),
('bd67bcf1-f93c-47b0-b25e-ae12a06a6d8f', 'sumailarahimatu2019@gmail.com', 1),
('bdf50d8c-4637-4455-96f7-1452a3295933', 'yusufutimothy10@gmail.com', 1),
('bea0839f-5a9b-41a4-952d-8763e233d0cd', 'enohjireh8@gmail.com', 1),
('bebb21a2-95d3-4e42-8d58-9f3f10ffbedf', 'Samchristuel@gmail.com', 1),
('bee51ba7-d35b-465d-b372-97141c4a01d2', 'Vtf7Z8BdI7+M/64LRaR/vbbGtoTxc9th1SuFzYVFif0=', 1),
('beed52a3-d602-4526-b0e6-f9766faca533', 'tiamiyu.bb@unilorin.edu.ng', 1),
('bf05e5af-506d-477c-a52e-db2e79318fd1', 'socratesdennis2001@gmail.com', 1),
('bfac143f-809e-4bbf-8faa-373b59a25879', 'mean_business51@yahoo.com', 1),
('bfc400a8-1366-4b84-9a47-c98d66821e4d', 'uY+rPiDjpVMScU4lhD2rlk6nCw+hWGv0EJIsrcJWmOY=', 1),
('c00193b4-017e-4343-af96-48d977ea2600', 'enya.jennifer46@gmail.com', 1),
('c00d37d7-9cca-4065-9b5d-3d2a23019abb', 'Aliyuaburimi123@gmail.com', 1),
('c039d8ce-957c-4ebd-89d4-47eea561fd69', 'matadda@zju.edu.cn', 1),
('c0f86565-d497-449f-a164-f28f31b84c09', 'marydolapo84@gmail.com', 1),
('c1089379-897c-434a-85db-62bdb822def4', 'omisope_babajide@yahoo.com', 1),
('c151166f-4ef3-4e9b-aac6-36f14f77b638', 'hsumah26@gmail.com', 1),
('c1541657-c0ab-40a6-96fd-9c2790045550', 'ikenna.umeugokwe.247983@unn.edu.ng', 1),
('c1555f55-cf99-4f72-8fd3-3b519269e42a', 'siyanbolaphebian@gmail.com', 1),
('c1685942-0690-476c-a9d5-6aebcf125f37', 'wP/YLeoGh06SEFLyBFOE81YHCBO56AtNHCyxxZUlTbA=', 1),
('c1c3f2dc-47ec-4182-957b-81e323c2d254', 'toyinfajuyi@gmail.com', 1),
('c1c450f6-1e00-4deb-9fcb-4147d23ca5fa', 'abioduntosin712@gmail.com', 1),
('c1d39458-778e-44f1-95b0-4e70f9eec90c', 'muemawat@gmail.com', 1),
('c2159791-9154-4120-bd0b-d947e78a2b22', 'maryokoro32@gmail.com', 1),
('c23864e0-7369-4be5-a927-94cac3ff71fd', 'Faithodiagozie29@outlook.com', 1),
('c2a91208-084d-49d6-9fab-e39a1b55a52d', 'israel.ohiemi@unn.edu.ng', 1),
('c3409af3-7d56-485e-8500-f7214c528f4b', 'teakomolafe@gmail.com', 1),
('c3706cae-a7e6-427e-923c-7e3068dda26b', 'HBeWtZ/zqBjD2l7hbvy0guCimSLNEpYwUJZ2jQydlr0=', 1),
('c4036f4a-abe0-497e-b939-b48fe803cdf2', 'dtrumps1234@gmail.com', 1),
('c480f11c-a390-43c9-b656-a9917f778bfa', 'anderalex803@gmail.com', 1),
('c4ce1676-e940-45ed-8c60-4830a46045f7', 'edidiongessien2@gmail.com', 1),
('c5af15e2-7357-4295-89b1-d729ff73dcff', 'ebidochike@gmail.com', 1),
('c6047788-0395-4d07-9543-8927763f5a86', 'chiboyonwubu@gmail.com', 1),
('c6a23065-0b0d-40aa-b1bb-a1616350fc2b', 'abdullahaleetakai@gmail.com', 1),
('c6f62743-2419-4132-bf3f-65dc46cc554c', 'hsabdullahi@outlook.com', 1),
('c77a6235-4b53-4cf0-ac3b-6ba78cd97c95', 'fjerubet19@gmail.com', 1),
('c7960f0c-5159-4b20-b93c-6030708c42bf', 'yomitaiwo2017@gmail.com', 1),
('c8005eea-e39b-43a9-9eb8-1e6510011e40', 'Zannahbabagana7@gmail.com', 1),
('c80c8553-22f2-45ee-b9eb-44bcbc66619c', 'Innocentekoro@gmail.com', 1),
('c8a1af5d-2c0f-4d99-bf44-2d4e99c277b9', 'olavicojo@gmail.com', 1),
('c8c02f22-f7ca-428b-8f0c-4a9b56cdfd71', 'muradali@mail.hfut.edu.cn', 1),
('c8e0ca8f-d8b9-4ff6-b3ca-3af8b3b1e8ae', 'Jmchinweike@gmail.com', 1),
('c8fa6b62-e4a3-42da-a52a-c9b1a37eb44d', 'afolayansteve2@gmail.com', 1),
('c901de31-f62c-4dae-8594-cb0f4516a154', 'oluwaseun4523@gmail.com', 1),
('ca011c92-02df-4352-bb8b-ba3360080728', 'dahiruhabibuwapzone@gmail.com', 1),
('ca41a4ba-5572-4f9c-b88d-93d77345e01c', 'asnwankwegu@hhu.edu.cn', 1),
('ca442620-4480-472b-a582-1843d63f8b12', 'theophilusaryee45@gmail.com', 1),
('ca6713de-bd0c-4721-a9d4-c5e24f10bcca', 'okusjp@yahoo.com', 1),
('ca77c892-cf3f-4bd1-9904-e5a9bedad71c', 'dagfPWzZwEnRaTy7l6XYbvllZ1Dpm5VQxwOz8/0uxUQ=', 1),
('ca9c3a5d-2743-4b84-a36c-19cede3ce110', 'radiatcoker@gmail.com', 1),
('cac21845-84d8-425b-b104-9f192b5a72cd', 'chinasavalerie@gmail.com', 1),
('cb28daba-dcb0-45b2-a6b9-89ac3154bc0a', 'Joseks256@gmail.com', 1),
('cb67e3b6-6f2b-49b9-8151-bc857b24143b', 'apekoseyisamuel@gmail.com', 1),
('cc3c5fc4-7024-4109-b948-c4a30fd4c452', 'martial.amou@yahoo.com', 1),
('cc716e3b-7476-433e-830a-38fc1eb656b1', 'Aliyumuhammadnig@yahoo.com', 1),
('ccbdbd68-ff6d-4665-8414-bf2873507c77', 'sulaimonidris61@gmail.com', 1),
('cd090645-a6dd-45ea-823f-4489161f9c57', 'sikabrice@hhu.edu.cn', 1),
('cd112541-5515-42f1-acc2-dcaef9bef37b', 'HBeWtZ/zqBjD2l7hbvy0guCimSLNEpYwUJZ2jQydlr0=', 1),
('cd14e566-7701-4cce-9202-f4bdcf16a2cb', 'toluomolafe21@gmail.com', 1),
('cd586ccd-5ec6-4523-9ed3-dbbfa58ef1cc', 'wP/YLeoGh06SEFLyBFOE81YHCBO56AtNHCyxxZUlTbA=', 1),
('cd7b6727-e4a9-4e67-ab52-7391c27760c4', 'dagfPWzZwEnRaTy7l6XYbvllZ1Dpm5VQxwOz8/0uxUQ=', 1),
('cd80d658-a06f-48ed-9f20-543519037d9b', 'johnodeh@yahoo.co.uk', 1),
('cd8b35a8-fe28-4622-a99e-dd0590b80f43', '5Y2IHFNFDbBu4JdIvClZxXHBeLGcyAlUcg1t08B3tXU=', 1),
('ce2c5732-f94e-4f35-a00f-d967eaa896c1', 'nurchkgkiazolu@gmail.com', 1),
('cee3b773-f205-4580-83b7-485f928998c6', 'omotoshomatthew706@gmail.com', 1),
('cf452c53-edff-4791-93eb-cf0064a57cc4', 'tolulopeblessing16@gmail.com', 1),
('cf5ea793-e8f0-4ff2-97b8-72b392e2630f', 'Shamsuddeens658@gmail.com', 1),
('cfb66619-e310-454b-b717-836b1cc64f90', 'estheromowumi297@gmail.com', 1),
('cff8e967-7f46-43c1-9f26-0f4bf11c1850', 'beestress63@gmail.com', 1),
('d00f3a86-4eb1-48c5-b80a-17795fb9a5c1', 'ahmadumarshehu030@gmail.com', 1),
('d02a97cc-80e0-4f15-bcfc-d7916485d6dd', 'muhammadubaidullah80@gmail.com', 1),
('d02bbf21-410c-48c0-a5f4-e9d8cdd00275', 'zodanwithney@gmail.com', 1),
('d0c6e60b-4b47-4f31-8d89-48912e1c0a33', 'oluwabunmicelestina@gmail.com', 1),
('d0ced88d-6f2f-464d-a505-c2bcfbef3001', 'saminuha13@gmail.com', 1),
('d15b0b41-1d27-4ef3-948d-2dcb9aa05b7b', 'orjichinonso94@gmail.com', 1),
('d23024b5-2df1-49bd-ba20-507617a81386', 'bbaye7373@my.swjtu.edu.cn', 1),
('d404f479-28bd-439d-bee9-72dd8e2478ab', 'Kbapisco2@gmail.com', 1),
('d4cf91cc-9c75-44e5-8579-1d6eeba17c70', 'yusufibray@gmail.com', 1),
('d56d6f23-29e5-4f53-8c24-d01a280ad3c0', 'X2oumli3xPNyz0DLP800Y7OCuivPA3HNXQyCFrBadvk=', 1),
('d5d2ca23-9422-4d12-a6f3-6b8acae4e83c', 'ahmadzhulkifl@gmail.com', 1),
('d5d88ae8-554d-4c99-b279-debc97cab80d', 'charityokafor07@yahoo.com', 1),
('d64e6562-a0e7-4608-aec4-9075cc332ee0', 'emmamidnite@hotmail.com', 1),
('d7235e8b-7d4a-40da-a18b-38cbe3887eb3', 'Ijeomaanoliefo@yahoo.com', 1);
INSERT INTO membersNewLetters (newsLettersEmailId, email, memberNewsStatus) VALUES
('d7a6d714-7e12-436c-9e92-c6c26d4749bd', 'Yungaeronaut@gmail.com', 1),
('d7d6b986-34ef-4ea2-af44-e3516e4bd0d5', 'amuhammadsanee@gmail.com', 1),
('d82c2d9b-84f2-412b-aac0-5ce2c5d2de39', 'ojovictor822@gmail.com', 1),
('d8889a24-b26e-4d75-8da1-a6cafe583065', 'zhichenglaojiang@yinzhan.net', 1),
('d8cf57c8-c4a4-414a-9b76-859008367e71', 'salegarba199@gmail.com', 1),
('d8e9a22f-329b-4acb-8366-e1d3cf11d81d', 'oluwaseun1995@gmail.com', 1),
('d8f6a128-cfee-4700-81c7-161a40f78b00', 'olawalejohn81@gmail.com', 1),
('d9066c1d-6956-44c9-b1cf-3ff631d12ec8', 'olupefe1311@gmail.com', 1),
('d9240fd9-1288-4eea-afc5-9fb1678ea3e5', 'b.a.barnieh@radi.ac.cn', 1),
('d95e786c-c002-4ed5-bfeb-1eec51740cf7', '1057334868@qq.com', 1),
('d97c4f11-551c-4b5c-9853-cf3a956acb3a', 'rickaraha@gmail.com', 1),
('d97eb9a6-1e5d-4628-ae1d-85dd80a85a82', 'muhammedaminjibril@gmail.com', 1),
('da586063-53ba-419c-9d29-05f4a6345e88', 'RhJQuLCGyOR6Mp4QBhFMtA==', 1),
('dac1d0d1-36a8-4340-984e-58ad8c9790b0', 'salihuumar100@gmail.com', 1),
('db4b9a87-4e43-49ba-9677-6c643e42534a', 'jeanclauderukundo4@gmail.com', 1),
('db647559-1b05-46bd-9f59-55324870594a', 'martinwoji@outlook.com', 1),
('db6a104b-419a-4f4b-ba21-9f860a680fd0', 'nurahussaini10@gmail.com', 1),
('db7daf5c-d242-4370-8552-e26d28c98227', 'mdakano@yahoo.com', 1),
('dba3bdcf-6dfe-4917-ab0d-1582bdcd0dc1', 'armelle.belibi@gmail.com', 1),
('dbcc5511-a68b-4146-81cf-2ec37dea98ce', 'bassey_ap44@outlook.com', 1),
('dc562b82-e0f5-47da-a010-c68a9a3aa763', 'a.olounlade@gmail.com', 1),
('dcc658d8-b282-4f5b-bb36-c69c0c96454a', 'isaacyemi@yahoo.com', 1),
('dcfa9f0e-7b27-4821-ab20-6bbadee59e80', 'arnaudanouba@gmail.com', 1),
('dd121e81-d1c4-4e9c-bae2-e75357887163', 'Opeyemi.Akinrinade@yahoo.co.uk', 1),
('dd1dbc7f-7ee7-4267-814f-60940c00179f', 'bigahfb2019@yahoo.com', 1),
('ddfdc61e-30d2-4a2f-bd48-3826bd057d4b', 'ogunsoludamilola093@gmail.com', 1),
('de2b58d2-fdd5-44bb-b5b9-773fd33db4b7', 'usamatuizango@gmail.com', 1),
('de5ea260-8478-461e-83de-109dfcf0aed5', 'kanuunisa2@gmail.com', 1),
('de85cd09-0d67-437d-a99c-de02d4cee0e8', 'Godspower.bello-onaghise@uniben.edu', 1),
('deedb592-715e-48b9-8e5d-e40ae2c34457', 'maryamalee206@gmail.com', 1),
('df6f5b79-1128-4eaa-b103-b83e46f9820e', 'akinyeleoluwatosin32@gmail.com', 1),
('dffe6b2e-1986-439d-8271-cbf3cc71b38b', 'education2214@gmail.com', 1),
('e095b62f-f950-470c-8a17-7c387efb809e', 'yahayaabdullahijabir679@gmail.com', 1),
('e0b3fa3c-234b-4168-8331-48ae263e0605', '1463399429@qq.com', 1),
('e0ddefd5-7a84-4ad5-85b6-bdb3bd19882e', 'a.alahmair@live.ca', 1),
('e0e626cf-7a92-4973-b5f1-4f60cbaf2944', 'lijiajiaoda@163.com', 1),
('e10b6361-118d-4b6f-9190-cb5a26cc3744', 'fagbemija@gmail.com', 1),
('e122bd12-48c4-4877-a1d5-30b19532585c', 'mimihrt94@gmail.com', 1),
('e15bbf19-6c3f-4d71-9407-bc619517f8fa', '1578408174@qq.com', 1),
('e1997034-38a5-4d73-bd19-d3a770048dc8', 'abdulfatahadam740@gmail.com', 1),
('e1e91e66-7cb9-4eed-828a-eb394deb74fa', 'Unlimiteddivinefavour@gmail.com', 1),
('e1fa49b7-b467-4612-999e-c61f64e8867d', 'sabur2017jamb@gmail.com', 1),
('e22e5666-9e61-4b73-95ed-3b31286480e2', 'abdulhadikabiryakasai@gmail.com', 1),
('e23ec5af-f766-46de-a478-b3cd8900e818', 'njumbiut@yahoo.com', 1),
('e2e29b7e-24a5-44f6-a57c-e32ba45ad0fe', 'oluwabiyitosin@yahoo.com', 1),
('e368ba09-097f-436a-8be8-f05a5a628833', '736816639@qq.com', 1),
('e3dba041-dc33-4c02-bdbf-b1904ab4758d', 'alikromah.amk@outlook.com', 1),
('e4288cab-b155-4778-940a-0d688b3cd281', 'psindarihora@gmail.com', 1),
('e42ce8c4-a23a-4c35-be7d-17b73f22b236', 'nkohjackson@gmail.com', 1),
('e470899a-c2fb-4cca-8d9a-502d805c1ece', 'stkolloe000@gmail.com', 1),
('e47225d0-80ae-4783-a4f0-1873f48b31ab', 'TUVaDRLJUx1PRB/8k0sDsA==', 1),
('e4965cfa-7c40-4f5f-92e9-53641b22f8af', 'yahayamahama448@yahoo.com', 1),
('e4a19e17-dfd3-484e-a673-d263d068448a', 'isDylRiOFLI+5FQCjfNfsenBrXbmQc6Lf499ZFuB9Vo=', 1),
('e5267053-be06-4ca8-b2cd-9feb59311a70', 'moaidoo113@gmail.com', 1),
('e5409cea-3f61-4ab3-a88d-110eb138f951', 'aparaoluwarotimi@gmail.com', 1),
('e5739934-942d-4b3c-a0e8-fe1d22cb0c66', 'irkargbo@njala.edu.sl', 1),
('e5d6e85c-3c09-4662-b924-513c4e462fed', 'tosmics@gmail.com', 1),
('e6866282-8b3f-467c-ae94-1906f8fee630', 'eucharia.okoro@unn.edu.ng', 1),
('e6d627d4-6386-4021-aa05-65b90fce3454', 'Dapyd@yahoo.com', 1),
('e764c551-720f-4e92-afae-1b770237270d', 'oladapotitlayo0660@gmail.com', 1),
('e7a677f7-491b-4895-be0a-f868849b2171', 'xXik5sbTnd59ZAGy7ELwMg==', 1),
('e7ced7fd-81e7-40f8-a64f-10113b5d29d5', 'ivandro.lopes@gmail.com', 1),
('e7ea66be-644e-4dfb-afaa-b6b71b5f85f4', 'pettymwas@yahoo.com', 1),
('e8048222-2f46-4dc0-ac3e-60cbe23097e4', 'ochege.fu@yahoo.com', 1),
('e90d7f91-8179-46dd-b5ac-9ad506429121', 'sanishuaibuabubakar@gmail.com', 1),
('e9856cf2-a233-4199-9e8e-db5c55fcf951', 'alimokofi@yahoo.com', 1),
('ea997551-fac6-4711-a531-6b3f05f8501f', 'UApunxcU19S4w8dRsjFScJ9JhoJ+OPUkAK+INFDZgZU=', 1),
('eab1436b-8e51-4891-a580-d9e3667bb948', 'lydiahwanjiku62@gmail.com', 1),
('eab3f681-4b37-4938-858d-ae5bce4921df', 'alicewanguin@gmail.com', 1),
('eb102d34-ab46-427d-819c-cd835df8179e', 'uvesofh@gnail.com', 1),
('eb6fbfd5-82ab-4737-869e-fc5dc42a56da', 'benjaminmanirakiza50@gmail.com', 1),
('ebbba703-7292-4b40-8e1c-ad7e4bff2480', 'abd.elazeim@hotmail.com', 1),
('ebdda5f2-6535-497d-8be0-5cdfe7d67405', 'ishaqmuhammadusman1@gmail.com', 1),
('ec6b39e5-90ac-4189-8fc2-f7b5adbb0812', 'yakubumuhd54@gmail.com', 1),
('ec72817a-6544-4d46-8c27-d6ea9878b37a', 'qbdulkhaliqhaasdan@gmail.com', 1),
('ec7a9f41-811a-489b-aebc-24934ff7b1b6', 'Buharigenaral383@gmail.com', 1),
('ec8959ba-89c8-4d3b-a8bb-a89b64082079', 'adekolatoyin545@gmail.com', 1),
('ece1557b-508c-4b92-ba5f-80c85ec68572', 'tobanet4love@gmail.com', 1),
('ecece919-bedc-490f-8101-59d842787705', 'adaugomary1999@gmail.com', 1),
('ed69f476-ecc6-4315-a13c-f8c54689876c', 'chukwumanz999@gmail.com', 1),
('ee218808-59e9-401b-bc02-7b53978d9d67', 'muhammadunfagge@yahoo.com', 1),
('ee351d6e-93a8-4664-be72-dac1f53b1d96', 'tobore2ng@gmail.com', 1),
('ee837748-f8e5-4cf8-b6c7-5b997b994802', 'Judstella@gmail.com', 1),
('eea2d279-ea22-48ad-b1c6-1b10e9729939', 'khaleedyahaya4@gmail.com', 1),
('eedc0d7b-10b3-472f-98c6-3d6d1ba12bfd', 'tourefatoumata11@yahoo.com', 1),
('ef9deca3-73cc-4a3a-956e-12247c7b671c', 'tizhetimothy@gmail.com', 1),
('f00c05d2-822f-4cef-a01e-51eb402e5ed0', 'stabdulkadir@gmail.com', 1),
('f013e367-2004-4876-826c-c081c76790a2', 'Onwugbuforgeorge@gmail.com', 1),
('f087620a-9546-410a-a505-e4c6de6e5446', 'agyengo44@gmail.com', 1),
('f0cda881-bfaf-49e1-a6e8-a524e221d877', 'addo9900@gmail.com', 1),
('f1a9393a-64be-4876-8d13-c498f1020894', 'mkala@wbgcas.cn', 1),
('f1bd8744-1cd4-4f3d-8ac5-6a736b48ffe3', 'Oladipodeyeye@gmail.com', 1),
('f1f6fb1e-c9a8-496d-b048-80cfbcc0a3b4', 'olalekan@webmail.hzau.edu.cn', 1),
('f239d736-6939-426d-be1f-6c66a2e95ddb', 'teddyexcel@gmail.com', 1),
('f23d2cc8-5a69-4f3c-ab8f-6658d58e4fc3', 'dagfPWzZwEnRaTy7l6XYbvllZ1Dpm5VQxwOz8/0uxUQ=', 1),
('f2624261-b46c-4673-b830-f4bf52dc643e', 'benomang673@gmail.com', 1),
('f26a3912-17d4-44c8-a871-e2bc4ebdb193', 'ogbu106@gmail.com', 1),
('f2abed3d-c36a-4712-8aa0-6e1f32b1d76f', 'vincentokelo@gmagmail.com', 1),
('f2b35e25-5ccc-4653-848c-6cec2826fedb', 'conhommy@yahoo.com', 1),
('f3486221-a926-4547-a3b7-baf1805f0938', 'mnabdulwahab99@gmail.com', 1),
('f3a0273d-e6c1-4ce9-bbf2-5b570428de5a', 'tuAcJf4qdMa0OzeYVP3Mew==', 1),
('f49ab0d1-9eab-443c-91c3-311090b8a7ab', 'oluwaseunologun@yahoo.com', 1),
('f525b5b5-4107-4bcb-a52d-985243f4a57a', 'adeleyeadeshakin@gmail.com', 1),
('f5426b69-0e3d-4947-ae76-d38ca830f6b6', 'wealthdappa234@gmail.com', 1),
('f5456dd1-b8d7-422d-ad9b-fc6ffd4ed82b', 'emmnauel.okeke@unn.edu.ng', 1),
('f7214e22-ed67-4d11-bf70-3e9463ec7f71', 'Kevinazeuda@yaogoo.fr', 1),
('f726c99a-ab77-4ef6-8d95-2220e86d2e5b', 'uchyjoy@gmail.com', 1),
('f7de668e-0099-4af2-9056-5b89c07f6884', 'md9795162@gmail.com', 1),
('f7df19f7-1c57-424c-8a26-7d6c474fcaa2', 'abdurrahmansaniyahaya@gmail.com', 1),
('f801250d-11be-4990-87ed-01c41dbc9a09', 'mahamady56@hotmail.fr', 1),
('f8aa037d-fd11-4bb6-970f-0155c2512f30', 'RCgMSxExjZYx/45orlcfKFdn8IAtH1qidf/FScLWzpw=', 1),
('f8c2200a-3684-4b4c-92d8-40a4eb35f094', 'odiilaoshi@qq.com', 1),
('f965d256-785b-4399-938f-a8c0f5d9a571', 'osotuyioluwatobi@gmail.com', 1),
('f9807e2e-a483-45ed-96ca-f1a0da5a3e70', 'ettamirelle@gmail.com', 1),
('f9928353-5d4f-4b6f-9ce8-2649ead6920a', 'rmnongya@yahoo.com', 1),
('fa4e6348-8de7-400b-8b2c-c661f3c4b7e5', 'isiyakumusa48@gmail.com', 1),
('fb7b45a9-c0dd-4d0a-92a7-a4867bc22412', '3066546793@qq.com', 1),
('fbc4e9e3-f289-41d5-820a-7c0a38a5477c', 'edemumofriday@gmail.com', 1),
('fca9da45-1e1a-4b29-8c15-04755cb1adaa', 'jamesnwagba@gmail.com', 1),
('fcd99fd9-4a11-400d-8845-e963745b3c53', 'Obichiealex@gmail.com', 1),
('fd1eceb3-dcf3-44f3-a755-7883707efe2f', 'Auwalsanifago1@gmail.com', 1),
('fe12fe5c-1c71-4ccc-bf51-a365ad5c5794', 'GyfaXFCpvjL5fWiVObfZHXbEz6kRV7fYHQlXci6jcTg=', 1),
('fe3cca67-0d1b-4aa7-865b-13ec4958caeb', 'tanuibrian@outlook.com', 1),
('fe835a99-3cf6-46a3-ad3e-922a7ec13999', 'alheribalavanessa@gmail.com', 1),
('fea1080b-b508-427e-9aaa-9950566f2b3a', 'taiworosemary49@gmail.com', 1),
('ff0837cd-c9d8-4a25-b913-274bd0ffb4a4', 'isahmuhammadbashir@gmail.com', 1),
('ff2e3932-bc54-42a0-87a5-63a1a0732198', 'shephrah.ogungbesan@gmail.com', 1),
('ffa70b1e-87d4-4458-ad1e-634b88b4d95c', 'f.rickenkendima.k@gmail.com', 1),
('ffd6cf02-ddac-4071-8eaf-67c22c89d952', 'spacejacob@rocketmail.com', 1),
('fff42da6-255d-4a98-bd46-27edbd67839c', 'samueludennaka@gmail.com', 1);