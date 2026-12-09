import crypto from 'node:crypto'

const STARTER = [
  { name: 'Calculus II', professor: 'Dr. Maria Santos', assessments: [
    { name: 'Problem Set 1', weight: 15, score: 92, maxScore: 100 },
    { name: 'Problem Set 2', weight: 15, score: 88, maxScore: 100 },
    { name: 'Midterm Exam', weight: 30, score: 85, maxScore: 100 },
    { name: 'Final Exam', weight: 40, score: 0, maxScore: 100 },
  ] },
  { name: 'Data Structures & Algorithms', professor: 'Prof. David Lee', assessments: [
    { name: 'Coding Lab 1', weight: 20, score: 95, maxScore: 100 },
    { name: 'Midterm Project', weight: 30, score: 90, maxScore: 100 },
    { name: 'Final Capstone', weight: 50, score: 0, maxScore: 100 },
  ] },
  { name: 'Physics for Engineers', professor: 'Dr. Robert Chen', assessments: [
    { name: 'Lab Experiment 1', weight: 20, score: 72, maxScore: 100 },
    { name: 'Midterm Exam', weight: 35, score: 68, maxScore: 100 },
    { name: 'Final Exam', weight: 45, score: 0, maxScore: 100 },
  ] },
]

/** Creates the starter subjects for a brand-new user. */
export async function seedStarterSubjects(repo, userId) {
  for (const s of STARTER) {
    await repo.subjects.save(userId, {
      id: crypto.randomUUID(),
      name: s.name,
      professor: s.professor,
      assessments: s.assessments.map((a) => ({ id: crypto.randomUUID(), ...a })),
    })
  }
}
