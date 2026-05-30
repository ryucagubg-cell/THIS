import { ChatMessage } from '../types';

/**
 * Parses raw WhatsApp export TXT content into ChatMessage array.
 * Supports multiple layouts, e.g.:
 * - "2/24/23, 12:35 PM - Sv Agista: Mel, tadi kamu pulang..."
 * - "2/24/23, 12.35 PM - Sv Agista: Mel, tadi..."
 * - "[2/24/23, 12.35 AM] Sv Agista: ..."
 */
export function parseWhatsAppChat(text: string): ChatMessage[] {
  const lines = text.split(/\r?\n/);
  const messages: ChatMessage[] = [];
  
  // Regular expr to capture:
  // Group 1: Date & Time
  // Group 2: Sender name
  // Group 3: Message body
  // Example matches: "2/24/23, 12:35 PM - Sv Agista: ..." or "2/24/23, 12.35 PM - Sv Agista: ..."
  // Covers Indonesian dots like "12.35 PM" as well as standard "12:35 PM" and various dashes
  const standardPattern = /^\[?(\d{1,2}\/\d{1,2}\/\d{2,4},?\s+\d{1,2}[:.]\d{2}(?:\s?[APMapm] ?[Mmp]?)?)\]?\s*(?:-|\s)\s*([^:]+):\s*(.*)$/;

  let currentMessage: ChatMessage | null = null;

  for (let line of lines) {
    line = line.trim();
    if (!line) continue;

    // Check if it matches a new message header
    const match = line.match(standardPattern);
    if (match) {
      // Save prior message
      if (currentMessage) {
        messages.push(currentMessage);
      }

      const dateTimeStr = match[1].replace(/ /g, ' '); // Clean thin spaces
      const datePart = dateTimeStr.split(',')[0].trim();
      const timePart = dateTimeStr.split(',')[1]?.trim() || '';
      const sender = match[2].trim();
      const body = match[3].trim();

      // Check if it's a system message that should be ignored
      if (
        sender.toLowerCase().includes('messages and calls') || 
        sender.toLowerCase().includes('end-to-end encrypted') ||
        body.toLowerCase().includes('security code changed') ||
        body.toLowerCase().includes('was deleted')
      ) {
        currentMessage = null;
        continue;
      }

      const isMedia = body.includes('<Media omitted>') || 
                      body.includes('<Media ditiadakan>') || 
                      body.toLowerCase().includes('media omitted') || 
                      body.includes('<Media tidak disertakan>');

      currentMessage = {
        id: Math.random().toString(36).substring(2, 9),
        date: datePart,
        time: timePart,
        timestamp: parseToISO(datePart, timePart),
        sender,
        message: body,
        isMedia
      };
    } else {
      // It might be a continuation of the previous message
      if (currentMessage) {
        currentMessage.message += '\n' + line;
      }
    }
  }

  // Push last message
  if (currentMessage) {
    messages.push(currentMessage);
  }

  return messages;
}

function parseToISO(dateStr: string, timeStr: string): string {
  try {
    const dateParts = dateStr.split('/');
    if (dateParts.length !== 3) return new Date().toISOString();
    
    let month = parseInt(dateParts[0]);
    let day = parseInt(dateParts[1]);
    let year = parseInt(dateParts[2]);
    if (year < 100) {
      year += 2000; // fix 2-digit years
    }

    // Clean AM/PM
    let hour = 12;
    let minute = 0;
    const cleanTime = timeStr.replace(/ /g, ' ').toUpperCase();
    const matches = cleanTime.match(/(\d{1,2})[:.](\d{2})\s*(AM|PM)?/);
    if (matches) {
      hour = parseInt(matches[1]);
      minute = parseInt(matches[2]);
      const ampm = matches[3];
      if (ampm === 'PM' && hour < 12) hour += 12;
      if (ampm === 'AM' && hour === 12) hour = 0;
    }

    const date = new Date(year, month - 1, day, hour, minute);
    return date.toISOString();
  } catch (e) {
    return new Date().toISOString();
  }
}
