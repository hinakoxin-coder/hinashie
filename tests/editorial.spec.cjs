const { test, expect } = require('@playwright/test');
const base = 'http://127.0.0.1:8765';
test('article list, tag filtering, navigation and detail', async ({page}) => {
  await page.goto(base+'/editorial.html');
  await expect(page.locator('.ed-card')).toHaveCount(1);
  await expect(page.getByRole('heading',{name:'学マス声優の年齢・学年別まとめ'})).toBeVisible();
  await page.getByRole('button',{name:'年齢考察で絞り込む'}).click();
  await expect(page.locator('.ed-card')).toHaveCount(1);
  await page.getByRole('link',{name:'記事を読む'}).click();
  await expect(page.locator('.ed-person')).toHaveCount(14);
  await page.getByRole('link',{name:'年齢考察の記事一覧へ'}).click();
  await expect(page.locator('.ed-card')).toHaveCount(1);
  await expect(page.locator('.ed-tag-filter button[data-tag="topic-age"]')).toHaveAttribute('aria-pressed','true');
});
test('search, age sort and mobile viewport', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto(base+'/editorial.html');
  await page.locator('#edSearch').fill('学園アイドルマスター');
  await expect(page.locator('.ed-card')).toHaveCount(1);
  await page.getByRole('link',{name:'記事を読む'}).click();
  await page.getByRole('button',{name:'年齢順'}).click();
  await expect(page.locator('.ed-person')).toHaveCount(14);
  await page.getByRole('searchbox',{name:'声優名・根拠を検索'}).fill('飯田ヒカル');
  await expect(page.locator('.ed-person')).toHaveCount(1);
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+2);
  expect(overflow).toBe(false);
});
