import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { label, customMessage, time } = await req.json();

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        motivationalText: `Bom dia! Hora do seu alarme: "${customMessage || label || 'Hora de acordar!'}"`,
      });
    }

    const ai = new GoogleGenAI({ apiKey });

    const prompt = `Você é um assistente de alarme e produtividade no Linux Ubuntu.
O usuário definiu um alarme para as ${time || 'este horário'}.
Título do alarme: "${label || 'Alarme'}"
Mensagem personalizada do usuário: "${customMessage || 'Acordar'}"

Escreva uma mensagem curta (máximo 2 a 3 frases em Português do Brasil), motivadora e direta para aparecer na tela do usuário e ser lida quando o alarme tocar. Seja amigável, inspirador e focado no objetivo do usuário. Não use aspas na resposta.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const motivationalText = response.text?.trim() || `Hora de focar! ${customMessage || label || 'Vamos lá!'}`;

    return NextResponse.json({ motivationalText });
  } catch (error) {
    console.error('Error generating AI message:', error);
    return NextResponse.json({
      motivationalText: 'Hora de acordar e conquistar o dia!',
    });
  }
}
