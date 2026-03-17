import { render, screen } from '@testing-library/react'
import HomePage from './page'

vi.mock('next/link', () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  )
}))

vi.mock('@turn-based-mcp/shared', () => ({
  getGameDisplayName: (type: string) => {
    const names: Record<string, string> = {
      'tic-tac-toe': 'Tic Tac Toe',
      'rock-paper-scissors': 'Rock Paper Scissors'
    }
    return names[type] ?? type
  }
}))

describe('HomePage', () => {
  it('renders the hero heading', () => {
    render(<HomePage />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Welcome to Turn-Based Games')
  })

  it('renders Tic Tac Toe game card', () => {
    render(<HomePage />)
    expect(screen.getByText('Tic Tac Toe')).toBeInTheDocument()
    expect(screen.getByText('Classic 3x3 grid game. Get three in a row to win!')).toBeInTheDocument()
  })

  it('renders Rock Paper Scissors game card', () => {
    render(<HomePage />)
    expect(screen.getByText('Rock Paper Scissors')).toBeInTheDocument()
    expect(screen.getByText('Best of 3 rounds. Rock beats scissors, scissors beats paper, paper beats rock!')).toBeInTheDocument()
  })

  it('renders Play Now links for both games', () => {
    render(<HomePage />)
    const links = screen.getAllByRole('link', { name: /play now/i })
    expect(links).toHaveLength(2)
    expect(links[0]).toHaveAttribute('href', '/games/tic-tac-toe')
    expect(links[1]).toHaveAttribute('href', '/games/rock-paper-scissors')
  })

  it('renders the How It Works section', () => {
    render(<HomePage />)
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('How It Works')
  })
})
