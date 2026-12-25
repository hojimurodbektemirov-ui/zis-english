// Practice bo'limi uchun qisqa yozuv yordamchilari (QuizBlock savol formati)
export const mcq = (text, options, answer, explain = '') => ({ type: 'mcq', text, options, answer, explain })
export const tf = (text, answer, explain = '') => ({ type: 'tf', text, answer: answer ? 'TRUE' : 'FALSE', explain })
export const gap = (text, accept, explain = '') => ({ type: 'gap', text, accept: [].concat(accept), explain })

export const LEVELS = ['Beginner', 'A1', 'A2', 'B1', 'B2']
export const LEVEL_COLOR = { Beginner: '#16A34A', A1: '#0EA5E9', A2: '#4338CA', B1: '#C2410C', B2: '#BE185D', 'Level 1': '#16A34A', 'Level 2': '#0EA5E9', 'Level 3': '#4338CA', 'Level 4': '#C2410C' }

// Matnni gaplarga bo'lish (diktant, shadowing)
export const sentences = (t) => String(t).match(/[^.!?]+[.!?]+["”’]?/g)?.map((s) => s.trim()).filter(Boolean) || [String(t)]

// Ovoz uchun bo'laklar: tts funksiyasi 600 belgigacha qabul qiladi, uzunroq abzas gapma-gap o'qiladi
export const speechParts = (t) => (t.length > 600 ? sentences(t) : [t])
