/**
 * Text Analysis API
 * Analyzes text for emotions and wellness indicators
 */

// Emotion keywords and their weights
const emotionKeywords = {
  happy: {
    words: ['happy', 'joy', 'excited', 'great', 'wonderful', 'amazing', 'fantastic', 'love', 'loved', 'good', 'excellent', 'perfect', 'smile', 'laugh', 'cheerful', 'delighted', 'pleased', 'glad', 'thrilled', 'ecstatic', 'bliss', 'content', 'satisfied'],
    weight: 1.0
  },
  sad: {
    words: ['sad', 'depressed', 'down', 'unhappy', 'miserable', 'hopeless', 'lonely', 'empty', 'cry', 'crying', 'tears', 'grief', 'sorrow', 'melancholy', 'despair', 'gloomy', 'blue', 'upset', 'disappointed'],
    weight: 1.0
  },
  angry: {
    words: ['angry', 'mad', 'furious', 'rage', 'annoyed', 'irritated', 'frustrated', 'hate', 'hated', 'disgusted', 'outraged', 'livid', 'fuming', 'hostile', 'bitter', 'resentful'],
    weight: 1.0
  },
  anxious: {
    words: ['anxious', 'worried', 'nervous', 'stressed', 'panic', 'fear', 'afraid', 'scared', 'tense', 'uneasy', 'restless', 'apprehensive', 'overwhelmed', 'pressure', 'strain'],
    weight: 1.0
  },
  calm: {
    words: ['calm', 'peaceful', 'relaxed', 'serene', 'tranquil', 'zen', 'meditation', 'mindful', 'centered', 'balanced', 'at ease', 'comfortable', 'soothing'],
    weight: 0.8
  },
  tired: {
    words: ['tired', 'exhausted', 'fatigued', 'drained', 'weary', 'sleepy', 'worn out', 'burned out', 'drowsy', 'lethargic'],
    weight: 0.8
  }
}

// Wellness indicators
const wellnessIndicators = {
  positive: {
    words: ['well', 'good', 'fine', 'okay', 'alright', 'better', 'improving', 'recovering', 'healthy', 'energetic', 'active', 'motivated', 'productive', 'focused', 'clear'],
    weight: 1.0
  },
  negative: {
    words: ['unwell', 'sick', 'ill', 'poor', 'bad', 'worse', 'struggling', 'difficult', 'hard', 'challenging', 'pain', 'ache', 'hurt', 'suffering', 'problem', 'issue'],
    weight: 1.0
  },
  neutral: {
    words: ['ok', 'okay', 'same', 'normal', 'regular', 'usual', 'average'],
    weight: 0.5
  }
}

// Negation words that reverse sentiment
const negationWords = ['not', 'no', 'never', 'neither', 'nobody', 'none', 'nothing', 'nowhere', 'without', 'can\'t', 'cannot', 'won\'t', 'wouldn\'t', 'don\'t', 'doesn\'t', 'didn\'t', 'isn\'t', 'aren\'t', 'wasn\'t', 'weren\'t', 'hasn\'t', 'haven\'t', 'hadn\'t']

/**
 * Analyze text for emotions
 */
export function analyzeEmotion(text) {
  if (!text || text.trim().length === 0) {
    return {
      emotion: 'neutral',
      confidence: 0,
      scores: {}
    }
  }

  const lowerText = text.toLowerCase()
  const words = lowerText.split(/\s+/)
  const emotionScores = {}

  // Initialize scores
  Object.keys(emotionKeywords).forEach(emotion => {
    emotionScores[emotion] = 0
  })

  // Count emotion keywords
  words.forEach((word, index) => {
    const cleanWord = word.replace(/[.,!?;:]/g, '')
    
    // Check for negation
    const hasNegation = index > 0 && negationWords.includes(words[index - 1].toLowerCase())
    
    Object.entries(emotionKeywords).forEach(([emotion, data]) => {
      if (data.words.some(keyword => cleanWord.includes(keyword) || keyword.includes(cleanWord))) {
        const score = hasNegation ? -data.weight * 0.5 : data.weight
        emotionScores[emotion] += score
      }
    })
  })

  // Check for exclamation marks (excitement/happiness)
  const exclamationCount = (text.match(/!/g) || []).length
  if (exclamationCount > 0) {
    emotionScores.happy += exclamationCount * 0.3
  }

  // Check for question marks (uncertainty/anxiety)
  const questionCount = (text.match(/\?/g) || []).length
  if (questionCount > 0) {
    emotionScores.anxious += questionCount * 0.2
  }

  // Check for all caps (anger/excitement)
  const allCapsWords = words.filter(w => w.length > 2 && w === w.toUpperCase() && /[A-Z]/.test(w))
  if (allCapsWords.length > 0) {
    emotionScores.angry += allCapsWords.length * 0.3
    emotionScores.happy += allCapsWords.length * 0.2
  }

  // Normalize scores to percentages
  const totalScore = Object.values(emotionScores).reduce((sum, score) => sum + Math.abs(score), 0)
  
  if (totalScore === 0) {
    emotionScores.neutral = 100
    return {
      emotion: 'neutral',
      confidence: 100,
      scores: { neutral: 100 }
    }
  }

  // Convert to percentages
  const normalizedScores = {}
  Object.keys(emotionScores).forEach(emotion => {
    normalizedScores[emotion] = Math.max(0, (Math.abs(emotionScores[emotion]) / totalScore) * 100)
  })

  // Find dominant emotion
  const topEmotion = Object.entries(normalizedScores)
    .sort(([,a], [,b]) => b - a)[0]

  return {
    emotion: topEmotion[0],
    confidence: parseFloat(topEmotion[1].toFixed(1)),
    scores: normalizedScores
  }
}

/**
 * Analyze text for wellness indicators
 */
export function analyzeWellness(text) {
  if (!text || text.trim().length === 0) {
    return {
      wellness: 'neutral',
      score: 50,
      indicators: []
    }
  }

  const lowerText = text.toLowerCase()
  const words = lowerText.split(/\s+/)
  let positiveScore = 0
  let negativeScore = 0
  let neutralScore = 0
  const indicators = []

  // Count wellness indicators
  words.forEach((word, index) => {
    const cleanWord = word.replace(/[.,!?;:]/g, '')
    const hasNegation = index > 0 && negationWords.includes(words[index - 1].toLowerCase())

    Object.entries(wellnessIndicators).forEach(([type, data]) => {
      if (data.words.some(keyword => cleanWord.includes(keyword) || keyword.includes(cleanWord))) {
        const score = hasNegation ? -data.weight * 0.5 : data.weight
        if (type === 'positive') {
          positiveScore += score
          if (!hasNegation) indicators.push({ type: 'positive', word: cleanWord })
        } else if (type === 'negative') {
          negativeScore += score
          if (!hasNegation) indicators.push({ type: 'negative', word: cleanWord })
        } else {
          neutralScore += score
        }
      }
    })
  })

  // Calculate overall wellness score (0-100)
  const totalScore = positiveScore + negativeScore + neutralScore
  let wellnessScore = 50 // neutral baseline

  if (totalScore > 0) {
    // Positive score increases wellness, negative decreases
    wellnessScore = 50 + (positiveScore * 10) - (negativeScore * 10)
    wellnessScore = Math.max(0, Math.min(100, wellnessScore))
  }

  // Determine wellness level
  let wellness = 'neutral'
  if (wellnessScore >= 70) wellness = 'well'
  else if (wellnessScore >= 60) wellness = 'mostly_well'
  else if (wellnessScore >= 40) wellness = 'neutral'
  else if (wellnessScore >= 30) wellness = 'not_well'
  else wellness = 'poor'

  return {
    wellness,
    score: parseFloat(wellnessScore.toFixed(1)),
    indicators: indicators.slice(0, 5) // Limit to top 5 indicators
  }
}

/**
 * Combined analysis of text
 */
export function analyzeText(text) {
  const emotion = analyzeEmotion(text)
  const wellness = analyzeWellness(text)

  return {
    emotion,
    wellness,
    summary: {
      dominantEmotion: emotion.emotion,
      emotionConfidence: emotion.confidence,
      wellnessLevel: wellness.wellness,
      wellnessScore: wellness.score
    }
  }
}

