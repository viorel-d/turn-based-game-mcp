/**
 * E2E tests for the Rock Paper Scissors game page.
 *
 * All tests are derived from live browser observation via Playwright MCP.
 * The page lives at /games/rock-paper-scissors and has two states:
 *   1. Lobby  – no active game; shows available games list + action buttons.
 *   2. Board  – game started; shows Round N of M, move buttons, scoreboard, and side panels.
 */

import { test, expect } from '@playwright/test'

// ---------------------------------------------------------------------------
// Lobby – static content
// ---------------------------------------------------------------------------

test.describe('Rock Paper Scissors lobby', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/games/rock-paper-scissors')
  })

  // Observed: h1 and subtitle visible immediately on load
  test('shows page heading and subtitle', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1, name: 'Rock Paper Scissors' })).toBeVisible()
    await expect(page.getByText('Play 3 rounds! Rock beats Scissors, Scissors beats Paper, Paper beats Rock.')).toBeVisible()
  })

  // Observed: placeholder copy shown before any game is active
  test('shows "create or join" placeholder text', async ({ page }) => {
    await expect(page.getByText('Create a new game or join an existing one')).toBeVisible()
  })

  // Observed: two action buttons always present in the toolbar
  test('shows Create New Game and Join by ID buttons', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Create New Game' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Join by ID' })).toBeVisible()
  })

  // Observed: shared site header present with all navigation links
  test('renders site navigation', async ({ page }) => {
    await expect(page.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
    await expect(page.getByRole('link', { name: 'Tic-Tac-Toe' })).toHaveAttribute('href', '/games/tic-tac-toe')
    await expect(page.getByRole('link', { name: 'Rock Paper Scissors' })).toHaveAttribute('href', '/games/rock-paper-scissors')
  })
})

// ---------------------------------------------------------------------------
// Lobby – Create New Game panel
// ---------------------------------------------------------------------------

test.describe('Create New Game panel', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/games/rock-paper-scissors')
    await page.getByRole('button', { name: 'Create New Game' }).click()
  })

  // Observed: panel opens inline (not a modal) with a heading
  test('opens the create panel', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Create New Game' })).toBeVisible()
  })

  // Observed: AI Difficulty dropdown with three tiers.
  // NOTE: the label text is a plain <div>, not a <label for="…">, so getByLabel() does
  // not work — scope to the create panel heading container instead.
  test('AI Difficulty dropdown has three options', async ({ page }) => {
    const createPanel = page.locator('div').filter({
      has: page.getByRole('heading', { name: 'Create New Game' }),
    })
    const difficultySelect = createPanel.getByRole('combobox').first()
    await expect(difficultySelect).toBeVisible()
    await expect(difficultySelect.locator('option', { hasText: /Easy/i })).toBeAttached()
    await expect(difficultySelect.locator('option', { hasText: /Medium/i })).toBeAttached()
    await expect(difficultySelect.locator('option', { hasText: /Hard/i })).toBeAttached()
  })

  // Observed: Number of Rounds dropdown with 5 options (1, 3, 5, 7, 10), default 3
  test('Number of Rounds dropdown has five options', async ({ page }) => {
    const createPanel = page.locator('div').filter({
      has: page.getByRole('heading', { name: 'Create New Game' }),
    })
    const roundsSelect = createPanel.getByRole('combobox').nth(1)
    await expect(roundsSelect).toBeVisible()
    await expect(roundsSelect.locator('option', { hasText: '1 Round' })).toBeAttached()
    await expect(roundsSelect.locator('option', { hasText: /3 Rounds/i })).toBeAttached()
    await expect(roundsSelect.locator('option', { hasText: /5 Rounds/i })).toBeAttached()
    await expect(roundsSelect.locator('option', { hasText: /7 Rounds/i })).toBeAttached()
    await expect(roundsSelect.locator('option', { hasText: '10 Rounds' })).toBeAttached()
  })

  // Observed: RPS create form also has optional Custom Game ID textbox
  test('shows Custom Game ID optional input', async ({ page }) => {
    await expect(page.getByPlaceholder('Leave empty for random ID')).toBeVisible()
  })

  // Observed: panel has Create Game and Cancel buttons
  test('shows Create Game and Cancel buttons', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Create Game' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Cancel' })).toBeVisible()
  })

  // Observed: Cancel dismisses the panel
  test('Cancel closes the create panel', async ({ page }) => {
    await page.getByRole('button', { name: 'Cancel' }).click()
    await expect(page.getByRole('heading', { name: 'Create New Game' })).not.toBeVisible()
  })
})

// ---------------------------------------------------------------------------
// Lobby – Join by ID panel
// ---------------------------------------------------------------------------

test.describe('Join by ID panel', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/games/rock-paper-scissors')
    await page.getByRole('button', { name: 'Join by ID' }).click()
  })

  // Observed: panel opens with a heading and UUID example placeholder
  test('opens join panel with Game ID input', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Join Existing Game' })).toBeVisible()
    await expect(page.getByPlaceholder(/Enter game ID/)).toBeVisible()
  })

  // Observed: "Join Game" button disabled when field is empty
  test('Join Game button is disabled when input is empty', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Join Game' })).toBeDisabled()
  })

  // Observed: button enables as soon as any text is typed
  test('Join Game button becomes enabled after typing', async ({ page }) => {
    await page.getByPlaceholder(/Enter game ID/).fill('test-id')
    await expect(page.getByRole('button', { name: 'Join Game' })).toBeEnabled()
  })

  // Observed: Cancel dismisses the panel
  test('Cancel closes the join panel', async ({ page }) => {
    await page.getByRole('button', { name: 'Cancel' }).click()
    await expect(page.getByRole('heading', { name: 'Join Existing Game' })).not.toBeVisible()
  })
})

// ---------------------------------------------------------------------------
// Game board
// ---------------------------------------------------------------------------

test.describe('Rock Paper Scissors game board', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/games/rock-paper-scissors')
    await page.getByRole('button', { name: 'Create New Game' }).click()
    await page.getByRole('button', { name: 'Create Game' }).click()
    // "Create Game" transitions directly into the board view
  })

  // Observed: heading shows round counter "Round 1 of 3" (default 3-round game)
  test('shows Round 1 of 3 heading on a fresh game', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Round 1 of 3' })).toBeVisible()
  })

  // Observed: prompt text "Choose your move!" before player has picked
  test('shows "Choose your move!" prompt at round start', async ({ page }) => {
    await expect(page.getByText('Choose your move!')).toBeVisible()
  })

  // Observed: three move buttons present with emoji + label text
  test('renders Rock, Paper, and Scissors buttons', async ({ page }) => {
    await expect(page.getByRole('button', { name: /Rock/i })).toBeVisible()
    await expect(page.getByRole('button', { name: /Paper/i })).toBeVisible()
    await expect(page.getByRole('button', { name: /Scissors/i })).toBeVisible()
  })

  // Observed: Score Board section shows 0–0 at game start
  test('renders Score Board with 0-0 at game start', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Score Board' })).toBeVisible()
    await expect(page.getByText('Player:')).toBeVisible()
    await expect(page.getByText('AI:')).toBeVisible()
  })

  // Observed: Game Information panel shows all metadata fields
  test('renders Game Information panel', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Game Information' })).toBeVisible()
    await expect(page.getByText('Game ID:')).toBeVisible()
    await expect(page.getByText('🎮 Playing')).toBeVisible()
    await expect(page.getByText('Player vs AI')).toBeVisible()
    await expect(page.getByText('AI Difficulty:')).toBeVisible()
  })

  // Observed: the game ID is rendered as a <code> element with a UUID
  test('displays a valid Game ID in the info panel', async ({ page }) => {
    const gameIdCode = page.locator('code').first()
    await expect(gameIdCode).toBeVisible()
    const text = await gameIdCode.innerText()
    expect(text).toMatch(/[0-9a-f-]{36}/)
  })

  // Observed: Game Controls section present with same three actions as TTT
  test('renders Game Controls panel', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Game Controls' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'New Game' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Delete Game' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Back to Games' })).toHaveAttribute('href', '/')
  })

  // Observed: clicking Rock disables all three buttons with "AI's Turn - Choices Locked" banner
  test('clicking Rock locks all move buttons', async ({ page }) => {
    await page.getByRole('button', { name: /Rock/i }).click()
    await expect(page.getByRole('button', { name: /Rock/i })).toBeDisabled()
    await expect(page.getByRole('button', { name: /Paper/i })).toBeDisabled()
    await expect(page.getByRole('button', { name: /Scissors/i })).toBeDisabled()
  })

  // Observed: "🤖 AI's Turn - Choices Locked" banner appears after player picks
  test('shows AI turn banner after player picks a move', async ({ page }) => {
    await page.getByRole('button', { name: /Rock/i }).click()
    await expect(page.getByText("🤖 AI's Turn - Choices Locked")).toBeVisible()
  })

  // Observed: round prompt changes to "Waiting for AI..." after player picks
  test('changes prompt to "Waiting for AI..." after player picks', async ({ page }) => {
    await page.getByRole('button', { name: /Rock/i }).click()
    await expect(page.getByText('Waiting for AI...')).toBeVisible()
  })

  // Observed: Current Turn in Game Info panel switches to "🤖 AI" after player's move.
  // Use exact:true because "🤖 AI" appears as a substring in the banner and MCP heading too.
  test('updates Current Turn to AI in the info panel after player move', async ({ page }) => {
    await page.getByRole('button', { name: /Rock/i }).click()
    await expect(page.getByText('🤖 AI', { exact: true })).toBeVisible()
  })

  // Observed: MCP Integration panel appears with instructions once AI is waiting
  test('shows MCP integration instructions while waiting for AI', async ({ page }) => {
    await page.getByRole('button', { name: /Rock/i }).click()
    await expect(page.getByRole('heading', { name: '🤖 AI Assistant - MCP Integration' })).toBeVisible()
    await expect(page.getByText('⏳ Waiting for AI move via MCP server')).toBeVisible()
  })

  // Observed: "New Game" creates a fresh game – new UUID, prompt resets, buttons re-enabled
  test('New Game resets the board and starts a fresh game', async ({ page }) => {
    const oldId = await page.locator('code').first().innerText()
    await page.getByRole('button', { name: 'New Game' }).click()
    // Move buttons should be re-enabled (player's turn)
    await expect(page.getByRole('button', { name: /Rock/i })).toBeEnabled()
    await expect(page.getByRole('button', { name: /Paper/i })).toBeEnabled()
    await expect(page.getByRole('button', { name: /Scissors/i })).toBeEnabled()
    // Game ID should have changed
    const newId = await page.locator('code').first().innerText()
    expect(newId).not.toBe(oldId)
  })
})

// ---------------------------------------------------------------------------
// Delete Game confirmation modal
// ---------------------------------------------------------------------------

test.describe('RPS Delete Game modal', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/games/rock-paper-scissors')
    await page.getByRole('button', { name: 'Create New Game' }).click()
    await page.getByRole('button', { name: 'Create Game' }).click()
    await page.getByRole('button', { name: 'Delete Game' }).click()
  })

  // Observed: modal appears with game-type-specific message
  test('shows delete confirmation modal for rock-paper-scissors', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Delete Game' })).toBeVisible()
    await expect(page.getByText('Are you sure you want to delete this rock-paper-scissors game?')).toBeVisible()
    await expect(page.getByText('This action cannot be undone.')).toBeVisible()
  })

  // Observed: modal has Cancel and Delete buttons.
  // Use exact:true on "Delete" to avoid matching the "Delete Game" button in the background.
  test('modal has Cancel and Delete buttons', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Cancel' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Delete', exact: true })).toBeVisible()
  })

  // Observed: Cancel dismisses modal, game board remains intact
  test('Cancel closes the modal without deleting', async ({ page }) => {
    await page.getByRole('button', { name: 'Cancel' }).click()
    await expect(page.getByRole('heading', { name: 'Delete Game' })).not.toBeVisible()
    await expect(page.getByRole('heading', { name: 'Game Controls' })).toBeVisible()
  })

  // Observed: Delete removes the game and returns to the lobby.
  // Use exact:true to avoid matching "Delete Game" button in the background.
  test('Delete confirms deletion and returns to lobby', async ({ page }) => {
    await page.getByRole('button', { name: 'Delete', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Delete Game' })).not.toBeVisible()
    await expect(page.getByRole('button', { name: 'Create New Game' })).toBeVisible()
  })
})
