#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const readline = require('readline');
const BaseDatabase = require('../core/base/BaseDatabase');
const config = require('../config/config');

const args = process.argv.slice(2);
const forceFlag = args.includes('--force') || args.includes('--yes');
const fileArg = args.find(arg => arg.endsWith('.sql')) || null;
const skippedFilePath = path.resolve(__dirname, 'skipped-statements.log');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function prompt(question) {
  return new Promise(resolve => rl.question(question, resolve));
}

function removeSqlComments(content) {
  return content
    .replace(/--.*$/gm, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\r\n/g, '\n');
}

function splitStatements(sqlContent) {
  const cleaned = removeSqlComments(sqlContent);
  return cleaned
    .split(/;\s*\n/)
    .map(stmt => stmt.trim())
    .filter(Boolean);
}

function extractTableName(sql) {
  const match = sql.match(/create\s+table\s+[`"]?([a-zA-Z0-9_]+)[`"]?/i);
  return match ? match[1] : null;
}

async function main() {
  console.log('\n=== 🛠️  Database Setup CLI ===\n');

  if (process.env.NODE_ENV === 'production' && forceFlag) {
    console.error('❌ ERROR: Force mode is disabled in production for safety.');
    process.exit(1);
  }

  const dbNameInput = await prompt(`Enter database name [${config.db.database}]: `);
  const dbName = dbNameInput.trim() || config.db.database;

  console.log(`\n🔧 Using database: ${dbName}`);
  if (forceFlag) console.log('⚠️  FORCE mode enabled: tables will be truncated before recreating.\n');

  const db = new BaseDatabase();
  db.db.config.database = null; // clear initial database for creation

  try {
    const sqlDir = __dirname;
    let sqlFiles = [];

    if (fileArg) {
      sqlFiles = [path.resolve(sqlDir, fileArg)];
    } else {
      sqlFiles = fs
        .readdirSync(sqlDir)
        .filter(file => file.endsWith('.sql'))
        .sort()
        .map(file => path.resolve(sqlDir, file));
    }

    if (sqlFiles.length === 0) {
      console.error('❌ No .sql files found to execute.');
      process.exit(1);
    }

    let statements = [];
    for (const sqlPath of sqlFiles) {
      const content = fs.readFileSync(sqlPath, 'utf8');
      statements = statements.concat(splitStatements(content));
    }

    const skippedStatements = [];

    await db.connect();

    // ✅ Create database if not exists
    await db.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;`);
    console.log(`✅ Database '${dbName}' ensured.`);

    await db.disconnect();

    db.db.config.database = dbName;
    await db.connect();

    for (const sql of statements) {
      const lowerSql = sql.toLowerCase();
      const isCreateTable = lowerSql.startsWith('create table');
      const isInsert = lowerSql.startsWith('insert into');

      try {
        if (isCreateTable) {
          const tableName = extractTableName(sql);
          if (!tableName) throw new Error('Table name could not be extracted');

          const [rows] = await db.query(
            `SELECT COUNT(*) AS count FROM information_schema.tables WHERE table_schema = ? AND table_name = ?`,
            [dbName, tableName]
          );

          const exists = Array.isArray(rows) && rows[0]?.count > 0;

          if (exists && forceFlag) {
            try {
              console.log(`🧹 Truncating table '${tableName}'...`);
              await db.query(`TRUNCATE TABLE \`${tableName}\`;`);
            } catch (err) {
              console.warn(`⚠️  Failed to truncate table '${tableName}': ${err.message}`);
              skippedStatements.push(`-- ERROR: ${err.message}\n-- While truncating table ${tableName}`);
              continue;
            }
          } else if (exists && !forceFlag) {
            const msg = `⛔ Table '${tableName}' already exists. Use --force to truncate and recreate.`;
            skippedStatements.push(`-- SKIPPED: ${msg}\n${sql}`);
            console.warn(msg);
            continue;
          }

          await db.query(sql);
          console.log(`✅ Created table '${tableName}'`);
        } else {
          await db.query(sql);
          console.log(`✅ Executed: ${sql.slice(0, 60).replace(/\n/g, ' ')}...`);
        }
      } catch (err) {
        const msg = err.message.toLowerCase();

        if (
          msg.includes('already exists') ||
          msg.includes('duplicate entry') ||
          msg.includes('multiple primary key defined') ||
          msg.includes('query was empty')
        ) {
          skippedStatements.push(`-- ERROR: ${err.message}\n${sql}`);
          console.warn(`⚠️  Skipped due to known error: ${err.message}`);
          continue;
        }

        skippedStatements.push(`-- ERROR: ${err.message}\n${sql}`);
        console.error(`❌ Error executing SQL: ${err.message}`);
      }
    }

    if (skippedStatements.length > 0) {
      fs.writeFileSync(skippedFilePath, skippedStatements.join('\n\n') + '\n');
      console.warn(`\n⚠️  Skipped or errored SQL written to: ${skippedFilePath}`);
    }

    console.log('\n🎉 All done! Database and SQL setup complete.\n');

  } catch (err) {
    console.error('\n❌ Error:', err.message);
  } finally {
    await db.disconnect();
    rl.close();
  }
}

main();
