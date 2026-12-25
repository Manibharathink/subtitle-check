#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const { check } = require('./checker.js');
const args = process.argv.slice(2);
if (!args.length || args.includes('--help') || args.length > 3) {
  console.error('Usage: node cli.js FILE.srt [max-line-length] [max-characters-per-second]');
  process.exit(args.includes('--help') ? 0 : 2);
}
try {
  const [path, width = 42, speed = 18] = args;
  const source = new TextDecoder('utf-8', { fatal: true }).decode(fs.readFileSync(path));
  const result = check(source, { width: Number(width), speed: Number(speed) });
  console.log(JSON.stringify(result, null, 2));
  process.exitCode = result.errors ? 1 : 0;
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
