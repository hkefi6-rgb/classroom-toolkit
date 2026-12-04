import type { ClassSlot } from '../types'

export const DEFAULT_CLASSES: readonly ClassSlot[] = [
  {
    id: 'grade-4',
    name: 'السنة الرابعة',
    students: [
      'أحمد بن علي',
      'سارة المنصوري',
      'يوسف العلمي',
      'مريم الإدريسي',
      'آدم التازي',
      'لينا السعدي',
      'عمر البقالي',
      'نور الهدى الزهراني',
    ],
  },
  {
    id: 'grade-5',
    name: 'السنة الخامسة',
    students: [
      'كريم الناصري',
      'سلمى الفاسي',
      'ريان الحسني',
      'ياسمين العمراني',
      'بلال المرابط',
      'هبة الشرقاوي',
      'معاذ القاسمي',
      'آية الصالحي',
    ],
  },
]

export function createDefaultClasses(): ClassSlot[] {
  return DEFAULT_CLASSES.map((slot) => ({
    id: slot.id,
    name: slot.name,
    students: [...slot.students],
  }))
}
