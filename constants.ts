
import { Question, Subject } from './types';

export const EXAM_METADATA = {
  name: "Practice Assessment",
  type: "Competitive Exam",
  durationMinutes: 180,
  totalQuestions: 20,
  markingScheme: "+4, -1, 0"
};

const createQuestions = (): Question[] => {
  const questions: Question[] = [];
  // Fix: Align subjects with the Subject type definition in types.ts (Physics, Chemistry, Biology, Math)
  const subjects: Subject[] = ['Physics', 'Chemistry', 'Biology', 'Math'];
  
  let qId = 1;
  subjects.forEach((subject, sIdx) => {
    const colors = ['0066cc', '28a745', '9333ea', 'dc3545'];
    for (let i = 1; i <= 5; i++) {
      // Fix: Use property names defined in the Question interface (qid, displayNumber, subject, questionImageUrl, optionA, etc.)
      questions.push({
        qid: qId.toString(),
        displayNumber: qId,
        subject: subject,
        questionImageUrl: `https://via.placeholder.com/800x250/${colors[sIdx]}/ffffff?text=${subject}+Question+${i}`,
        optionA: `Option A for ${subject} Q${i}`,
        optionAType: 'text',
        optionB: `Option B for ${subject} Q${i}`,
        optionBType: 'text',
        optionC: `Option C for ${subject} Q${i}`,
        optionCType: 'text',
        optionD: `Option D for ${subject} Q${i}`,
        optionDType: 'text'
      });
      qId++;
    }
  });

  return questions;
};

export const DUMMY_QUESTIONS = createQuestions();