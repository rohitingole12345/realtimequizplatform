export const quizQuestions = [
  {
    id: "q1",
    prompt: "Which technology is best known for enabling real-time two-way communication between browser and server?",
    options: [
      { id: "a", label: "Socket.IO / WebSockets" },
      { id: "b", label: "REST polling only" },
      { id: "c", label: "GraphQL schema files" },
      { id: "d", label: "CSS media queries" }
    ],
    correctAnswer: "a"
  },
  {
    id: "q2",
    prompt: "What is the main benefit of a live leaderboard in a multiplayer quiz?",
    options: [
      { id: "a", label: "It compresses images" },
      { id: "b", label: "It shows player rankings instantly" },
      { id: "c", label: "It encrypts passwords" },
      { id: "d", label: "It deploys the frontend automatically" }
    ],
    correctAnswer: "b"
  },
  {
    id: "q3",
    prompt: "Which React hook is commonly used to keep local component state such as the selected answer?",
    options: [
      { id: "a", label: "useState" },
      { id: "b", label: "useClass" },
      { id: "c", label: "useNode" },
      { id: "d", label: "useServer" }
    ],
    correctAnswer: "a"
  },
  {
    id: "q4",
    prompt: "In a quiz platform, why might response time affect score?",
    options: [
      { id: "a", label: "To reward faster correct answers" },
      { id: "b", label: "To reduce database size" },
      { id: "c", label: "To change the browser language" },
      { id: "d", label: "To generate CSS animations" }
    ],
    correctAnswer: "a"
  },
  {
    id: "q5",
    prompt: "Which backend tool in this project helps define HTTP routes and APIs?",
    options: [
      { id: "a", label: "Tailwind CSS" },
      { id: "b", label: "Express.js" },
      { id: "c", label: "Figma" },
      { id: "d", label: "Vercel Analytics" }
    ],
    correctAnswer: "b"
  }
];

export function getPublicQuestions() {
  return quizQuestions.map(({ correctAnswer, ...question }) => question);
}
