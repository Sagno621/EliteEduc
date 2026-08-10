import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', app: 'Logiciel Enseignant Elite Guinée' });
  });

  // AI Endpoint for Exam Question Generation & Curriculum Assistance
  app.post(['/api/ai/generate-question', '/api/gemini/generate-questions'], async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(400).json({
          error: 'GEMINI_API_KEY non configurée. Veuillez ajouter votre clé dans les Secrets du projet.'
        });
      }

      const { subject, level, topic, customPrompt, questionCount = 5, difficulty } = req.body;

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const userSearchTopic = customPrompt || topic || 'Programme officiel guinéen';

      const promptText = `
Tu es un inspecteur pédagogique expert du Ministère de l'Éducation Nationale, de l'Alphabétisation, de l'Enseignement Technique et de la Formation Professionnelle (MENA-ETFP) de République de Guinée.

Génère ${questionCount} question(s) d'évaluation / sujet d'examen personnalisé basé exactement sur la recherche et la demande de l'enseignant :
- Matière : ${subject || 'Physique-Chimie / Mathématiques'}
- Niveau / Classe : ${level || 'Terminale SM/SE ou 10ème Année'}
- Thème / Mots-clés / Recherche de l'enseignant : "${userSearchTopic}"
- Exigence : ${difficulty || 'Niveau Examen National (BAC / BEPC)'}

RÈGLES STRICTES DU MENA-ETFP GUINÉE :
1. CHAQUE QUESTION DOIT ÊTRE UNE QUESTION OUVERTE OU UN ÉNONCÉ D'EXERCICE (PAS DE QCM, PAS DE CHOIX MULTIPLES).
2. INTERDICTION ABSOLUE D'UTILISER DES BORDURES, CADRES OU ENCADREMENTS AUTOUR DES ÉQUATIONS OU FORMULES.
3. Rédige des questions claires, précises et adaptées au niveau demandé.
4. Fournis un corrigé type guidé pour chaque question.

Réponds sous forme de JSON strict avec exactement deux tableaux de même longueur :
{
  "questions": [
    "Énoncé exact de la question 1",
    "Énoncé exact de la question 2"
  ],
  "solutions": [
    "Élément de réponse / corrigé type pour la question 1",
    "Élément de réponse / corrigé type pour la question 2"
  ]
}
`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: promptText,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const jsonText = response.text || '{}';
      const parsed = JSON.parse(jsonText);

      res.json({
        success: true,
        questions: parsed.questions || [],
        solutions: parsed.solutions || [],
      });
    } catch (error: any) {
      console.error('Erreur de génération Gemini AI:', error);
      res.status(500).json({ error: error.message || 'Erreur lors de la génération des questions.' });
    }
  });

  // Vite middleware in dev, static files in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Serveur Elite Enseignant Guinée démarré sur http://0.0.0.0:${PORT}`);
  });
}

startServer();
