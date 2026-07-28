#!/usr/bin/env node
/**
 * Best-effort resume PDF -> draft JSON importer.
 *
 * Usage:
 *   npm run import-resume -- path/to/resume.pdf
 *   npm run import-resume            (defaults to the PDF in ../resources)
 *
 * What it does:
 *   Extracts text from the PDF and splits it into the resume's sections
 *   (Education, Summary, Relevant Coursework, Technical Skills,
 *   Experience, Projects), producing scripts/imported-resume.json.
 *
 * What it deliberately does NOT do:
 *   Touch src/data/resume.js. PDF text extraction flattens layout, so a
 *   line like "Nittany Motorsports State College, PA" has no reliable
 *   way to know where the company name ends and the city begins. Rather
 *   than guess and silently produce a wrong split, experience/project
 *   entries are emitted with a combined `heading` string for you to
 *   split by hand. Bullets and dates, which ARE unambiguous in the
 *   extracted text, are parsed automatically.
 *
 * Always diff imported-resume.json against src/data/resume.js and copy
 * over only what you want — this is a drafting aid, not a sync tool.
 */

import { PDFParse } from 'pdf-parse';
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT_PATH = path.join(__dirname, 'imported-resume.json');
const RESOURCES_DIR = path.join(__dirname, '..', '..', 'resources');

const MONTHS =
  'January|February|March|April|May|June|July|August|September|October|November|December';
const DATE_RANGE_RE = new RegExp(
  `(${MONTHS}) \\d{4}\\s*[–-]\\s*(${MONTHS}) \\d{4}`
);
const SINGLE_DATE_RE = new RegExp(`(${MONTHS}) \\d{4}`);

const SECTION_HEADERS = [
  'Education',
  'Summary',
  'Relevant Coursework',
  'Technical Skills',
  'Experience',
  'Projects',
];

async function resolveInputPath() {
  const arg = process.argv[2];
  if (arg) return path.resolve(arg);

  const files = await readdir(RESOURCES_DIR).catch(() => []);
  const pdf = files.find((f) => f.toLowerCase().endsWith('.pdf'));
  if (!pdf) {
    throw new Error(
      `No PDF given and none found in ${RESOURCES_DIR}. ` +
        'Usage: npm run import-resume -- path/to/resume.pdf'
    );
  }
  return path.join(RESOURCES_DIR, pdf);
}

/** Split the full extracted text into { Header: "body text" } chunks. */
function splitIntoSections(text) {
  const cleaned = text
    .split('\n')
    .filter((line) => !/^--\s*\d+ of \d+\s*--$/.test(line.trim()))
    .join('\n');

  const headerPattern = new RegExp(
    `^(${SECTION_HEADERS.join('|')})\\s*$`,
    'gmi'
  );
  const sections = { preamble: '' };
  let lastHeader = 'preamble';
  let lastIndex = 0;
  let match;

  while ((match = headerPattern.exec(cleaned))) {
    sections[lastHeader] = cleaned.slice(lastIndex, match.index).trim();
    lastHeader = match[1];
    lastIndex = headerPattern.lastIndex;
  }
  sections[lastHeader] = cleaned.slice(lastIndex).trim();
  return sections;
}

function parseContact(preamble) {
  const firstLine = preamble.split('\n')[0] ?? '';
  const email = firstLine.match(/[\w.+-]+@[\w-]+\.[\w.-]+/)?.[0] ?? null;
  const phone = firstLine.match(/\d{3}[-.\s]\d{3}[-.\s]\d{4}/)?.[0] ?? null;

  // Header is "Name<phone> | email | <icon> | <icon> | City, ST (note)".
  // Icon glyphs don't extract as meaningful text, so only name/location
  // (the first and last pipe-separated segments) are usable.
  const segments = firstLine.split('|').map((s) => s.trim());
  const name = segments[0]?.replace(phone ?? '', '').trim();
  const locationSegment = segments[segments.length - 1] ?? '';
  const openToRelocation = /open to relocation/i.test(locationSegment);
  const location = locationSegment.replace(/\(.*?\)/, '').trim();

  return { name, email, phone, location, openToRelocation };
}

function parseCoursework(text) {
  return text
    .split('|')
    .map((s) => s.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

function parseSkillLine(text, label) {
  // Non-greedy up to the next "Word(s):" label line, or end of text.
  const re = new RegExp(`${label}:\\s*(.+?)(?:\\n[A-Z][a-zA-Z ]+:|$)`, 's');
  const match = text.match(re);
  if (!match) return [];
  return match[1]
    .replace(/\s+/g, ' ')
    .replace(/\.$/, '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseSkills(text) {
  return {
    languages: parseSkillLine(text, 'Languages'),
    tools: parseSkillLine(text, 'Dev Tools'),
    protocols: parseSkillLine(text, 'Protocols'),
  };
}

/** Merge bullet lines: a line starting with "• " begins a bullet, any
 *  other line is a wrapped continuation of the previous bullet. */
function mergeBullets(lines) {
  const bullets = [];
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.startsWith('•')) {
      bullets.push(line.replace(/^•\s*/, ''));
    } else if (bullets.length) {
      bullets[bullets.length - 1] += ' ' + line;
    }
  }
  return bullets.map((b) => b.replace(/\s+/g, ' ').trim());
}

function parseExperience(text) {
  const lines = text.split('\n');
  const entries = [];
  let current = null;

  for (const line of lines) {
    const headerMatch = line.match(new RegExp(`^(.*?)\\s+(${DATE_RANGE_RE.source})$`));
    if (headerMatch) {
      if (current) entries.push(current);
      current = {
        role: headerMatch[1].trim(),
        start: headerMatch[2].split(/[–-]/)[0].trim(),
        end: headerMatch[2].split(/[–-]/)[1].trim(),
        companyLocationLine: null,
        bulletLines: [],
      };
      continue;
    }
    if (!current) continue;
    if (current.companyLocationLine === null && !line.trim().startsWith('•')) {
      current.companyLocationLine = line.trim();
    } else {
      current.bulletLines.push(line);
    }
  }
  if (current) entries.push(current);

  return entries.map((e) => ({
    role: e.role,
    start: e.start,
    end: e.end,
    // Ambiguous to split automatically — see file header comment.
    companyLocationLine: e.companyLocationLine,
    bullets: mergeBullets(e.bulletLines),
  }));
}

function parseProjects(text) {
  const lines = text.split('\n');
  const headerRe = new RegExp(
    `^(.+?)\\s*\\|\\s*(.+?)\\s*§?\\s*(${DATE_RANGE_RE.source}|${SINGLE_DATE_RE.source})$`
  );
  const entries = [];
  let current = null;

  for (const line of lines) {
    const headerMatch = line.match(headerRe);
    if (headerMatch) {
      if (current) entries.push(current);
      const dateRange = headerMatch[3];
      const parts = dateRange.split(/[–-]/).map((s) => s.trim());
      current = {
        title: headerMatch[1].trim(),
        stack: headerMatch[2].split(',').map((s) => s.trim()),
        start: parts[0],
        end: parts[1] ?? parts[0],
        bulletLines: [],
      };
      continue;
    }
    if (current) current.bulletLines.push(line);
  }
  if (current) entries.push(current);

  return entries.map((e) => ({
    title: e.title,
    stack: e.stack,
    start: e.start,
    end: e.end,
    bullets: mergeBullets(e.bulletLines),
  }));
}

async function main() {
  const inputPath = await resolveInputPath();
  console.log(`Reading ${inputPath}`);

  const data = await readFile(inputPath);
  const parser = new PDFParse({ data });
  const { text } = await parser.getText();
  await parser.destroy();

  const sections = splitIntoSections(text);
  const draft = {
    contact: parseContact(sections.preamble ?? ''),
    education: (sections.Education ?? '').trim(),
    summary: (sections.Summary ?? '').replace(/\s+/g, ' ').trim(),
    coursework: parseCoursework(sections['Relevant Coursework'] ?? ''),
    skills: parseSkills(sections['Technical Skills'] ?? ''),
    experience: parseExperience(sections.Experience ?? ''),
    projects: parseProjects(sections.Projects ?? ''),
  };

  await writeFile(OUTPUT_PATH, JSON.stringify(draft, null, 2));
  console.log(`Wrote draft to ${OUTPUT_PATH}`);
  console.log(
    `Found ${draft.experience.length} experience entries and ` +
      `${draft.projects.length} projects. Review the draft, then copy ` +
      'whatever changed into src/data/resume.js by hand — see that ' +
      "file's top comment and the README for the field shapes."
  );
}

main().catch((err) => {
  console.error('Import failed:', err.message);
  process.exitCode = 1;
});
