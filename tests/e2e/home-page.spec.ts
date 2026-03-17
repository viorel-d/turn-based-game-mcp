/**
 * E2E equivalent of web/src/app/page.test.tsx
 *
 * The Jest tests rendered the HomePage component in isolation (jsdom), mocking
 * next/link and @turn-based-mcp/shared. These Playwright tests hit the real
 * running app in a browser, so they verify the same user-visible intent — content
 * is present and navigation links are correct — but against the actual rendered
 * HTML, real routing, and live data from the shared package.
 */

import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('renders the hero heading', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 1, name: 'Welcome to Turn-Based Games' })).toBeVisible()
})

test('renders Tic-Tac-Toe game card', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Tic-Tac-Toe' })).toBeVisible()
  await expect(page.getByText('Classic 3x3 grid game. Get three in a row to win!')).toBeVisible()
})

test('renders Rock Paper Scissors game card', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Rock Paper Scissors' })).toBeVisible()
  await expect(page.getByText('Best of 3 rounds. Rock beats scissors, scissors beats paper, paper beats rock!')).toBeVisible()
})

test('renders Play Now links for both games', async ({ page }) => {
  const links = page.getByRole('link', { name: /play now/i })
  await expect(links).toHaveCount(2)
  await expect(links.nth(0)).toHaveAttribute('href', '/games/tic-tac-toe')
  await expect(links.nth(1)).toHaveAttribute('href', '/games/rock-paper-scissors')
})

test('renders the How It Works section', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 2, name: 'How It Works' })).toBeVisible()
})
