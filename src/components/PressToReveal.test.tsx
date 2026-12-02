import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { PressToReveal } from './PressToReveal'

function setup() {
  const onReveal = vi.fn()
  render(
    <PressToReveal modified="mod.jpg" original="orig.jpg" modifiedAlt="Edited." originalAlt="Original." onReveal={onReveal} />,
  )
  return { surface: screen.getByTestId('reveal-surface'), onReveal }
}

describe('PressToReveal', () => {
  it('reveals while the mouse is held and hides on release', () => {
    const { surface, onReveal } = setup()
    expect(surface).toHaveAttribute('data-state', 'modified')
    fireEvent.mouseDown(surface, { button: 0 })
    expect(surface).toHaveAttribute('data-state', 'original')
    expect(onReveal).toHaveBeenCalledTimes(1)
    fireEvent.mouseUp(surface)
    expect(surface).toHaveAttribute('data-state', 'modified')
  })

  it('works with touch events', () => {
    const { surface } = setup()
    fireEvent.touchStart(surface)
    expect(surface).toHaveAttribute('data-state', 'original')
    fireEvent.touchEnd(surface)
    expect(surface).toHaveAttribute('data-state', 'modified')
  })

  it('supports holding Space on the keyboard', () => {
    const { surface } = setup()
    fireEvent.keyDown(surface, { key: ' ' })
    expect(surface).toHaveAttribute('data-state', 'original')
    fireEvent.keyUp(surface, { key: ' ' })
    expect(surface).toHaveAttribute('data-state', 'modified')
  })

  it('offers an accessible toggle button', () => {
    const { surface } = setup()
    const btn = screen.getByRole('button', { name: /show original/i })
    fireEvent.click(btn)
    expect(surface).toHaveAttribute('data-state', 'original')
    expect(screen.getByRole('button', { name: /show edited version/i })).toHaveAttribute('aria-pressed', 'true')
  })
})
