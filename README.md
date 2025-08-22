# ⚙️ Modular Node.js REST API (MVC Architecture)

A scalable, secure, and modular RESTful API built from scratch using Node.js. It supports pluggable databases (MySQL by default), Redis caching, JWT-based authentication, configurable output formats (JSON/XML), structured logs, error toggles, and professional routing with Docker support.

---

## 📁 Folder Structure


```
.──
  ├── cli/
  ├── app.js                  # Main application entry
  ├── bootstrap/              # Bootstrapping and auto-loading logic
  ├── config/                 # Environment and application configs
  ├── controllers/            # Business logic layer (MVC)
  ├── core/                   # Core base classes and services (DB, Redis, Cache, etc.)
  ├── docs/                   # Swagger/OpenAPI setup
  ├── middlewares/            # Express middlewares (error handling, auth, etc.)
  ├── models/                 # Database models (DAO layer)
  ├── routes/                 # API endpoints (separated per module)
  ├── _tests_/                  # Unit & integration tests (Jest)
  ├── logs/
  ├── utils/
  ├── .env                    # Environment variables
  ├── Dockerfile              # Docker build file
  ├── docker-compose.yml      # For local container orchestration
  └── README.md
```


## 🚀 Features

✅ MVC structure (Controllers, Models, Views)

✅ Adapter-based Database layer (default: MySQL, extensible to Cassandra, Oracle, MongoDB, etc.)

✅ Redis caching with TTL support and data freshness detection

✅ BaseModel chaining for queries (e.g., `.transactionQuery().commit()`)

✅ Configurable logs and error display

✅ JWT-based secure endpoints

✅ Pretty URLs with RESTful methods: `GET`, `POST`, `PUT`, `PATCH`, `DELETE`

✅ Output format toggle: `JSON` (default), `XML`

✅ Swagger API documentation at `/docs`

✅ Dockerized for production

---

## ⚙️ Configuration

Edit `.env`:

```env
APP_NAME=NodeJS_MVC_API
PORT=3000
NODE_ENV=development

DB_TYPE=mysql
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=your_database

REDIS_URL=redis://localhost:6379

JWT_SECRET=your_jwt_secret
JWT_EXPIRY=1d

ENABLE_LOGS=true
SHOW_ERRORS=true

🐳 Docker (Dev Environment)

# Build & run containers
docker-compose up --build

# Open: http://localhost:3000
# Swagger: http://localhost:3000/docs

📦 Installation (Local)

git clone https://github.com/your-username/modular-node-api.git
cd modular-node-api

# Install dependencies
npm install

# Create .env from sample
cp .env.example .env

# Start app
npm start

🧪 Testing

npm test

🔐 Authentication (JWT)

Use /auth/login to receive a token:

Request:

{
  "email": "test@example.com",
  "password": "yourpassword"
}

Response:

{
  "token": "your.jwt.token"
}

Use in header:

Authorization: Bearer your.jwt.token

🔄 Redis Caching

All data fetching uses Redis before querying the database. TTL and data freshness checks are enabled.
🔁 Example BaseModel Chaining

await UserModel
  .transactionQuery('INSERT INTO users (name) VALUES (?)', ['John'])
  .transactionQuery('UPDATE counters SET total = total + 1')
  .commit();

📘 API Documentation (Swagger)

Visit:
📚 http://localhost:3000/docs

All endpoints are documented using Swagger annotations inside route files and controllers.
📦 Supported Output Formats

Default: application/json
You can add Accept: application/xml in the header for XML responses (where supported).
📂 Extending to New Databases

To support another database:

    Create an adapter inside core/database/adapters/YourDbAdapter.js

    Extend DatabaseAdapter and implement required methods

    Set DB_TYPE=yourdb in .env

✏️ License

MIT © 2025 Your Name
🙌 Contributions

Feel free to open issues or PRs for improvements and suggestions.


---

# 🚀 High-Scale Node.js API with RabbitMQ, MySQL, Kubernetes, Helm & Observability

This is a production-ready, modular Node.js MVC API integrated with **RabbitMQ**, **MySQL**, **Prometheus/Grafana**, **DLQs**, **Kubernetes Autoscaling**, and a full **Helm chart** for deployment.  
It’s built to handle **up to 10 million concurrent requests** via async processing and horizontal scaling.

---

## 📂 Project Structure

myapp/
├── charts/ # Helm chart for deployment
│ └── myapp/
├── cli/ # CLI tools (e.g., DLQ cleanup)
├── config/ # Environment and RabbitMQ config
├── core/ # Core services: RabbitMQ, alerting, metrics
├── controllers/ # API business logic controllers
├── jobs/ # RabbitMQ consumers and DLQ handlers
├── models/ # MySQL models (Product, Wallet, Transaction)
├── scripts/ # Load test and chaos scripts
├── .github/workflows/ # GitHub Actions CI/CD pipeline
├── index.js # App entrypoint
├── Dockerfile # For containerization
└── README.md


---

## ⚙️ Features

- 🧠 **MVC Pattern** (Models, Controllers)
- 🪝 **RabbitMQ** with:
  - Quorum queues
  - Lazy queues for memory efficiency
  - Prioritized delivery
  - Retry mechanism with backoff
  - Per-model DLQ (Dead Letter Queues)
- 🛢️ **MySQL** using `mysql2` & async queries
- 🧪 **Cron-based consumer jobs**
- 📈 **Prometheus** metrics & **Grafana** dashboards
- 📬 **Slack/email alerts** for DLQ events
- 📦 **Docker & Kubernetes** deployment
- 🎛️ **Helm chart** + HPA support
- 🔁 **Retry logic** & DLQ reprocessing CLI
- 🧹 **DLQ Cleaner CLI**

---

## 🚀 Quick Start (Local Dev)

```bash
# Clone the repo
git clone https://github.com/your-org/myapp.git
cd myapp

# Install dependencies
npm install

# Start MySQL (you can use Docker if needed)
docker run --name mysql -e MYSQL_ROOT_PASSWORD=root -e MYSQL_DATABASE=myapp -p 3306:3306 -d mysql

# Run the app
npm run dev

🐇 RabbitMQ Configuration

Set in config/app.config.js:

rabbit: {
  url: 'amqp://localhost',
  prefetch_count: 500,
  max_retries: 5,
  retry_delays_ms: [1000, 5000, 15000, 30000, 60000],
  queues: {
    product: {
      main: 'mainQueue.product',
      retry: 'mainQueue.product.retry',
      dlq: 'mainQueue.product.dlq'
    },
    transaction: {
      main: 'mainQueue.transaction',
      retry: 'mainQueue.transaction.retry',
      dlq: 'mainQueue.transaction.dlq'
    },
    wallet: {
      main: 'mainQueue.wallet',
      retry: 'mainQueue.wallet.retry',
      dlq: 'mainQueue.wallet.dlq'
    }
  }
}

Each queue has:

    main: for normal processing

    retry: for failed messages with backoff

    dlq: for messages exceeding retry limits

🧠 API Controllers

Each controller (e.g., ProductController) handles HTTP logic and uses models:

// controllers/ProductController.js
exports.create = async (req, res) => {
  await ProductModel.create(req.body);
  res.status(201).json({ status: 'ok' });
};

🧬 Models (MySQL + RabbitMQ Dispatch)

Each model supports direct execution or async dispatch via RabbitMQ:

// models/ProductModel.js
const rabbit = require('../core/RabbitMQService');

exports.create = async (data) => {
  if (useRabbit) {
    await rabbit.sendMessage('product', data);
  } else {
    await insertProductToDb(data);
  }
};

exports.process = async (data) => {
  // MySQL insert logic
};

🕵️‍♂️ Consumers

Handled via cron jobs that run every 5 seconds:

// jobs/RabbitConsumerJob.js
await rabbit.consumeMessages('product', ProductModel.process);

🧼 DLQ Reprocessing & Cleaning

# Reprocess all DLQ messages
node cli/dlq-cleaner.js --reprocess

# Purge DLQ entirely
node cli/dlq-cleaner.js --purge

📊 Observability

    Prometheus scrapes /metrics endpoint

    Grafana dashboard (import JSON from monitoring/grafana/)

    Alerts when DLQ queue length > threshold

🔁 Retry Mechanism

    Auto-retries failed messages (up to 5 times)

    Exponential backoff configured via retry_delays_ms

    Once limit is hit → message goes to DLQ

    DLQ alerts + reprocessing CLI provided

🚨 DLQ Alerts

    Configurable Slack or email notifications

    Alert when new messages land in DLQ

    Metrics pushed via /metrics endpoint:

rabbitmq_dlq_queue_length{name="mainQueue.product.dlq"}

🧪 Chaos Testing

Send malformed data to test DLQ system:

node scripts/chaos_test_send_invalid_transactions.js

🐳 Docker

FROM node:18
WORKDIR /usr/src/app
COPY . .
RUN npm install
EXPOSE 3000
CMD [ "node", "index.js" ]

Build and run:

docker build -t myapp .
docker run -p 3000:3000 myapp

☸️ Kubernetes + Helm

# Build and push image
docker build -t myregistry/myapp .
docker push myregistry/myapp

# Deploy with Helm
helm upgrade --install myapp ./charts/myapp

Auto-scaling:

# charts/myapp/templates/hpa-consumer.yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
...

🧪 GitHub Actions CI/CD

.github/workflows/deploy.yaml

- name: Build and Push Docker Image
- name: Deploy via Helm

✅ Scaling to 10M Concurrent Requests

To support 10M concurrency:

    Deploy with K8s autoscaler + HPA

    Enable RabbitMQ lazy queues (offload to disk under load)

    Use quorum queues for consistency and durability

    Offload DB writes via consumers

    Use prefetch_count wisely (e.g., 100–500 per pod)

    Tune RabbitMQ connection pool (1 per pod ideal)

    Enable Prometheus to track queue build-up

    Use DLQ & alerting for graceful failure

🧰 Commands Cheatsheet

npm run dev                             # Start app in dev
node jobs/RabbitConsumerJob.js          # Start consumer
node jobs/DLQConsumerJob.js             # Start DLQ handler
node cli/dlq-cleaner.js --purge         # Purge DLQ
helm install myapp ./charts/            # Deploy to K8s

👥 Contributing

    Fork the repo

    Create a new branch

    Write your code

    PR to main

📄 License

MIT — use freely.


---

If you want, I can also generate:

✅ Example **badge header** (build passing, docker version, license, etc.)  
✅ Example **PrometheusRule** YAML snippet → so DLQ alerts show up in **Grafana/Alertmanager**  
✅ Example **Grafana dashboard JSON** → ready to import  

Would you like me to generate these extras so you can include them in this `README.md`?  
Just reply: **Yes, add badges + PrometheusRule + Grafana dashboard** → I will provide it.  
That way your repo will look **100% polished & production-ready** 🚀. Want it? ✅

#DB QUERY
Absolutely! Here's a **complete, detailed README.md-style documentation** for your `BaseModel.js`, formatted for GitHub and written to be **educational, thorough, and extendable**:

````markdown
# BaseModel.js

`BaseModel` is a **generic database abstraction layer** for Node.js, providing **query building, caching, transactions, and CRUD operations**. It is designed to be **extendable**, allowing developers to create application-specific models while keeping database interactions clean, efficient, and secure.

---

## Table of Contents

- [Installation](#installation)
- [Dependencies](#dependencies)
- [Overview](#overview)
- [Constructor](#constructor)
- [Query Builder Methods](#query-builder-methods)
  - [select(columns)](#selectcolumns)
  - [distinct(columns)](#distinctcolumns)
  - [count(column, alias)](#countcolumn-alias)
  - [table(name)](#tablename)
  - [where(condition, params)](#wherecondition-params)
  - [orWhere(condition, params)](#orwherecondition-params)
  - [whereIn(field, values)](#whereinfield-values)
  - [whereNotIn(field, values)](#wherenotinfield-values)
  - [join(type, table, condition)](#jointype-table-condition)
  - [groupBy(fields)](#groupbyfields)
  - [having(condition, params)](#havingcondition-params)
  - [orderBy(field, dir)](#orderbyfield-dir)
  - [limit(n)](#limitn)
- [Query Execution Methods](#query-execution-methods)
  - [get(cacheKey, isCache, ttl)](#getcachekey-iscache-ttl)
  - [first(cacheKey, isCache, ttl)](#firstcachekey-iscache-ttl)
  - [pluck(column, cacheKey, isCache, ttl)](#pluckcolumn-cachekey-iscache-ttl)
  - [exists(cacheKey, isCache, ttl)](#existscachekey-iscache-ttl)
- [CRUD Operations](#crud-operations)
  - [insert(table, data)](#inserttable-data)
  - [update(table, data, condition, params)](#updatetable-data-condition-params)
  - [delete(table, condition, params)](#deletetable-condition-params)
  - [raw(sql, params)](#rawsql-params)
  - [increment(table, field, value, condition, params)](#incrementtable-field-value-condition-params)
  - [decrement(table, field, value, condition, params)](#decrementtable-field-value-condition-params)
- [Utility Methods](#utility-methods)
  - [firstOrCreate(table, whereData, createData)](#firstorcreatetable-wheredata-createdata)
  - [updateOrInsert(table, whereData, updateData)](#updateorinserttable-wheredata-updatedata)
- [Transaction Support](#transaction-support)
  - [transactionQuery(sql, params)](#transactionquerysql-params)
  - [commit()](#commit)
  - [insertTransactionData(payload)](#inserttransactiondatapayload)
  - [updateTransactionData(payload)](#updatetransactiondatapayload)
- [Extending BaseModel](#extending-basemodel)
- [Examples](#examples)
- [Error Handling](#error-handling)

---

## Installation

```bash
# Clone your repository and install dependencies
git clone <repo-url>
npm install
````

---

## Dependencies

* `BaseDatabase` – Handles DB connections and query execution.
* `RedisService` – Optional caching layer.
* `Logger` – Logs errors and events.
* `config` – Configuration options, including caching activation and TTL.

---

## Overview

`BaseModel` provides:

* **Chainable query builder methods** for SELECT, WHERE, JOIN, GROUP BY, HAVING, ORDER BY, LIMIT.
* **CRUD operations**: insert, update, delete, raw queries.
* **Transaction support**: batch inserts/updates with commit/rollback.
* **Caching** via Redis.
* **Utility methods** for common patterns like `firstOrCreate` and `updateOrInsert`.

It is designed for **extendability** and **production-ready usage**.

---

## Constructor

```js
constructor() {
  this.db = new BaseDatabase();
  this.queryString = '';
  this.queryParams = [];
}
```

* Initializes the database connection handler.
* Sets up query string and parameters for prepared statements.

---

## Query Builder Methods

### `select(columns)`

```js
select(['id', 'name'])
```

* Columns default to `['*']`.
* Joins array of columns into SQL `SELECT` clause.
* Chainable.

### `distinct(columns)`

```js
distinct(['email'])
```

* Similar to `select()` but ensures unique rows.

### `count(column, alias)`

```js
count('id', 'total')
```

* Builds `SELECT COUNT(column) AS alias` query.

### `table(name)`

```js
table('users')
```

* Appends `FROM table_name` to query.
* Autofills `SELECT *` if no prior SELECT.

### `where(condition, params)`

```js
where('status = ?', ['active'])
```

* Adds WHERE clause with parameter binding.
* Prevents SQL injection.
* Chainable.

### `orWhere(condition, params)`

```js
orWhere('role = ?', ['admin'])
```

* Adds OR condition in WHERE clause.

### `whereIn(field, values)`

```js
whereIn('id', [1, 2, 3])
```

* Generates `WHERE field IN (?, ?, ?)` with placeholders.
* Skips query modification if `values` is empty.

### `whereNotIn(field, values)`

```js
whereNotIn('id', [4, 5, 6])
```

* Generates `WHERE field NOT IN (?, ?, ?)`.

### `join(type, table, condition)`

```js
join('LEFT', 'orders', 'users.id = orders.user_id')
```

* Type can be `INNER`, `LEFT`, `RIGHT`.
* Appends JOIN clause.

### `groupBy(fields)`

```js
groupBy(['status'])
```

* Adds GROUP BY clause.

### `having(condition, params)`

```js
having('COUNT(id) > ?', [1])
```

* Adds HAVING clause after GROUP BY.

### `orderBy(field, dir)`

```js
orderBy('created_at', 'DESC')
```

* Adds ORDER BY clause.

### `limit(n)`

```js
limit(10)
```

* Adds LIMIT clause to SQL query.

---

## Query Execution Methods

### `get(cacheKey, isCache, ttl)`

```js
get('users_cache', true, 300)
```

* Executes query.
* Returns cached results if enabled.
* Uses Redis TTL in seconds.
* Returns array of results or error object.

### `first(cacheKey, isCache, ttl)`

```js
first('user_1')
```

* Retrieves first row only.
* Internally calls `.limit(1).get()`.

### `pluck(column, cacheKey, isCache, ttl)`

```js
pluck('id')
```

* Returns array of values for a single column.
* Example: `[1, 2, 3]`.

### `exists(cacheKey, isCache, ttl)`

```js
exists('user_exists')
```

* Returns `true` if query returns at least one record.

---

## CRUD Operations

### `insert(table, data)`

```js
insert('users', { name: 'Alice', email: 'alice@test.com' })
```

* Inserts data into table using prepared statements.

### `update(table, data, condition, params)`

```js
update('users', { name: 'Bob' }, 'id = ?', [1])
```

* Updates matching rows.

### `delete(table, condition, params)`

```js
delete('users', 'id = ?', [1])
```

* Deletes matching rows.

### `raw(sql, params)`

```js
raw('SELECT * FROM users WHERE id = ?', [1])
```

* Executes raw SQL queries.

### `increment(table, field, value, condition, params)`

```js
increment('users', 'login_count', 1, 'id = ?', [1])
```

* Atomically increases numeric field.

### `decrement(table, field, value, condition, params)`

```js
decrement('users', 'login_count', 1, 'id = ?', [1])
```

* Atomically decreases numeric field.

---

## Utility Methods

### `firstOrCreate(table, whereData, createData)`

```js
firstOrCreate('users', { email: 'test@test.com' }, { name: 'Test' })
```

* Returns first matching record or inserts a new one.

### `updateOrInsert(table, whereData, updateData)`

```js
updateOrInsert('users', { email: 'test@test.com' }, { name: 'Updated Name' })
```

* Updates existing record or inserts if not found.

---

## Transaction Support

### `transactionQuery(sql, params)`

* Queues SQL queries for a transaction.

### `commit()`

* Executes queued queries.
* Rolls back on error.
* Closes DB connection.

### `insertTransactionData(payload)`

```js
await insertTransactionData([
  { table: 'users', data: { name: 'Alice', email: 'alice@test.com' } },
  { table: 'profiles', data: { user_id: 1, bio: 'Hello' } }
])
```

* Performs batch inserts atomically.

### `updateTransactionData(payload)`

```js
await updateTransactionData([
  { table: 'users', data: { name: 'Bob' }, condition: 'id = ?', params: [1] }
])
```

* Performs batch updates atomically.

---

## Extending BaseModel

```js
class UserModel extends BaseModel {
  constructor() {
    super();
  }

  async getActiveUsers() {
    return this.select(['id', 'name'])
      .table('users')
      .where('status = ?', ['active'])
      .get();
  }
}
```

* Extend for domain-specific queries.
* Add custom methods while keeping all BaseModel functionality.

---

## Examples

```js
const model = new BaseModel();

// Chain queries
const activeUsers = await model
  .select(['id', 'name'])
  .table('users')
  .where('status = ?', ['active'])
  .orderBy('created_at', 'DESC')
  .limit(10)
  .get();

// Insert and get ID
const insertResult = await model.insert('users', { name: 'Alice' });

// Transaction example
await model.insertTransactionData([
  { table: 'users', data: { name: 'Alice' } },
  { table: 'profiles', data: { user_id: 1, bio: 'Hello' } }
]);
```

---

## Error Handling

* All methods catch errors and log via `Logger.error`.
* Standardized return format:

```js
{
  errorStatus: false,
  message: "Error description",
  data: [err]
}
```

* Ensures consistent handling for application logic.

---

## License

MIT © \[Your Name]

```

---

This README:

- Explains **every method**, parameter, and return type.
- Includes **examples**, **transactions**, and **extension usage**.
- Uses **GitHub Markdown syntax** for headings, code blocks, and tables of content.
- Suitable for developers to **read, extend, and use safely**.

---

I can also create **diagram visuals** for query building, caching, and transactions to embed in this README for maximum clarity.  

Do you want me to create those diagrams too?
```

