const swaggerJSDoc = require('swagger-jsdoc');
const path = require('path');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Hitek Financials Ltd - API Documentation',
      version: '1.0.0',
      description: 'RESTful API for Hitek Financials Ltd. This documentation is auto-generated from inline comments using OpenAPI 3.0 specification.',
      contact: {
        name: 'Hitek Dev Team',
        email: 'dev@hitekfinancials.com',
        url: 'https://hitekfinancials.com'
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000/api',
        description: 'Local development server'
      },
      {
        url: 'https://api.hitekfinancials.com/v1',
        description: 'Production server'
      }
    ],
    tags: [
      { name: 'User', description: 'Operations related to user authentication and profile' },
      { name: 'Admin', description: 'Administrative functionalities' },
      { name: 'OTP', description: 'One-time password and account recovery' }
    ],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }
      },
      schemas: {
        RegisterUser: {
          type: 'object',
          required: ['username', 'emailAddress', 'password', 'accountType'],
          properties: {
            username: { type: 'string' },
            emailAddress: { type: 'string', format: 'email' },
            password: { type: 'string', format: 'password' },
            accountType: { type: 'string', enum: ['user', 'admin'] }
          }
        },
        LoginUser: {
          type: 'object',
          required: ['emailAddress', 'password'],
          properties: {
            emailAddress: { type: 'string', format: 'email' },
            password: { type: 'string', format: 'password' }
          }
        },
        ChangePassword: {
          type: 'object',
          required: ['oldPassword', 'newPassword'],
          properties: {
            oldPassword: { type: 'string' },
            newPassword: { type: 'string' }
          }
        },
        ApiResponse: {
          type: 'object',
          properties: {
            status: { type: 'integer' },
            message: { type: 'string' },
            data: { type: 'object' }
          }
        }
      }
    },
    security: [{ bearerAuth: [] }]
  },
  apis: [
    // Use absolute or relative paths, ensure all relevant code is included
    path.join(__dirname, '../app.js'),
    path.join(__dirname, '../routes/**/*.js'),
    path.join(__dirname, '../middlewares/**/*.js'),
    path.join(__dirname, '../controllers/**/*.js'),
    path.join(__dirname, '../bootstrap/**/*.js'),
    path.join(__dirname, '../models/**/*.js'),
    path.join(__dirname, '../config/**/*.js'),
    path.join(__dirname, '../core/**/*.js'),
    path.join(__dirname, '../utils/**/*.js'),

    // If using TypeScript, you can add:
    // path.join(__dirname, '../**/*.ts'),
  ]
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = swaggerSpec;
