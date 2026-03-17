/**
 * E2E tests for the Tic-Tac-Toe game page.
 *
 * All tests are derived from live browser observation via Playwright MCP.
 * The page lives at /games/tic-tac-toe and has two states:
 *   1. Lobby  – no active game loaded; shows available games list + action buttons.
 *   2. Board  – a game has been joined/created; shows the 3×3 grid and side panels.
 */

import { test, expect } from '@playwright/test'

// ---------------------------------------------------------------------------
// Lobby – static content
// ---------------------------------------------------------------------------

test.describe('Tic-Tac-Toe lobby', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/games/tic-tac-toe')
  })

  // Observed: h1 heading and subtitle paragraph visible on first load
  test('shows page heading and subtitle', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1, name: 'Tic-Tac-Toe' })).toBeVisible()
    await expect(page.getByText('Get three in a row to win! You are X, AI is O.')).toBeVisible()
  })

  // Observed: when no game is active a placeholder message appears
  test('shows "create or join" placeholder text', async ({ page }) => {
    await expect(page.getByText('Create a new game or join an existing one')).toBeVisible()
  })

  // Observed: two action buttons always present in the lobby toolbar
  test('shows Create New Game and Join by ID buttons', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Create New Game' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Join by ID' })).toBeVisible()
  })

  // Observed: the shared site header is present with all nav links
  test('renders site navigation with all links', async ({ page }) => {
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
    await page.goto('/games/tic-tac-toe')
    await page.getByRole('button', { name: 'Create New Game' }).click()
  })

  // Observed: clicking "Create New Game" opens an inline panel with a heading
  test('opens the create panel with correct heading', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Create New Game' })).toBeVisible()
  })

  // Observed: AI Difficulty combobox has three options.
  // NOTE: the label is a plain <div>, not a <label for="…">, so getByLabel() does not
  // work. When the create panel is open the ONLY comboboxes on the page are in this
  // panel, so we can rely on positional index without additional scoping.
  test('AI Difficulty dropdown has three options', async ({ page }) => {
    const difficultySelect = page.getByRole('combobox').first()
    await expect(difficultySelect).toBeVisible()
    await expect(difficultySelect.locator('option', { hasText: /Easy/i })).toBeAttached()
    await expect(difficultySelect.locator('option', { hasText: /Medium/i })).toBeAttached()
    await expect(difficultySelect.locator('option', { hasText: /Hard/i })).toBeAttached()
  })

  // Observed: Your Symbol combobox is the second combobox; offers X (go first) and O (AI first).
  // We use attribute selectors on option value because the option text ("You go first") contains
  // the letter "o" which would cause a case-insensitive /O/ regex to match both options.
  test('Your Symbol dropdown shows X and O options', async ({ page }) => {
    const symbolSelect = page.getByRole('combobox').nth(1)
    await expect(symbolSelect).toBeVisible()
    await expect(symbolSelect.locator('option[value="X"]')).toBeAttached()
    await expect(symbolSelect.locator('option[value="O"]')).toBeAttached()
  })

  // Observed: optional custom game ID textbox is present with descriptive placeholder
  test('shows optional Custom Game ID input', async ({ page }) => {
    await expect(page.getByPlaceholder('Leave empty for random ID')).toBeVisible()
  })

  // Observed: panel has Create Game and Cancel buttons
  test('shows Create Game and Cancel buttons inside the panel', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Create Game' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Cancel' })).toBeVisible()
  })

  // Observed: clicking Cancel dismisses the panel (heading disappears)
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
    await page.goto('/games/tic-tac-toe')
    await page.getByRole('button', { name: 'Join by ID' }).click()
  })

  // Observed: clicking "Join by ID" opens a panel with a UUID example placeholder
  test('opens join panel with Game ID input', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Join Existing Game' })).toBeVisible()
    await expect(page.getByPlaceholder(/Enter game ID/)).toBeVisible()
  })

  // Observed: "Join Game" button is disabled when the input is empty
  test('Join Game button is disabled when input is empty', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Join Game' })).toBeDisabled()
  })

  // Observed: once any text is typed the "Join Game" button becomes enabled
  test('Join Game button becomes enabled after typing a game ID', async ({ page }) => {
    await page.getByPlaceholder(/Enter game ID/).fill('some-game-id')
    await expect(page.getByRole('button', { name: 'Join Game' })).toBeEnabled()
  })

  // Observed: Cancel closes the panel
  test('Cancel closes the join panel', async ({ page }) => {
    await page.getByRole('button', { name: 'Cancel' }).click()
    await expect(page.getByRole('heading', { name: 'Join Existing Game' })).not.toBeVisible()
  })
})

// ---------------------------------------------------------------------------
// Lobby – Available Games list
// ---------------------------------------------------------------------------

test.describe('Available Games list', () => {
  // Observed: after creating a game the lobby shows it in an "Available Games" section
  test('shows Available Games section after creating a game', async ({ page }) => {
    await page.goto('/games/tic-tac-toe')
    await page.getByRole('button', { name: 'Create New Game' }).click()
    await page.getByRole('button', { name: 'Create Game' }).click()
    // Navigate back to lobby to see the list
    await page.goto('/games/tic-tac-toe')
    await expect(page.getByRole('heading', { name: 'Available Games' })).toBeVisible()
    // Observed "Showing N of N" counter
    await expect(page.getByText(/Showing \d+ of \d+/)).toBeVisible()
  })

  // Observed: each game row has a "Join" button and a "Delete game" button
  test('each available game has Join and Delete game buttons', async ({ page }) => {
    await page.goto('/games/tic-tac-toe')
    await page.getByRole('button', { name: 'Create New Game' }).click()
    await page.getByRole('button', { name: 'Create Game' }).click()
    await page.goto('/games/tic-tac-toe')
    await expect(page.getByRole('button', { name: 'Join', exact: true }).first()).toBeVisible()
    await expect(page.getByRole('button', { name: 'Delete game' }).first()).toBeVisible()
  })
})

// ---------------------------------------------------------------------------
// Game board
//
// NOTE: "Create Game" transitions directly into the board view (observed in
// browser). We exploit that to give each test its own isolated fresh game,
// avoiding cross-test state pollution from the shared server game list.
// ---------------------------------------------------------------------------

test.describe('Tic-Tac-Toe game board', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/games/tic-tac-toe')
    await page.getByRole('button', { name: 'Create New Game' }).click()
    await page.getByRole('button', { name: 'Create Game' }).click()
    // We are now on the board with a fresh game — no navigate-back needed
  })

  // Observed: board renders exactly 9 clickable buttons (the 3×3 grid).
  // We target .aspect-square (confirmed on board cell elements in browser observation) rather
  // than .grid, because Tailwind's "grid" utility class appears on multiple containers on the
  // page and locator('.grid').first() resolves to a container with 11 buttons.
  test('renders nine board cells', async ({ page }) => {
    const cells = page.locator('.aspect-square')
    await expect(cells).toHaveCount(9)
  })

  // Observed: status text shows it is the player's turn before any move
  test('shows player turn status at game start', async ({ page }) => {
    await expect(page.getByText(/Your turn \(X\)/)).toBeVisible()
  })

  // Observed: Game Information panel shows all expected metadata fields.
  // "Current Turn:" uses a capital T in the label span; the paragraph below the board
  // uses lowercase "Current turn:" — using exact:true avoids the strict-mode collision.
  test('renders Game Information panel with all metadata', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Game Information' })).toBeVisible()
    await expect(page.getByText('Game ID:')).toBeVisible()
    await expect(page.getByText('Current Turn:', { exact: true })).toBeVisible()
    await expect(page.getByText('Status:')).toBeVisible()
    await expect(page.getByText('🎮 Playing')).toBeVisible()
    await expect(page.getByText('Players:')).toBeVisible()
    await expect(page.getByText('Player vs AI')).toBeVisible()
    await expect(page.getByText('AI Difficulty:')).toBeVisible()
    await expect(page.getByText('Started:')).toBeVisible()
  })

  // Observed: the Game ID is displayed as a <code> element with a UUID value
  test('displays a valid Game ID in the info panel', async ({ page }) => {
    const gameIdCode = page.locator('code').first()
    await expect(gameIdCode).toBeVisible()
    const text = await gameIdCode.innerText()
    expect(text).toMatch(/[0-9a-f-]{36}/)
  })

  // Observed: Game Controls section is present with three actions
  test('renders Game Controls with New Game, Delete Game, and Back to Games', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Game Controls' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'New Game' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Delete Game' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Back to Games' })).toBeVisible()
  })

  // Observed: "Back to Games" link points to the home page "/"
  test('Back to Games link navigates to home', async ({ page }) => {
    await expect(page.getByRole('link', { name: 'Back to Games' })).toHaveAttribute('href', '/')
  })

  // Observed: clicking a cell marks it with "X" and all nine cells become disabled
  test('clicking a cell places X and locks the board', async ({ page }) => {
    const cells = page.locator('.aspect-square')
    await cells.first().click()
    // The clicked cell now shows "X"
    await expect(cells.first()).toHaveText('X')
    // All 9 cells are disabled while AI is thinking
    for (let i = 0; i < 9; i++) {
      await expect(cells.nth(i)).toBeDisabled()
    }
  })

  // Observed: "🤖 AI's Turn - Board Locked" banner appears after player move
  test('shows AI turn banner after player move', async ({ page }) => {
    await page.locator('.aspect-square').first().click()
    await expect(page.getByText("🤖 AI's Turn - Board Locked")).toBeVisible()
  })

  // Observed: paragraph below the board shows "Current turn: AI thinking... (O)"
  test('updates status to AI thinking after player move', async ({ page }) => {
    await page.locator('.aspect-square').first().click()
    // Short regex to avoid fragility around the ellipsis character
    await expect(page.getByText(/AI thinking/)).toBeVisible()
  })

  // Observed: after the player moves the Game Info panel changes Current Turn to "🤖 AI".
  // exact:true because "🤖 AI" also appears as a substring in the board banner and MCP heading.
  test('updates Current Turn to AI in the info panel after player move', async ({ page }) => {
    await page.locator('.aspect-square').first().click()
    await expect(page.getByText('🤖 AI', { exact: true })).toBeVisible()
  })

  // Observed: MCP integration panel with instructions appears after player move
  test('shows MCP integration instructions while waiting for AI', async ({ page }) => {
    await page.locator('.aspect-square').first().click()
    await expect(page.getByRole('heading', { name: '🤖 AI Assistant - MCP Integration' })).toBeVisible()
    await expect(page.getByText('⏳ Waiting for AI move via MCP server')).toBeVisible()
    await expect(page.getByText('The game is paused while waiting for the AI to make a move')).toBeVisible()
  })

  // Observed: "New Game" starts a fresh game – new UUID, empty board, cells re-enabled
  test('New Game resets the board and assigns a new Game ID', async ({ page }) => {
    const oldId = await page.locator('code').first().innerText()
    await page.getByRole('button', { name: 'New Game' }).click()
    // All board cells should be re-enabled and empty on a fresh game
    const cells = page.locator('.aspect-square')
    await expect(cells.first()).toBeEnabled()
    for (let i = 0; i < 9; i++) {
      await expect(cells.nth(i)).toHaveText('')
    }
    // Game ID should have changed
    const newId = await page.locator('code').first().innerText()
    expect(newId).not.toBe(oldId)
  })
})

// ---------------------------------------------------------------------------
// Delete Game confirmation modal
// ---------------------------------------------------------------------------

test.describe('Delete Game modal', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/games/tic-tac-toe')
    await page.getByRole('button', { name: 'Create New Game' }).click()
    await page.getByRole('button', { name: 'Create Game' }).click()
    // On the board — open the delete confirmation modal
    await page.getByRole('button', { name: 'Delete Game' }).click()
  })

  // Observed: a modal dialog appears with a destructive warning message
  test('shows confirmation modal with correct heading and message', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Delete Game' })).toBeVisible()
    await expect(page.getByText('Are you sure you want to delete this tic-tac-toe game?')).toBeVisible()
    await expect(page.getByText('This action cannot be undone.')).toBeVisible()
  })

  // Observed: modal has Cancel and Delete buttons.
  // exact:true on "Delete" avoids matching the background "Delete Game" button.
  test('modal has Cancel and Delete buttons', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Cancel' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Delete', exact: true })).toBeVisible()
  })

  // Observed: clicking Cancel dismisses the modal and the game board is still visible
  test('Cancel closes the modal without deleting', async ({ page }) => {
    await page.getByRole('button', { name: 'Cancel' }).click()
    await expect(page.getByRole('heading', { name: 'Delete Game' })).not.toBeVisible()
    // Board should still be present
    await expect(page.getByRole('heading', { name: 'Game Controls' })).toBeVisible()
  })

  // Observed: clicking Delete dismisses the modal and returns to lobby state.
  // exact:true avoids matching the background "Delete Game" button.
  test('Delete confirms deletion and returns to lobby', async ({ page }) => {
    await page.getByRole('button', { name: 'Delete', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Delete Game' })).not.toBeVisible()
    await expect(page.getByRole('button', { name: 'Create New Game' })).toBeVisible()
  })
})
