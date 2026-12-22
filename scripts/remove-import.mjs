// Run by film-prep.mjs reset through ../tools/pw: presses "Remove imported rows" on the setup page, if there are any.
await page.goto(`${site}/jira/settings/apps/5fea41b1-4b21-4461-aa39-59edcbe3d0b1/1852869d-9f2c-4143-a349-6c43c7fbd15f`, { waitUntil: 'domcontentloaded' });
await page.getByRole('tab', { name: 'Fleet' }).click({ timeout: 40000 });
await page.getByText('Import your own fleet').waitFor({ timeout: 15000 });
const button = page.getByRole('button', { name: 'Remove imported rows' });
if (await button.count()) {
  await button.click();
  await button.waitFor({ state: 'detached', timeout: 25000 });
  console.log('Removed the imported fleet rows.');
} else console.log('No imported fleet rows.');
