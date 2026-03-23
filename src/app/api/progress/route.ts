import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const DB_FILE = path.join(process.cwd(), 'progress.csv');

// Initialize the CSV file if it doesn't exist
function initDb() {
  if (!fs.existsSync(DB_FILE)) {
    let content = 'day,completed\n';
    for (let i = 1; i <= 12; i++) {
      content += `${i},false\n`;
    }
    fs.writeFileSync(DB_FILE, content, 'utf8');
  }
}

// Helper to read the DB
function readDb() {
  initDb();
  const fileContent = fs.readFileSync(DB_FILE, 'utf8');
  const lines = fileContent.trim().split('\n');
  const progress: Record<number, boolean> = {};
  
  // Skip header
  for (let i = 1; i < lines.length; i++) {
    const [day, completed] = lines[i].split(',');
    if (day && completed) {
      progress[parseInt(day, 10)] = completed === 'true';
    }
  }
  return progress;
}

// Helper to write to DB
function writeDb(progress: Record<number, boolean>) {
  let content = 'day,completed\n';
  for (let i = 1; i <= 12; i++) {
    content += `${i},${progress[i] ? 'true' : 'false'}\n`;
  }
  fs.writeFileSync(DB_FILE, content, 'utf8');
}

export async function GET() {
  try {
    const progress = readDb();
    return NextResponse.json(progress);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to read progress' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { day, completed } = await request.json();
    
    if (typeof day !== 'number' || typeof completed !== 'boolean') {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    const progress = readDb();
    progress[day] = completed;
    writeDb(progress);

    return NextResponse.json(progress);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update progress' }, { status: 500 });
  }
}
