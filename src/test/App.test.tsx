import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import App from '../App'
import { DEFAULT_CLASSES } from '../data/defaultClasses'
import { COLOR_SCHEME_STORAGE_KEY } from '../lib/theme'

function mockReducedMotion(matches = true) {
  vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => ({
    matches: query === '(prefers-reduced-motion: reduce)' ? matches : false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }))
}

describe('أدوات القسم App integration', () => {
  it('renders Arabic RTL shell, default Grade 4 class, and 3 bottom tabs', () => {
    render(<App />)

    expect(screen.getByRole('heading', { level: 1, name: 'أدوات القسم' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /إدارة الأقسام.*السنة الرابعة/ })).toBeInTheDocument()

    const tablist = screen.getByRole('tablist', { name: 'الأدوات الرئيسية' })
    const tabs = within(tablist).getAllByRole('tab')
    expect(tabs).toHaveLength(3)
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true')
    expect(tabs[0]).toHaveTextContent('المؤقت')
    expect(tabs[1]).toHaveTextContent('القرعة')
    expect(tabs[2]).toHaveTextContent('المجموعات')
  })

  it('supports timer presets, custom minutes, start/pause/reset, background running across tabs, and finish alert', async () => {
    vi.useFakeTimers()
    try {
      render(<App />)

      expect(screen.getByTestId('timer-readout')).toHaveTextContent('05:00')

      fireEvent.click(screen.getByRole('button', { name: '3 دقائق' }))
      expect(screen.getByTestId('timer-readout')).toHaveTextContent('03:00')

      const customInput = screen.getByLabelText('مدة مخصصة (بالدقائق)')
      fireEvent.change(customInput, { target: { value: '1' } })
      fireEvent.click(screen.getByRole('button', { name: 'تعيين' }))
      expect(screen.getByTestId('timer-readout')).toHaveTextContent('01:00')

      fireEvent.click(screen.getByRole('button', { name: 'ابدأ' }))
      act(() => {
        vi.advanceTimersByTime(3000)
      })
      expect(screen.getByTestId('timer-readout')).toHaveTextContent('00:57')

      // Switch to Random Picker tab while timer continues running
      fireEvent.click(screen.getByRole('tab', { name: /القرعة/ }))
      act(() => {
        vi.advanceTimersByTime(2000)
      })
      fireEvent.click(screen.getByRole('tab', { name: /المؤقت/ }))
      expect(screen.getByTestId('timer-readout')).toHaveTextContent('00:55')

      // Pause and verify it holds
      fireEvent.click(screen.getByRole('button', { name: 'إيقاف مؤقت' }))
      act(() => {
        vi.advanceTimersByTime(3000)
      })
      expect(screen.getByTestId('timer-readout')).toHaveTextContent('00:55')

      // Reset returns to 01:00
      fireEvent.click(screen.getByRole('button', { name: 'إعادة ضبط' }))
      expect(screen.getByTestId('timer-readout')).toHaveTextContent('01:00')

      // Run all the way to 00:00
      fireEvent.click(screen.getByRole('button', { name: 'ابدأ' }))
      act(() => {
        vi.advanceTimersByTime(61_000)
      })
      expect(screen.getByTestId('timer-readout')).toHaveTextContent('00:00')
      expect(screen.getByRole('status')).toHaveTextContent('انتهى وقت المؤقت!')
    } finally {
      vi.useRealTimers()
    }
  })

  it('picks random students without repeats when toggle is active and resets cleanly', async () => {
    mockReducedMotion(true)
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('tab', { name: /القرعة/ }))

    const noRepeatToggle = screen.getByLabelText('عدم تكرار التلميذ المختار')
    await user.click(noRepeatToggle)
    expect(noRepeatToggle).toBeChecked()

    const pickBtn = screen.getByRole('button', { name: 'اختر تلميذاً' })
    const pickedNames: string[] = []
    for (let i = 0; i < 8; i++) {
      await user.click(pickBtn)
      const selected = screen.getByTestId('picker-result').textContent?.trim() ?? ''
      pickedNames.push(selected)
    }

    expect(new Set(pickedNames).size).toBe(8)
    expect(pickedNames.sort()).toEqual([...DEFAULT_CLASSES[0].students].sort())
    expect(pickBtn).toBeDisabled()
    expect(screen.getByText(/تم اختيار جميع التلاميذ/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'إعادة ضبط القرعة' }))
    expect(pickBtn).toBeEnabled()
    expect(screen.getByText(/المتبقي: 8 من 8/)).toBeInTheDocument()
  })

  it('allows duplicate student names to each be picked once by index when no-repeat is on', async () => {
    mockReducedMotion(true)
    const user = userEvent.setup()
    render(<App />)

    // Replace Grade 4 list with two identical names
    await user.click(screen.getByRole('button', { name: /إدارة الأقسام/ }))
    const textarea = screen.getByLabelText(/قائمة أسماء التلاميذ/)
    await user.clear(textarea)
    await user.type(textarea, 'محمد\nمحمد')
    await user.click(screen.getByRole('button', { name: 'حفظ وتفعيل القسم' }))

    await user.click(screen.getByRole('tab', { name: /القرعة/ }))
    await user.click(screen.getByLabelText('عدم تكرار التلميذ المختار'))

    const pickBtn = screen.getByRole('button', { name: 'اختر تلميذاً' })
    await user.click(pickBtn)
    expect(screen.getByTestId('picker-result')).toHaveTextContent('محمد')
    expect(screen.getByText(/المتبقي: 1 من 2/)).toBeInTheDocument()

    await user.click(pickBtn)
    expect(screen.getByTestId('picker-result')).toHaveTextContent('محمد')
    expect(pickBtn).toBeDisabled()
  })

  it('splits students into 2 to 8 numbered groups, reshuffles, and warns if students < groups', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('tab', { name: /المجموعات/ }))
    expect(screen.getByText('المجموعة 1')).toBeInTheDocument()
    expect(screen.getByText('المجموعة 2')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '4 مجموعات' }))
    for (let i = 1; i <= 4; i++) {
      expect(screen.getByText(`المجموعة ${i}`)).toBeInTheDocument()
    }

    await user.click(screen.getByRole('button', { name: 'إعادة التوزيع' }))
    const memberItems = screen.getAllByTestId('group-member')
    expect(memberItems.map((el) => el.textContent?.trim()).sort()).toEqual(
      [...DEFAULT_CLASSES[0].students].sort(),
    )

    // Reduce students to 3 and choose 5 groups
    await user.click(screen.getByRole('button', { name: /إدارة الأقسام/ }))
    const textarea = screen.getByLabelText(/قائمة أسماء التلاميذ/)
    await user.clear(textarea)
    await user.type(textarea, 'ليلى\nسليم\nنورة')
    await user.click(screen.getByRole('button', { name: 'حفظ وتفعيل القسم' }))

    await user.click(screen.getByRole('button', { name: '5 مجموعات' }))
    expect(screen.getByText(/عدد التلاميذ \(3\) أقل من عدد المجموعات المختار \(5\)/)).toBeInTheDocument()
    expect(screen.getByText('المجموعة 3')).toBeInTheDocument()
    expect(screen.queryByText('المجموعة 4')).not.toBeInTheDocument()
  })

  it('manages Grade 4 and Grade 5 lists in the modal dialog and shows empty-class prompt when cleared', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /إدارة الأقسام/ }))
    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveAttribute('open')

    await user.click(within(dialog).getByRole('button', { name: /السنة الخامسة/ }))
    const textarea = within(dialog).getByLabelText(/قائمة أسماء التلاميذ/)
    await user.clear(textarea)
    await user.type(textarea, '  ليلى  \n\n  سليم \n  نورة  ')
    await user.click(within(dialog).getByRole('button', { name: 'حفظ وتفعيل القسم' }))

    expect(screen.getByRole('button', { name: /إدارة الأقسام.*السنة الخامسة/ })).toHaveTextContent('3')

    // Verify empty class list displays helpful CTA
    await user.click(screen.getByRole('button', { name: /إدارة الأقسام/ }))
    await user.clear(screen.getByLabelText(/قائمة أسماء التلاميذ/))
    await user.click(screen.getByRole('button', { name: 'حفظ وتفعيل القسم' }))

    await user.click(screen.getByRole('tab', { name: /القرعة/ }))
    const pickerPanel = screen.getByRole('tabpanel', { name: /القرعة/ })
    expect(within(pickerPanel).getByText(/لا يوجد تلاميذ في هذا القسم/)).toBeInTheDocument()
    expect(within(pickerPanel).getByRole('button', { name: 'إضافة تلاميذ القسم' })).toBeInTheDocument()
  })

  it('toggles light/dark color-scheme meta and persists preference in localStorage', async () => {
    const user = userEvent.setup()
    render(<App />)

    const themeBtn = screen.getByRole('button', { name: /تبديل المظهر/ })
    await user.click(themeBtn)

    expect(localStorage.getItem(COLOR_SCHEME_STORAGE_KEY)).toBe('dark')
    expect(document.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe('dark')

    await user.click(themeBtn)
    expect(localStorage.getItem(COLOR_SCHEME_STORAGE_KEY)).toBeNull()
    expect(document.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe('light dark')
  })
})
