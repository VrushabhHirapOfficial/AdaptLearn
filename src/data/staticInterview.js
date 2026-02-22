export const staticInterviewQuestions = [
      {
            id: "sq1",
            type: "conceptual",
            question: "Could you explain the difference between 'state' and 'props' in a React application? When would you choose one over the other for data management?",
            difficulty: "Intermediate",
            idealAnswerOutline: "State is managed within the component; props are passed from parent. Use state for internal data, props for configuration."
      },
      {
            id: "sq2",
            type: "deep-dive",
            question: "In JavaScript, the 'this' keyword can be tricky. How does its behavior change between a regular function and an arrow function?",
            difficulty: "Intermediate",
            idealAnswerOutline: "Regular functions have dynamic 'this' (caller-dependent); arrow functions have lexical 'this' (inherited from scope)."
      },
      {
            id: "sq3",
            type: "scenario",
            question: "Imagine your web app is loading slowly on mobile devices. What are the first three things you would check or optimize to improve performance?",
            difficulty: "Intermediate",
            idealAnswerOutline: "Bundle size/splitting, image optimization, and reducing expensive re-renders or API calls."
      },
      {
            id: "sq4",
            type: "architecture",
            question: "What are some of the key differences between a SQL database like PostgreSQL and a NoSQL database like MongoDB? When is NoSQL a better choice?",
            difficulty: "Intermediate",
            idealAnswerOutline: "SQL is relational/structured; NoSQL is document-based/flexible. NoSQL is better for rapid scaling and unstructured data."
      },
      {
            id: "sq5",
            type: "troubleshooting",
            question: "You've just pushed a change that broke the production build, but it worked fine on your local machine. Walk me through your debugging process.",
            difficulty: "Advanced",
            idealAnswerOutline: "Check environment variables, look at CI/CD logs, verify dependency versions, and reproduce in a containerized environment."
      }
];
