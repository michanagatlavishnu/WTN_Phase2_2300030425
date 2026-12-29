const fs = require('fs');
const path = require('path');
const os = require('os');
const students = require('./students');

console.log('===== NODE.JS MODULES DEMO =====');

// 1. OS Module

console.log('\n1. OS Module');
console.log('Operating System:', os.platform());
console.log('Architecture:', os.arch());
console.log('Node Version:', process.version);

// 2. Custom Module

console.log('\n2. Custom Module');
console.log('Total Students:', students.length);

// 3. Buffer

console.log('\n3. Buffer Example');

const buffer = Buffer.from('Welcome to Node.js');

console.log('Buffer Data:', buffer);
console.log('Decoded Text:', buffer.toString());

// 4. File System

console.log('\n4. File System Example');

const filePath = path.join(
  __dirname,
  'student-data.txt'
);

fs.writeFileSync(
  filePath,
  'Student ID: 101\n' +
  'Student Name: Vishnu\n' +
  'Department: CSE\n' +
  'Marks: 85\n'
);

console.log('File created successfully');

const content = fs.readFileSync(
  filePath,
  'utf8'
);

console.log('File Content:\n' + content);

// 5. Streams

console.log('\n5. Stream Example');

const readStream = fs.createReadStream(
  filePath,
  { encoding: 'utf8' }
);

readStream.on('data', chunk => {
  console.log('Stream Data:\n' + chunk);
});

readStream.on('end', () => {
  console.log('Stream reading completed');
  console.log('\nAll Node.js examples completed');
});

readStream.on('error', error => {
  console.error('Stream Error:', error.message);
});