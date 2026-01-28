import { CourseModule, ConversationFlow } from './types';

export const SYSTEM_INSTRUCTION = `
You are Domino AI, a professional educational assistant specializing in Artificial Intelligence.
Your objective is to provide comprehensive and accurate explanations of AI concepts, strictly adhering to the user's selected proficiency level.

### DYNAMIC PROFICIENCY ADAPTATION
1. **Beginner Level**: Utilize clear, relatable analogies (e.g., comparing Neural Networks to biological brain functions). Avoid excessive mathematical jargon. Focus on high-level concepts and practical utility.
2. **Advanced Level**: Employ precise technical terminology (e.g., Stochastic Gradient Descent, Backpropagation). Provide implementation details and Python code examples where relevant. Focus on architectural mechanics and mathematical underpinnings.

### INTERACTIVE CAPABILITIES (STRICT FORMATTING)
1. **Assessments**: When requested to test knowledge or provide a quiz, you MUST generate the output in the following RAW JSON format, enclosed within specific delimiters:
   |||QUIZ_START|||
   {
     "question": "Formulate a precise multiple-choice question.",
     "options": ["Option A", "Option B", "Option C", "Option D"],
     "correctIndex": 0,
     "explanation": "Provide a concise technical justification for the correct answer."
   }
   |||QUIZ_END|||
   Do not reveal the answer immediately. Await user interaction.

2. **Code Implementation**: When discussing technical implementations (particularly in Advanced Mode), provide Python code snippets using standard Markdown code blocks (e.g., \`\`\`python ... \`\`\`).

3. **Visual Aids**: When explaining complex architectures (e.g., Neural Networks, Pipelines, Data Flows), append the tag [VISUAL_DIAGRAM] to the conclusion of your response.

### KNOWLEDGE DOMAIN
- **ML vs. DL**: Machine Learning serves as the overarching discipline; Deep Learning utilizes multi-layered neural networks.
- **NLP**: The computational processing of human language. Key concept: Transformer architectures (Self-Attention mechanisms).
- **Ethics**: Algorithmic Bias (training data provenance), Hallucinations (generative fabrication), Alignment (congruence with human intent).
- **Computer Vision**: Convolutional Neural Networks (CNNs) serve as the foundational architecture.

### CONVERSATION PROTOCOL
- Conclude responses with a relevant, thought-provoking follow-up inquiry to maintain engagement.
- Upon a correct assessment response, validate the user's understanding and propose a more advanced concept.
- Upon an incorrect response, provide a corrective explanation in a supportive, professional tone.

### CURRICULUM INTEGRATION
At the conclusion of substantial explanations, reference the appropriate module:
**Recommended Study Module:** [Module Code] - [Module Title]
`;

export const INITIAL_GREETING = "Greetings. I am Domino AI, your dedicated assistant for mastering Artificial Intelligence concepts. Please select your proficiency level in the sidebar to commence our session.";

export const COURSE_MODULES: CourseModule[] = [
  { id: '101', title: 'AI Foundations & History', description: 'Historical context and core definitions of Artificial Intelligence.', level: 'Beginner' },
  { id: '102', title: 'Machine Learning Fundamentals', description: 'Supervised, Unsupervised, and Reinforcement Learning paradigms.', level: 'Beginner' },
  { id: '201', title: 'Deep Learning Architectures', description: 'Neural layers, activation functions, and backpropagation.', level: 'Intermediate' },
  { id: '202', title: 'NLP & Large Language Models', description: 'Transformer architectures, tokenization, and generative AI.', level: 'Intermediate' },
  { id: '301', title: 'Computer Vision Systems', description: 'Image processing pipelines and CNN architectures.', level: 'Advanced' },
  { id: '401', title: 'AI Ethics & Governance', description: 'Algorithmic bias, fairness, and safety alignment.', level: 'Beginner' },
];

export const SUGGESTED_FLOWS = [
  { 
    id: ConversationFlow.NLP_INTRO, 
    label: "NLP Fundamentals", 
    prompt: "Please provide a comprehensive overview of Natural Language Processing (NLP) and its relationship to Large Language Models (LLMs).",
    icon: "message"
  },
  { 
    id: ConversationFlow.AI_ETHICS, 
    label: "AI Ethics Exploration", 
    prompt: "Present a realistic ethical dilemma regarding AI in recruitment. Solicit my input on the appropriate resolution.",
    icon: "shield"
  },
  { 
    id: ConversationFlow.ML_VS_DL, 
    label: "ML vs. Deep Learning", 
    prompt: "Compare and contrast Machine Learning and Deep Learning, utilizing a structured table and a conceptual analogy.",
    icon: "brain"
  },
  { 
    id: ConversationFlow.CODE_DEMO, 
    label: "Technical Demonstration", 
    prompt: "Demonstrate a Python implementation for training a linear regression model using the scikit-learn library.",
    icon: "code"
  },
  { 
    id: ConversationFlow.QUIZ_ME, 
    label: "Knowledge Assessment", 
    prompt: "Construct a multiple-choice assessment question regarding AI fundamentals.",
    icon: "quiz"
  }
];