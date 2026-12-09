/**
 * Basic profanity and personal-attack filter.
 * Runs in the browser (live feedback) and again on the server before insert.
 * It is intentionally simple: reports + admin review are the real backstop.
 */

const PROFANITY = [
  'fuck', 'fucking', 'fucker', 'motherfucker', 'shit', 'shitty', 'bullshit', 'bitch', 'bastard',
  'asshole', 'ass', 'dick', 'dickhead', 'cunt', 'piss', 'pissed', 'crap', 'damn', 'goddamn',
  'slut', 'whore', 'douche', 'douchebag', 'prick', 'twat', 'wanker', 'bollocks', 'retard', 'retarded',
];

// Insults aimed at a person.
const INSULTS = [
  'idiot', 'moron', 'stupid', 'dumb', 'dumbass', 'loser', 'pathetic', 'worthless', 'useless person',
  'clown', 'imbecile', 'incompetent idiot', 'trash person', 'creep', 'creepy', 'jerk', 'freak',
];

// Personal traits that have nothing to do with teaching.
const PERSONAL_TRAITS = [
  'ugly', 'fat', 'obese', 'hot', 'sexy', 'cute', 'attractive', 'gorgeous', 'beautiful', 'handsome',
  'smells', 'smelly', 'stinks', 'body odor', 'bald', 'skinny', 'short guy', 'short girl',
  'weird looking', 'his body', 'her body', 'outfit', 'clothes', 'religion', 'pregnant',
];

// Phrases like "he is a ..." / "she's so ..." followed by an insult or trait.
const ATTACK_PATTERNS: RegExp[] = [
  /\b(he|she|they|this ta|ta)\s*(is|'s|are|was|were)\s*(a|an|such a|so|really|super)?\s*(idiot|moron|loser|joke|clown|creep|jerk|freak|psycho|nightmare of a person)\b/i,
  /\b(i\s+)?hate\s+(him|her|them|this ta)\b/i,
  /\bkill\s+(yourself|himself|herself|themselves)\b/i,
  /\bkys\b/i,
  /\b(should|needs? to)\s+(be\s+)?(fired|die)\b/i,
  // Contact details / doxxing
  /\b[\w.+-]+@[\w-]+\.[\w.]+\b/,
  /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/,
];

const LEET: Record<string, string> = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', $: 's', '!': 'i' };

function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[013457@$!]/g, (c) => LEET[c] ?? c)
    .replace(/(.)\1{2,}/g, '$1$1'); // "fuuuuck" -> "fuuck"
}

function containsWord(text: string, word: string) {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
  return new RegExp(`\\b${escaped}\\b`, 'i').test(text);
}

export type ModerationResult = { ok: boolean; issues: string[] };

export function moderateComment(raw: string): ModerationResult {
  const text = raw ?? '';
  if (!text.trim()) return { ok: true, issues: [] };
  // Join letters split by separators so "f.u.c.k" / "s h i t" are caught,
  // without merging normal words (which would flag "this hit" or "scrap").
  const norm = normalize(text).replace(/\b(?:[a-z][\s.\-_*]+){2,}[a-z]\b/g, (m) => m.replace(/[^a-z]/g, ''));
  const issues = new Set<string>();

  for (const w of PROFANITY) {
    if (containsWord(norm, w)) {
      issues.add('Please remove profanity.');
      break;
    }
  }
  for (const w of INSULTS) {
    if (containsWord(norm, w)) {
      issues.add('Insults aren’t allowed. Describe the teaching, not the person.');
      break;
    }
  }
  for (const w of PERSONAL_TRAITS) {
    if (containsWord(norm, w)) {
      issues.add('Keep reviews about teaching, not personal traits (appearance, identity, etc.).');
      break;
    }
  }
  for (const re of ATTACK_PATTERNS) {
    if (re.test(text) || re.test(norm)) {
      issues.add('This looks like a personal attack or personal information. Please revise.');
      break;
    }
  }
  return { ok: issues.size === 0, issues: [...issues] };
}
