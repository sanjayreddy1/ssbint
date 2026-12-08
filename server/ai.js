import { db } from './db.js';

function getApiKeys() {
  const groqRow = db.prepare('SELECT value FROM settings WHERE key = ?').get('groq_api_key');
  const geminiRow = db.prepare('SELECT value FROM settings WHERE key = ?').get('gemini_api_key');
  return {
    groqKey: (groqRow?.value || process.env.GROQ_API_KEY || '').trim(),
    geminiKey: (geminiRow?.value || process.env.GEMINI_API_KEY || '').trim(),
  };
}

export async function callGroq(model, messages, temperature = 0.7, maxTokens = 700) {
  const { groqKey } = getApiKeys();
  if (!groqKey) throw new Error('GROQ_API_KEY not configured');

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${groqKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Groq ${model} error ${res.status}: ${errText}`);
  }
  const data = await res.json();
  return {
    text: data.choices?.[0]?.message?.content?.trim() || '',
    modelUsed: `groq/${model}`,
  };
}

export async function callGemini(model, systemPrompt, userPrompt, temperature = 0.7) {
  const { geminiKey } = getApiKeys();
  if (!geminiKey) throw new Error('GEMINI_API_KEY not configured');

  const isOAuthLike = geminiKey.startsWith('AQ.');
  const url = isOAuthLike
    ? `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`
    : `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(geminiKey)}`;

  const headers = { 'Content-Type': 'application/json' };
  if (isOAuthLike) {
    headers['Authorization'] = `Bearer ${geminiKey}`;
  }

  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: { temperature, maxOutputTokens: 700 },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini ${model} error ${res.status}: ${errText}`);
  }
  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
  return { text, modelUsed: `gemini/${model}` };
}

/**
 * Calls preferred provider/model with automatic fallback across available models.
 */
export async function runAgentPrompt({ preferredProvider = 'groq', model = 'llama-3.3-70b-versatile', systemPrompt, userPrompt, temperature = 0.7 }) {
  const attempts = [];

  if (preferredProvider === 'gemini') {
    attempts.push(() => callGemini(model || 'gemini-2.0-flash', systemPrompt, userPrompt, temperature));
    attempts.push(() => callGroq('llama-3.3-70b-versatile', [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ], temperature));
  } else {
    attempts.push(() => callGroq(model || 'llama-3.3-70b-versatile', [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ], temperature));
    attempts.push(() => callGroq('llama-3.1-8b-instant', [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ], temperature));
    attempts.push(() => callGemini('gemini-2.0-flash', systemPrompt, userPrompt, temperature));
  }

  let lastError = null;
  for (const fn of attempts) {
    try {
      const result = await fn();
      if (result.text) return result;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error('All AI providers failed');
}

export const GD_PARTICIPANTS = [
  {
    id: 'chest_4',
    name: 'Chest No. 4 (Arjun)',
    provider: 'groq',
    model: 'llama-3.3-70b-versatile',
    persona: 'Structured, calm, focuses on common group story consensus (age, sex, mood, main action). Speaks concisely in 2-3 sentences.',
    voicePitch: 0.95,
    voiceRate: 1.0,
  },
  {
    id: 'chest_7',
    name: 'Chest No. 7 (Priya)',
    provider: 'gemini',
    model: 'gemini-2.0-flash',
    persona: 'Analytical and observant, notices background details in the picture and suggests practical resourcefulness. Speaks concisely in 2-3 sentences.',
    voicePitch: 1.15,
    voiceRate: 1.03,
  },
  {
    id: 'chest_11',
    name: 'Chest No. 11 (Vikram)',
    provider: 'groq',
    model: 'llama-3.1-8b-instant',
    persona: 'Energetic, action-oriented, sometimes challenges unrealistic points politely and pushes the group toward a final common story. Speaks in 2-3 sentences.',
    voicePitch: 0.85,
    voiceRate: 1.06,
  },
];

export async function generateGdTurn({ participantId, topic, ppdtStory, history, userMessage }) {
  const participant = GD_PARTICIPANTS.find((p) => p.id === participantId) || GD_PARTICIPANTS[0];

  const transcriptText = history
    .slice(-10)
    .map((m) => `${m.speaker}: ${m.text}`)
    .join('\n');

  const systemPrompt = `You are ${participant.name} in an Indian Armed Forces SSB Screening Stage-1 PPDT Group Discussion (GD).
Personality: ${participant.persona}
Rules:
- Stay strictly in character as an SSB candidate in a fish-market-free, constructive GD.
- Refer to other candidates as "Gentlemen" or "Friends" or by Chest Number.
- Keep your spoken turn short (2-3 natural sentences, max 55 words) so it sounds great when read aloud by Text-to-Speech.
- Do not use markdown, bullet points, or stage directions.`;

  const userPrompt = `Picture/Topic: ${topic}
Candidate (You/User) PPDT Story: ${ppdtStory || 'Not provided'}

Recent GD Transcript:
${transcriptText || '(Discussion just started)'}
${userMessage ? `\nUser (Chest No. 1) just said: "${userMessage}"` : ''}

Respond naturally as ${participant.name} to advance the group toward a common story.`;

  try {
    const res = await runAgentPrompt({
      preferredProvider: participant.provider,
      model: participant.model,
      systemPrompt,
      userPrompt,
      temperature: 0.8,
    });
    return {
      speaker: participant.name,
      participantId: participant.id,
      modelUsed: res.modelUsed,
      text: res.text.replace(/[*_`#]/g, ''),
      voicePitch: participant.voicePitch,
      voiceRate: participant.voiceRate,
    };
  } catch (err) {
    return {
      speaker: participant.name,
      participantId: participant.id,
      modelUsed: 'offline-fallback',
      text: `Friends, I agree with keeping our hero's age around 24 and focusing on immediate, practical action to resolve the situation together.`,
      voicePitch: participant.voicePitch,
      voiceRate: participant.voiceRate,
      error: err.message,
    };
  }
}

export async function evaluateSsbSubmission({ module, promptRef, responseData }) {
  const systemPrompt = `You are a Senior SSB (Services Selection Board) Examiner — a veteran Psychologist & GTO Assessor evaluating an officer candidate's response.
Evaluate strictly and professionally using the 15 Officer Like Qualities (OLQs): Effective Intelligence, Reasoning Ability, Organizing Ability, Power of Expression, Social Adaptability, Cooperation, Sense of Responsibility, Initiative, Self Confidence, Speed of Decision, Ability to Influence the Group, Liveliness, Determination, Courage, Stamina.
Provide constructive, professional examiner-grade feedback with specific hints and concrete areas to improve.
Return ONLY valid JSON with this exact structure:
{
  "overall_score": <number 1-10>,
  "olqs_demonstrated": ["<OLQ 1>", "<OLQ 2>", "<OLQ 3>"],
  "strengths": ["<specific strength 1>", "<specific strength 2>"],
  "improvements": ["<specific area to improve 1>", "<specific area to improve 2>"],
  "examiner_hints": ["<practical SSB examiner hint 1>", "<practical SSB examiner hint 2>"],
  "model_example": "<concise officer-grade sample or reframed response>",
  "summary": "<2-3 sentence professional SSB examiner verdict>"
}`;

  const userPrompt = `Module: ${module}
Prompt/Context: ${promptRef || 'N/A'}
Candidate Submission:
${typeof responseData === 'string' ? responseData : JSON.stringify(responseData, null, 2)}`;

  try {
    const res = await runAgentPrompt({
      preferredProvider: 'groq',
      model: 'llama-3.3-70b-versatile',
      systemPrompt,
      userPrompt,
      temperature: 0.4,
    });

    const jsonMatch = res.text.match(/\{[\s\S]*\}/);
    const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : null;
    if (parsed && typeof parsed.overall_score === 'number') {
      return { ...parsed, modelUsed: res.modelUsed };
    }
    return {
      overall_score: 7,
      olqs_demonstrated: ['Initiative', 'Sense of Responsibility'],
      strengths: ['Completed within the allotted SSB time window'],
      improvements: ['Make the hero action more concrete, measurable, and resource-driven'],
      examiner_hints: [
        'Structure every story with a clear Past (cause), Present (step-by-step action), and Future (realistic outcome).',
        'Avoid passive wishful thinking; show the central character taking direct ownership.',
      ],
      model_example: res.text.slice(0, 220),
      summary: res.text.slice(0, 300),
      modelUsed: res.modelUsed,
    };
  } catch (err) {
    return {
      overall_score: 6.5,
      olqs_demonstrated: ['Determination', 'Sense of Responsibility'],
      strengths: ['Completed response under timed conditions'],
      improvements: ['Ensure clear hero action, realistic resources, and positive outcome'],
      examiner_hints: [
        'Keep responses natural, practical, and free of preachy or textbook clichés.',
        'In SRTs, state the complete chain of action from immediate safety to final resolution.',
      ],
      model_example: 'Focus on who-what-how-result in crisp active voice.',
      summary: `Examiner evaluation saved (${err.message}).`,
      modelUsed: 'offline-examiner',
    };
  }
}
