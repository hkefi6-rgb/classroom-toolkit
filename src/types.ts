export type TabId = 'timer' | 'picker' | 'groups'

export interface ClassSlot {
  id: string
  name: string
  students: string[]
}

export interface ClassStoreState {
  activeClassId: string
  classes: ClassSlot[]
}

export interface PickerStoreState {
  noRepeat: boolean
  pickedByClass: Record<string, number[]>
}

export type ColorSchemePreference = 'light' | 'dark' | null
export type ResolvedColorScheme = 'light' | 'dark'
