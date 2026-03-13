import OpenAI from 'openai';

export const config = {
  runtime: 'nodejs'
};

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!process.env.OPENAI_API_KEY) {
    return res.status(500).json({ error: 'OPENAI_API_KEY is missing.' });
  }

  try {
    const { question, context } = req.body || {};

    if (!question || !context?.lessonText) {
      return res.status(400).json({ error: 'Question or course context missing.' });
    }

    const prompt = [
      'Tu es un assistant pédagogique intégré à une page de cours.',
      'Tu réponds uniquement à partir du contenu fourni par la page.',
      'Quand le contenu ne suffit pas, dis-le franchement et propose une piste raisonnable sans inventer.',
      'Réponds en français, de façon claire, concrète, structurée et orientée apprenant.',
      'Quand la question porte sur une commande ou une installation, propose des vérifications étape par étape.',
      'Quand c’est utile, cite les intitulés de sections présents dans le menu du cours.',
      '',
      `Titre du chapitre : ${context.pageTitle || ''}`,
      `Titre du cours : ${context.moduleTitle || ''}`,
      `Mise à jour : ${context.updatedAt || ''}`,
      '',
      'Menu du cours :',
      (context.menuItems || []).join(' | '),
      '',
      'Contenu texte de la page :',
      context.lessonText,
      '',
      `Question de l’apprenant : ${question}`
    ].join('\n');

    const response = await client.responses.create({
      model: 'gpt-5-mini',
      input: prompt,
      temperature: 0.2
    });

    const answer = response.output_text?.trim();

    return res.status(200).json({
      answer: answer || "Je n'ai pas réussi à formuler une réponse exploitable."
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: error?.message || 'Unexpected server error.'
    });
  }
}
