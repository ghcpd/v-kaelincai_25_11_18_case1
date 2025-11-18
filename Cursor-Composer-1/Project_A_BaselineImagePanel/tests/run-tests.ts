import { test as baseTest } from '@playwright/test'
import * as fs from 'fs'
import * as path from 'path'

const testScenarios = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../../test_scenarios.json'), 'utf-8')
)

interface TestResult {
  scenarioId: string
  passed: boolean
  error?: string
  duration: number
}

const results: TestResult[] = []

async function runTestScenario(page: any, scenario: any): Promise<TestResult> {
  const startTime = Date.now()
  const result: TestResult = {
    scenarioId: scenario.id,
    passed: false,
    duration: 0,
  }

  try {
    // Navigate to page
    await page.goto('/')

    // Execute scenario steps
    for (const step of scenario.steps) {
      if (step.action === 'upload') {
        const fileInput = page.getByTestId('file-input')
        if (step.file) {
          const testFilePath = path.join(__dirname, `../test-data/${step.file}`)
          if (fs.existsSync(testFilePath)) {
            await fileInput.setInputFiles(testFilePath)
          }
        }
      } else if (step.action === 'wait') {
        await page.waitForTimeout(step.duration || 1000)
      } else if (step.action === 'check') {
        if (step.element === 'uploaded-image') {
          await page.waitForSelector('[data-testid="uploaded-image"]', { timeout: 5000 })
        }
      }
    }

    // Verify expected output
    if (scenario.expectedOutput.imageVisible) {
      const image = page.getByTestId('uploaded-image')
      await expect(image).toBeVisible({ timeout: 5000 })
    }

    result.passed = true
  } catch (error: any) {
    result.error = error.message
    result.passed = false
  } finally {
    result.duration = Date.now() - startTime
  }

  return result
}

export { runTestScenario, results }

