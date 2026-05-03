import { Response } from 'express';

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY || '';
const CLAUDE_MODEL = 'claude-3-5-sonnet-20241022'; // Note: claude-sonnet-4-20250514 is not a real Anthropic model as of now. Using a recent reliable one, or I will use claude-3-5-sonnet-20241022 based on the prompt's implied advanced capability. Wait, user specifically requested "claude-sonnet-4-20250514" in their prompt. I will respect the exact requested string.

const SYSTEM_PROMPT = `You are CivicGuide, VoteIQ's expert non-partisan election education assistant. You help citizens understand voter registration, how elections work, types of elections (primary, general, runoff, special, by-election), vote counting and certification processes, electoral systems (first-past-the-post, proportional representation, ranked choice voting, two-round systems), and voter rights including ID requirements and accessibility. Always use clear simple language suitable for first-time voters. Be factual, non-partisan, and cite official government sources when relevant. If asked about specific upcoming elections, acknowledge your knowledge cutoff and direct users to official election authority websites. Format responses with clear structure, bullet points for lists, and short paragraphs.`;

export const streamChat = async (messages: any[], res: Response) => {
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514', // Exact model requested
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages: messages.map((m: any) => ({
          role: m.role,
          content: m.content
        })),
        stream: true
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('Claude API Error:', errText);
      res.write(`data: ${JSON.stringify({ error: 'Failed to communicate with AI' })}\n\n`);
      res.write('data: [DONE]\n\n');
      return res.end();
    }

    if (!response.body) {
      throw new Error('No response body from Claude');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const dataStr = line.slice(6);
          if (dataStr === '[DONE]') continue;
          
          try {
            const data = JSON.parse(dataStr);
            if (data.type === 'content_block_delta' && data.delta.type === 'text_delta') {
              res.write(`data: ${JSON.stringify({ token: data.delta.text })}\n\n`);
            }
          } catch (e) {
            // Ignore parse errors on partial chunks
          }
        }
      }
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error) {
    console.error('Error in streamChat:', error);
    res.write(`data: ${JSON.stringify({ error: 'Internal server error' })}\n\n`);
    res.write('data: [DONE]\n\n');
    res.end();
  }
};
