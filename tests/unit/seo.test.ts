import { describe, expect, it } from 'vitest';
import { newsArticleJsonLd, productJsonLd } from '@/lib/seo';
import { newsArticleSchema } from '@/schemas/news';
import { productSchema } from '@/schemas/product';
import mango from '@/content/news/frozen-mango.json';
import broccoli from '@/content/products/broccoli.json';

describe('structured data matches the content', () => {
  it('describes department authors as organizations', () => {
    const article = newsArticleSchema.parse(mango);
    expect(newsArticleJsonLd(article, 'en', 'Montana').author).toMatchObject({
      '@type': 'Organization',
      name: article.authorBio?.name?.en,
    });
  });

  it('uses ProductGroup and hasVariant for varieties, and Product otherwise', () => {
    const product = productSchema.parse(broccoli);
    const data = productJsonLd(product, 'en');
    expect(data['@type']).toBe('ProductGroup');
    expect(data.hasVariant).toHaveLength(product.varieties.length);
    expect(data).not.toHaveProperty('hasVariation');
    const single = productJsonLd({ ...product, varieties: [] }, 'en');
    expect(single['@type']).toBe('Product');
    expect(single).not.toHaveProperty('hasVariant');
  });
});
