import { access, readFile, readdir } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { siteConfig } from '../src/config/site';

const builtPage = (path: string) => new URL(`../dist/${path}`, import.meta.url);

async function builtHtmlFiles(directory = new URL('../dist/', import.meta.url)): Promise<URL[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(entries.map((entry) => {
    const entryUrl = new URL(entry.name + (entry.isDirectory() ? '/' : ''), directory);
    if (entry.isDirectory()) return builtHtmlFiles(entryUrl);
    return entry.name.endsWith('.html') ? [entryUrl] : [];
  }));

  return files.flat();
}

describe('static site routes', () => {
  it.each([
    'index.html',
    'knowledge-hub/index.html',
    'knowledge-hub/context-engineering/index.html',
    'playbooks/index.html',
    'blog/index.html',
    'laboratorio/index.html',
    'recursos/index.html',
    'tags/ai-coding/index.html',
    'live-projects/index.html',
    'now/index.html',
    'search/index.html',
    'rss.xml',
    'sitemap-index.xml',
    'robots.txt',
    'pagefind/pagefind.js',
    'pagefind/pagefind-entry.json'
  ])('builds %s', async (path) => {
    await expect(access(builtPage(path))).resolves.toBeUndefined();
  });

  it('links every public collection from the secondary navigation', async () => {
    const html = await readFile(builtPage('index.html'), 'utf8');
    const footer = html.match(/<footer class="site-footer">(?<footer>[\s\S]*?)<\/footer>/)?.groups?.footer ?? '';

    for (const href of [
      '/knowledge-hub/',
      '/playbooks/',
      '/blog/',
      '/laboratorio/',
      '/live-projects/',
      '/recursos/',
      '/now/'
    ]) {
      expect(footer).toContain(`href="${href}"`);
    }
  });

  it('does not generate a route for an unknown tag', async () => {
    await expect(access(builtPage('tags/etiqueta-desconocida/index.html'))).rejects.toMatchObject({ code: 'ENOENT' });
  });

  it('renders date-only article dates on their declared calendar day', async () => {
    const html = await readFile(builtPage('knowledge-hub/context-engineering/index.html'), 'utf8');

    expect(html).toContain('Publicado el 24 de julio de 2026');
    expect(html).not.toContain('Publicado el 23 de julio de 2026');
  });

  it('publishes only the allowed editorial collections in RSS', async () => {
    const rss = await readFile(builtPage('rss.xml'), 'utf8');

    expect(rss).toContain('/blog/documentar-para-reutilizar/');
    expect(rss).toContain('/knowledge-hub/context-engineering/');
    expect(rss).toContain('/playbooks/content-review/');
    expect(rss).not.toContain('/laboratorio/quality-first-web-projects/');
    expect(rss).not.toContain('/recursos/public-content-checklist/');
  });

  it('allows public crawling and advertises the canonical sitemap', async () => {
    const robots = await readFile(builtPage('robots.txt'), 'utf8');

    expect(robots).toBe([
      'User-agent: *',
      'Allow: /',
      'Sitemap: https://malaface.github.io/sitemap-index.xml',
      ''
    ].join('\n'));
  });

  it('emits Person and WebSite structured data, with BlogPosting only for articles', async () => {
    const homeHtml = await readFile(builtPage('index.html'), 'utf8');
    const articleHtml = await readFile(builtPage('knowledge-hub/context-engineering/index.html'), 'utf8');
    const structuredData = (html: string) => {
      const json = html.match(/<script type="application\/ld\+json">(?<json>[\s\S]*?)<\/script>/)?.groups?.json;

      expect(json).toBeDefined();
      return JSON.parse(json ?? '{}') as { '@graph'?: Array<{ '@type'?: string }> };
    };

    const homeTypes = structuredData(homeHtml)['@graph']?.map((entry) => entry['@type']);
    const articleTypes = structuredData(articleHtml)['@graph']?.map((entry) => entry['@type']);

    expect(homeTypes).toEqual(expect.arrayContaining(['Person', 'WebSite']));
    expect(homeTypes).not.toContain('BlogPosting');
    expect(articleTypes).toEqual(expect.arrayContaining(['Person', 'WebSite', 'BlogPosting']));
  });

  it('ships an accessible local search entry point', async () => {
    const html = await readFile(builtPage('search/index.html'), 'utf8');

    expect(html).toContain('<dialog');
    expect(html).toContain('aria-label="Buscar en el sitio"');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain('/pagefind/pagefind.js');
    expect(html).toMatch(/<main[^>]*id="content"[^>]*data-pagefind-body>/);
  });

  it('leads the home page with audiences and desired outcomes', async () => {
    const html = await readFile(builtPage('index.html'), 'utf8');
    const heroHeading = html.match(/<h1[^>]*id="hero-title"[^>]*>(?<heading>[\s\S]*?)<\/h1>/)?.groups?.heading;

    expect(heroHeading).toContain('Más alcance');
    expect(heroHeading).toContain('mejor seguimiento');
    expect(html).toContain('profesionales de la salud');
    expect(html).toContain('negocios familiares');
    expect(html).toContain('PYMEs de servicios');
    expect(html).toContain('mejor seguimiento');
    expect(html).toContain('gestión financiera');
    expect(html).toContain('tareas repetitivas');
    expect(html).toContain('no resultados concluidos');
  });

  it('distributes home calls to action across projects, resources, blog, contact and guides', async () => {
    const html = await readFile(builtPage('index.html'), 'utf8');

    expect(html).toContain('href="/live-projects/">Ver proyectos');
    expect(html).toContain('href="/recursos/">Explorar recursos');
    expect(html).toContain('href="/blog/">Ir al Blog');
    expect(html).toContain('href="/contacto/">Contactar');
    expect(html).toContain('href="/playbooks/">Abrir Guías');
    expect(html).not.toContain('>Explorar conocimiento');
    expect(html).not.toContain('>Ir a Conocimiento');
  });

  it('shows Akiref on Inicio and every approved page on Proyectos', async () => {
    const homeHtml = await readFile(builtPage('index.html'), 'utf8');
    const projectsHtml = await readFile(builtPage('live-projects/index.html'), 'utf8');

    expect(homeHtml).toContain('href="https://akiref.com/"');
    for (const [name, url] of [
      ['Akiref', 'https://akiref.com/'],
      ['Akiautomatiza', 'https://akiautomatiza.malacaran8n.uk/'],
      ['Fractura Superada', 'https://fractura-superada.malacaran8n.uk/'],
      ['Granmex', 'https://www.youtube.com/channel/UCHRmxWLzAXUTZJshVFdxmXQ']
    ]) {
      expect(projectsHtml).toContain(name);
      expect(projectsHtml).toContain(`href="${url}"`);
      if (name !== 'Akiref') expect(homeHtml).not.toContain(url);
    }
    expect(homeHtml).toContain('Publicaciones recientes');
    expect(homeHtml).not.toContain(siteConfig.github);
    expect(projectsHtml).not.toContain(siteConfig.github);
  });

  it('never links the retired project domains', async () => {
    for (const fileUrl of await builtHtmlFiles()) {
      const html = await readFile(fileUrl, 'utf8');

      expect(html, fileUrl.pathname).not.toMatch(/(?:nexus-hvac|t-ethos)\.malacaran8n\.uk/);
    }
  });

  it('routes each need on Contacto to a working form', async () => {
    const html = await readFile(builtPage('contacto/index.html'), 'utf8');

    for (const url of [
      'https://akiref.com/cotizador',
      'https://akiref.com/contacto',
      'https://akiautomatiza.malacaran8n.uk/salud#contacto',
      'https://akiautomatiza.malacaran8n.uk/pymes#contacto',
      'https://akiautomatiza.malacaran8n.uk/oficios#contacto'
    ]) {
      expect(html).toContain(`href="${url}"`);
    }
  });

  it('shares a raster social image that social networks can display', async () => {
    const html = await readFile(builtPage('index.html'), 'utf8');

    expect(html).toContain('property="og:image" content="https://malaface.github.io/og-default.png"');
    await expect(access(builtPage('og-default.png'))).resolves.toBeUndefined();
  });

  it('presents the professional profile on Sobre mí', async () => {
    const html = await readFile(builtPage('sobre-mi/index.html'), 'utf8');

    expect(html).toContain('Ingeniería Electromecánica');
    expect(html).toContain('Áreas de conocimiento');
    expect(html).toContain('Refrigeración y aire acondicionado');
    expect(html).toContain('Dibujo técnico con AutoCAD');
    expect(html).toContain('Automatización de procesos');
    expect(html).toContain('Lenguajes, frameworks y software');
    expect(html).toContain('Fortalezas y habilidades');
    expect(html).toContain('href="/live-projects/"');
  });

  it('keeps the configured GitHub profile exclusive to Contacto', async () => {
    for (const fileUrl of await builtHtmlFiles()) {
      const relativePath = fileUrl.pathname.split('/dist/').at(-1);
      const html = await readFile(fileUrl, 'utf8');

      if (relativePath === 'contacto/index.html') {
        expect(html, relativePath).toContain(siteConfig.github);
      } else {
        expect(html, relativePath).not.toContain(siteConfig.github);
      }
    }
  });
});
