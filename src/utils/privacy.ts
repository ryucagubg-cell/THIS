import { ChatMessage } from '../types';

/**
 * Anonymizes chat messages based on privacy settings.
 * If privacyMode is active:
 * - User's original sender name (like "Melfiano", "melfano", "fajarmelfiano") becomes "Aku" or a custom name.
 * - Gista's original sender name (like "Sv Agista", "Gista") becomes "Dia" or "Gista".
 * It also masks phone numbers or precise emails if found.
 */
export function anonymizeMessages(
  messages: ChatMessage[],
  privacyActive: boolean,
  selfNameReplacement: string = "Aku",
  partnerNameReplacement: string = "Dia"
): ChatMessage[] {
  return messages.map((msg) => {
    let sender = msg.sender;
    let text = msg.message;

    if (privacyActive) {
      const isSelf = isMelfiano(msg.sender);
      sender = isSelf ? selfNameReplacement : partnerNameReplacement;

      // Mask references to names inside the text
      text = maskNamesInText(text, selfNameReplacement, partnerNameReplacement);
    }

    // Always mask precise phone numbers or email addresses
    text = maskSensitiveInfo(text);

    return {
      ...msg,
      sender,
      message: text
    };
  });
}

export function isMelfiano(sender: string): boolean {
  const name = sender.toLowerCase();
  return name.includes('melfi') || name.includes('fajar') || name.includes('fajarmelfiano') || name.includes('melfano');
}

export function isGista(sender: string): boolean {
  const name = sender.toLowerCase();
  return name.includes('agista') || name.includes('gista') || name.includes('sv agista') || name.includes('agis');
}

export function maskNamesInText(text: string, selfRepl: string, partnerRepl: string): string {
  let cleaned = text;
  
  // Search and replace Melfi, Fajar, Melfiano variations
  const melfiPatterns = [/melfiano/gi, /melfano/gi, /melfi/gi, /fajar/gi];
  melfiPatterns.forEach(pattern => {
    cleaned = cleaned.replace(pattern, selfRepl);
  });

  // Search and replace Agista, Gista variations
  const gistaPatterns = [/sv agista/gi, /agista/gi, /gista/gi, /agis/gi];
  gistaPatterns.forEach(pattern => {
    cleaned = cleaned.replace(pattern, partnerRepl);
  });

  return cleaned;
}

export function maskSensitiveInfo(text: string): string {
  // Regex to detect phone numbers
  const phoneRegex = /(\+62|62|0)[0-9]{8,12}/g;
  // Regex to detect emails
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

  return text
    .replace(phoneRegex, '[Nomor HP Sensor]')
    .replace(emailRegex, '[Email Sensor]');
}
