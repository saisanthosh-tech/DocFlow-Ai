/**
 * Document Analytics Engine
 * Calculates readability, complexity, and structural metrics for legal documents.
 */

// Count syllables in a word (rough approximation)
function countSyllables(word) {
  word = word.toLowerCase();
  if (word.length <= 3) return 1;
  word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
  word = word.replace(/^y/, '');
  const match = word.match(/[aeiouy]{1,2}/g);
  return match ? match.length : 1;
}

export function analyzeDocument(htmlContent) {
  if (!htmlContent) {
    return {
      wordCount: 0,
      charCount: 0,
      readingTime: 0,
      fleschScore: 0,
      readabilityGrade: "N/A",
      clauseCount: 0,
      complexityIssues: []
    };
  }

  // Strip HTML tags to get raw text
  const rawText = htmlContent.replace(/<[^>]*>?/gm, ' ').replace(/\s+/g, ' ').trim();
  
  if (rawText.length === 0) {
    return { wordCount: 0, charCount: 0, readingTime: 0, fleschScore: 0, readabilityGrade: "N/A", clauseCount: 0, complexityIssues: [] };
  }

  // Basic counts
  const words = rawText.split(/\s+/).filter(w => w.length > 0);
  const wordCount = words.length;
  const charCount = rawText.length;
  
  // Sentences (split by . ! ?)
  const sentences = rawText.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const sentenceCount = sentences.length || 1;

  // Syllables
  const totalSyllables = words.reduce((acc, word) => acc + countSyllables(word), 0);

  // Flesch Reading Ease Score
  // 206.835 - 1.015 * (Total Words / Total Sentences) - 84.6 * (Total Syllables / Total Words)
  const averageWordsPerSentence = wordCount / sentenceCount;
  const averageSyllablesPerWord = totalSyllables / wordCount;
  
  let fleschScore = 206.835 - (1.015 * averageWordsPerSentence) - (84.6 * averageSyllablesPerWord);
  fleschScore = Math.max(0, Math.min(100, Math.round(fleschScore)));

  // Readability Grade interpretation
  let readabilityGrade = "Standard";
  let readabilityColor = "#f59e0b"; // yellow
  if (fleschScore > 70) {
    readabilityGrade = "Plain English (Easy)";
    readabilityColor = "#22c55e"; // green
  } else if (fleschScore < 30) {
    readabilityGrade = "Very Complex (Legal Dense)";
    readabilityColor = "#ef4444"; // red
  } else if (fleschScore < 50) {
    readabilityGrade = "Complex (College Level)";
    readabilityColor = "#f97316"; // orange
  }

  // Reading Time (Assume 200 words per minute)
  const readingTimeMinutes = Math.ceil(wordCount / 200);

  // Clause Count (rough estimate based on numbered lists or bold headers)
  // Look for <li>, <h3>, or regex patterns like "1. ", "2. ", "Article I"
  const listItems = (htmlContent.match(/<li[^>]*>/gi) || []).length;
  const headers = (htmlContent.match(/<h[2-4][^>]*>/gi) || []).length;
  const clauseCount = listItems + headers || Math.ceil(sentenceCount / 5);

  // Complexity Issues Detector
  const complexityIssues = [];
  
  // Find very long sentences (> 40 words)
  sentences.forEach((s) => {
    const sWords = s.trim().split(/\s+/).length;
    if (sWords > 45) {
      complexityIssues.push({
        type: "long_sentence",
        text: s.trim().substring(0, 60) + "...",
        suggestion: "Consider breaking this long sentence into multiple shorter sentences."
      });
    }
  });

  // Detect archaic legal terms
  const archaicTerms = ["heretofore", "hereinafter", "aforementioned", "wherewithal", "therein"];
  const foundTerms = new Set();
  words.forEach(w => {
    const cleanWord = w.toLowerCase().replace(/[^a-z]/g, "");
    if (archaicTerms.includes(cleanWord)) {
      foundTerms.add(cleanWord);
    }
  });
  if (foundTerms.size > 0) {
    complexityIssues.push({
      type: "archaic_terms",
      text: `Contains archaic terms: ${Array.from(foundTerms).join(", ")}`,
      suggestion: "Replace archaic legalese with plain English equivalents."
    });
  }

  return {
    wordCount,
    charCount,
    sentenceCount,
    readingTime: readingTimeMinutes,
    fleschScore,
    readabilityGrade,
    readabilityColor,
    clauseCount,
    complexityIssues
  };
}
