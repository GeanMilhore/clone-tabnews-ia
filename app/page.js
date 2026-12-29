import { Suspense } from 'react';
import Confetti from '../components/Confetti';

async function getPublishedContentCount() {
  try {
    const response = await fetch('https://www.tabnews.com.br/api/v1/contents?strategy=new&per_page=1', {
      next: { revalidate: 60 },
    });
    const totalHeader = response.headers.get('x-pagination-total-rows');
    const total = totalHeader === null ? NaN : Number(totalHeader);

    return response.ok && Number.isFinite(total) ? total : null;
  } catch {
    return null;
  }
}

async function ContentCount() {
  const contentCount = await getPublishedContentCount();

  return (
    <p className="content-count" aria-live="polite">
      {contentCount === null
        ? 'Não foi possível consultar o total de conteúdos agora.'
        : `${contentCount.toLocaleString('pt-BR')} conteúdos publicados no TabNews`}
    </p>
  );
}

export default function HomePage() {
  return (
    <main className="construction-page">
      <Confetti />
      <section className="construction-card" aria-labelledby="page-title">
        <span className="construction-label">TabNews · em construção</span>
        <h1 id="page-title">Em Construção</h1>
        <p className="construction-message">
          Estamos neste exato momento reconstruindo o TabNews, um lugar na internet para quem
          trabalha com tecnologia e precisa consumir conteúdos com valor concreto
        </p>
        <Suspense fallback={<p className="content-count">Consultando conteúdos…</p>}>
          <ContentCount />
        </Suspense>
        <a className="official-link" href="https://www.tabnews.com.br/">
          Acesse o site oficial <span aria-hidden="true">↗</span>
        </a>
      </section>
    </main>
  );
}
