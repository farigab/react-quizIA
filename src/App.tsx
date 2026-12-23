import { useEffect, useState } from 'react';
import ArrowForward from '@mui/icons-material/ArrowForwardRounded';
import Trophy from '@mui/icons-material/EmojiEventsRounded';
import Sudoku from './Sudoku';
import Art from './Art';
import { Quiz, Memory, Words, MathGame, Tic, Order } from './Games';
import '@fontsource-variable/nunito/index.css';

const games = [
  ['quiz', 'Quiz', 'Responda às perguntas', Quiz],
  ['memoria', 'Memória', 'Encontre os pares', Memory],
  ['palavras', 'Palavras', 'Organize as letras', Words],
  ['contas', 'Contas', 'Resolva os cálculos', MathGame],
  ['velha', 'Jogo da velha', 'Faça três em linha', Tic],
  ['ordem', 'Em ordem', 'Do menor ao maior', Order],
  ['sudoku', 'Blocos 9×9', 'Encaixe as peças', Sudoku],
] as const;
function read(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* session only */
  }
}
const route = () => location.hash.slice(1);
const recordKey = 'showdo_miau_highscore';
export default function App() {
  const [page, setPage] = useState(route);
  const [large, size] = useState(() => read('large') === 'true');
  const [results, update] = useState(() =>
    games.map(([slug]) => read('last-' + slug)),
  );
  useEffect(() => {
    function navigate() {
      setPage(route());
      window.scrollTo(0, 0);
    }
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
  const index = games.findIndex((g) => g[0] === page);
  const game = games[index];
  return (
    <div className={large ? 'large' : ''}>
      <header>
        <nav>
          <a className="brand" href="#">
            <svg
              width="38"
              height="38"
              viewBox="0 0 40 40"
              fill="#08705a"
              aria-hidden
            >
              {[0, 90, 180, 270].map((a) => (
                <path
                  key={a}
                  transform={`rotate(${a} 20 20)`}
                  d="M19 19H10A9 9 0 1 1 19 10Z"
                />
              ))}
            </svg>
            Boa Jogada
          </a>
          <button
            aria-label="Letras maiores"
            aria-pressed={large}
            onClick={() => {
              save('large', String(!large));
              size(!large);
            }}
          >
            A{large ? '−' : '+'}
          </button>
          <a className="results" href="#resultados">
            <Trophy /> Resultados
          </a>
        </nav>
      </header>
      <main>
        {game || page === 'resultados' ? (
          <>
            <a className="back" href="#">
              ← Todos os jogos
            </a>
            {game ? (
              <Session
                key={page}
                game={game}
                finish={(text) => {
                  save('last-' + page, text);
                  update(results.map((r, i) => (i === index ? text : r)));
                }}
              />
            ) : (
              <section>
                <h1>Últimos resultados</h1>
                <p>Recorde no quiz: {read(recordKey) || 0} de 10</p>
                {games.map(([slug, title], i) => (
                  <a className="row" key={slug} href={'#' + slug}>
                    <strong>{title}</strong>
                    {results[i] || 'Jogar'} <ArrowForward />
                  </a>
                ))}
              </section>
            )}
          </>
        ) : (
          <>
            <h1>Escolha seu jogo</h1>
            <p>Jogue no seu ritmo, sem limite de tempo.</p>
            <div className="catalog">
              {games.map(([slug, title, hint], i) => (
                <a className={'game-' + slug} key={slug} href={'#' + slug}>
                  <div className="picture">
                    <Art id={i} />
                  </div>
                  <div className="caption">
                    <strong>{title}</strong>
                    <span>{hint}</span>
                    <i>
                      <ArrowForward />
                    </i>
                  </div>
                </a>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
function Session({
  game,
  finish,
}: {
  game: (typeof games)[number];
  finish: (s: string) => void;
}) {
  const Game = game[3];
  const [result, set] = useState('');
  return (
    <section>
      <h1>{game[1]}</h1>
      {result ? (
        <div role="status">
          <Trophy style={{ color: '#cb8000', fontSize: 72 }} />
          <h2>{result}</h2>
          <button className="primary" onClick={() => set('')}>
            Jogar de novo
          </button>
          <a className="back" href="#">
            Escolher outro jogo
          </a>
        </div>
      ) : (
        <Game
          done={(s, score) => {
            if (
              game[0] === 'quiz' &&
              score !== undefined &&
              score > Number(read(recordKey))
            ) {
              save(recordKey, String(score));
              s = 'Novo recorde! ' + s;
            }
            finish(s);
            set(s);
            window.scrollTo(0, 0);
          }}
        />
      )}
    </section>
  );
}
