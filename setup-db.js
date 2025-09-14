#!/usr/bin/env node

/**
 * Database Setup Script
 *
 * This script helps you set up the database for the Career Counselor Chat app.
 * Make sure you have your .env.local file configured before running this.
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Career Counselor Chat - Database Setup\n');

// Check if .env.local exists
const envPath = path.join(__dirname, '.env.local');
if (!fs.existsSync(envPath)) {
  console.log('❌ .env.local file not found!');
  console.log('📝 Please create a .env.local file with your database URL and API keys.');
  console.log('📖 Check the README.md for setup instructions.\n');
  process.exit(1);
}

console.log('✅ Found .env.local file');

// Check if DATABASE_URL is set
const envContent = fs.readFileSync(envPath, 'utf8');
if (!envContent.includes('DATABASE_URL=')) {
  console.log('❌ DATABASE_URL not found in .env.local!');
  console.log('📝 Please add your Supabase database URL to .env.local\n');
  process.exit(1);
}

console.log('✅ Database URL configured');

try {
  console.log('\n📦 Generating database migrations...');
  execSync('npx drizzle-kit generate', { stdio: 'inherit' });

  console.log('\n🚀 Applying migrations to database...');
  execSync('npx drizzle-kit push', { stdio: 'inherit' });

  console.log('\n✅ Database setup complete!');
  console.log('🎉 Your Career Counselor Chat app is ready to run!\n');
  console.log('To start the development server:');
  console.log('  npm run dev');
  console.log('\nThen visit: http://localhost:3001');

} catch (error) {
  console.error('\n❌ Database setup failed!');
  console.error('Please check your database connection and try again.');
  console.error('\nError details:', error.message);
  process.exit(1);
}
