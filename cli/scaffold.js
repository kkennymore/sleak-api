/**
 * how to use it by running the below commands
 * node ./cli/scaffold.js model Dashboard
 * node cli/scaffold.js model User
 * node cli/scaffold.js controller User
 * node cli/scaffold.js route User
 */
const fs = require('fs');
const path = require('path');

const templates = {
  model: name => `
const BaseModel = require('../core/BaseModel');
class ${name} extends BaseModel {
  constructor() {
    super('${name.toLowerCase()}s');
  }
}
module.exports = ${name};
`.trim(),

  controller: name => `
class ${name}Controller {
  static async index(req, res) {
    res.apiResponse({ message: "${name} index" });
  }
}
module.exports = ${name}Controller;
`.trim(),

  route: name => `
const express = require('express');
const router = express.Router();
const ${name}Controller = require('../src/controllers/${name}Controller');

router.get('/', ${name}Controller.index);

module.exports = app => {
  app.use('/api/${name.toLowerCase()}', router);
};
`.trim(),
};

const type = process.argv[2];
const name = process.argv[3];

if (!type || !name || !templates[type]) {
  console.error('Usage: node scaffold.js [model|controller|route] Name');
  process.exit(1);
}

const dirs = {
  model: 'models',
  controller: 'controllers',
  route: 'routes'
};

const file = path.join(__dirname, '..', dirs[type], `${name}${type === 'route' ? '' : type.charAt(0).toUpperCase() + type.slice(1)}.js`);

fs.writeFileSync(file, templates[type](name));
console.log(`${type} ${name} created at ${file}`);
