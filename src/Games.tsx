import { useState, useRef, useEffect } from 'react';
type Props = { done: (result: string, score?: number) => void };
function mix<T>(items: T[]) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
type Question = {
  question: string;
  choices: string[];
  answerIndex: number;
  explanation?: string;
};
function make(question: string, ...options: string[]) {
  const choices = mix(options);
  return { question, choices, answerIndex: choices.indexOf(options[0]) };
}
function local() {
  return mix([
    make(
      'Quem escreveu Dom Casmurro?',
      'Machado de Assis',
      'Jorge Amado',
      'José de Alencar',
    ),
    make('Qual é a capital de Goiás?', 'Goiânia', 'Palmas', 'Cuiabá'),
    make(
      'Qual planeta é conhecido como planeta vermelho?',
      'Marte',
      'Vênus',
      'Júpiter',
    ),
    make('Quantos lados tem um hexágono?', '6', '5', '8'),
    make(
      'Qual destes instrumentos tem teclas?',
      'Acordeão',
      'Violino',
      'Pandeiro',
    ),
    make('Em qual estado fica Ouro Preto?', 'Minas Gerais', 'Bahia', 'Paraná'),
    make(
      'Qual é o maior oceano do planeta?',
      'Pacífico',
      'Atlântico',
      'Índico',
    ),
    make(
      'Quem pintou o quadro Abaporu?',
      'Tarsila do Amaral',
      'Anita Malfatti',
      'Di Cavalcanti',
    ),
    make(
      'Qual fruta dá origem à passa tradicional do panetone?',
      'Uva',
      'Ameixa',
      'Maçã',
    ),
    make('Quantos anos tem um século?', '100', '10', '50'),
    make(
      'Qual destes animais é um mamífero?',
      'Golfinho',
      'Tubarão',
      'Sardinha',
    ),
    make('Qual país tem Lisboa como capital?', 'Portugal', 'Espanha', 'Itália'),
    make('Qual destes metais tem símbolo Au?', 'Ouro', 'Prata', 'Alumínio'),
    make('De qual planta vem a tapioca?', 'Mandioca', 'Milho', 'Trigo'),
  ]).slice(0, 10);
}
function Round({ questions, done }: { questions: Question[] } & Props) {
  const [n, next] = useState(0),
    [choice, pick] = useState(-1),
    [score, count] = useState(0);
  const { question, choices, answerIndex, explanation } = questions[n];
  const answered = choice >= 0;
  const feedback = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (answered) feedback.current?.scrollIntoView({ block: 'nearest' });
  }, [answered]);
  return (
    <>
      <p>
        {n + 1} de {questions.length} · Acertos: {score}
      </p>
      <progress value={n + Number(answered)} max={questions.length} />
      <h2>{question}</h2>
      {choices.map((c, i) => (
        <button
          key={i}
          disabled={answered}
          className={
            answered && i === answerIndex ? 'good' : choice === i ? 'bad' : ''
          }
          onClick={() => {
            pick(i);
            if (i === answerIndex) count(score + 1);
          }}
        >
          {answered && i === answerIndex ? '✓ ' : choice === i ? '✗ ' : ''}
          {c}
        </button>
      ))}
      <div role="status" ref={feedback}>
        {answered && (
          <>
            <p>
              {choice === answerIndex
                ? 'Você acertou!'
                : 'Resposta certa: ' + choices[answerIndex]}{' '}
              {explanation}
            </p>
            <button
              className="primary"
              onClick={() => {
                if (n + 1 === questions.length)
                  done(score + ' de ' + questions.length + ' acertos', score);
                else {
                  next(n + 1);
                  pick(-1);
                  window.scrollTo(0, 0);
                }
              }}
            >
              {n + 1 === questions.length ? 'Ver resultado' : 'Continuar'}
            </button>
          </>
        )}
      </div>
    </>
  );
}
export function Quiz({ done }: Props) {
  const [questions, set] = useState<Question[]>([]);
  const [status, message] = useState('');
  const ctrl = useRef<AbortController | null>(null);
  useEffect(() => () => ctrl.current?.abort(), []);
  async function load(theme: string) {
    if (!theme.trim()) return;
    message('Preparando perguntas…');
    const controller = new AbortController();
    ctrl.current = controller;
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const res = await fetch(
        (import.meta.env.VITE_SERVER_BASE || '') + '/api/generate-questions',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ theme, count: 10 }),
          signal: controller.signal,
        },
      );
      const data = await res.json();
      const list: Question[] = data.questions;
      if (
        !res.ok ||
        !Array.isArray(list) ||
        !list.length ||
        !list.every(
          (q) =>
            typeof q.question === 'string' &&
            Array.isArray(q.choices) &&
            q.choices.length > 1 &&
            q.choices.every((c) => typeof c === 'string') &&
            Number.isInteger(q.answerIndex) &&
            q.choices[q.answerIndex] &&
            (!q.explanation || typeof q.explanation === 'string'),
        )
      )
        throw Error();
      set(mix(list).slice(0, 10));
    } catch {
      message('Tema indisponível. Tente outro ou jogue conhecimentos gerais.');
    } finally {
      clearTimeout(timer);
    }
  }
  const topics = [
    'Cinema',
    'Ciências',
    'Contabilidade',
    'Diversos',
    'Enfermagem',
    'Geografia',
    'História',
    'Literatura',
    'Matemática',
    'MPB',
  ];
  if (questions.length) return <Round questions={questions} done={done} />;
  if (status.startsWith('Preparando'))
    return (
      <>
        <p role="status">{status}</p>
        <button onClick={() => ctrl.current?.abort()}>Cancelar</button>
      </>
    );
  return (
    <>
      <p>10 perguntas por partida</p>
      <button className="primary" onClick={() => set(local())}>
        Conhecimentos gerais
      </button>
      <h2>Temas com IA</h2>
      <p role="status">{status}</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          load(String(new FormData(e.currentTarget).get('tema')).trim());
        }}
      >
        <input
          name="tema"
          aria-label="Seu tema"
          placeholder="Digite um tema"
          required
          pattern=".*\S.*"
        />
        <button>Jogar</button>
      </form>
      <button onClick={() => load(mix(topics)[0])}>Sortear tema</button>
      <div className="two">
        {topics.map((t) => (
          <button key={t} onClick={() => load(t)}>
            {t}
          </button>
        ))}
      </div>
    </>
  );
}
export function MathGame({ done }: Props) {
  const [questions] = useState(() =>
    Array.from({ length: 10 }, (_, i) => {
      const a = 10 + Math.floor(Math.random() * 40),
        b = 2 + Math.floor(Math.random() * 9);
      const result = i % 2 ? a - b : a + b;
      return make(
        a + (i % 2 ? ' − ' : ' + ') + b + ' = ?',
        String(result),
        String(result + 2),
        String(result - 1),
        String(result + 5),
      );
    }),
  );
  return <Round questions={questions} done={done} />;
}
export function Memory({ done }: Props) {
  const [cards] = useState(() => {
    const faces = mix([
      '🍓',
      '🚗',
      '🌻',
      '🐸',
      '🐳',
      '🍇',
      '⚽',
      '🎸',
      '🍉',
      '🦋',
    ]).slice(0, 6);
    return mix([...faces, ...faces]);
  });
  const [open, show] = useState<number[]>([]),
    [found, match] = useState<number[]>([]),
    [tries, count] = useState(0);
  function flip(i: number) {
    if (!open.length) return show([i]);
    count(tries + 1);
    if (cards[i] === cards[open[0]]) {
      if (found.length === 10)
        return done('6 pares em ' + (tries + 1) + ' tentativas');
      match([...found, ...open, i]);
      show([]);
    } else show([...open, i]);
  }
  return (
    <>
      <p>Vire duas cartas para encontrar um par.</p>
      <p role="status">
        {found.length / 2} de 6 pares · Tentativas: {tries}
      </p>
      <div className="grid cards">
        {cards.map((c, i) => {
          const visible = open.includes(i) || found.includes(i);
          return (
            <button
              key={i}
              aria-label={'Carta ' + (i + 1) + (visible ? ' ' + c : '')}
              className={found.includes(i) ? 'good' : visible ? '' : 'hidden'}
              disabled={visible}
              onClick={() => {
                if (open.length === 2) show([i]);
                else flip(i);
              }}
            >
              {visible ? c : '?'}
            </button>
          );
        })}
      </div>
      {open.length === 2 && (
        <button className="primary" onClick={() => show([])}>
          Virar de volta
        </button>
      )}
    </>
  );
}
export function Words({ done }: Props) {
  const [[word, hint]] = useState(
    () =>
      mix([
        ['JANELA', 'Por ela vemos a rua de dentro de casa'],
        ['CAMISA', 'Roupa com mangas'],
        ['BANANA', 'Fruta que cresce em pencas'],
        ['GIRAFA', 'Animal de pescoço comprido'],
        ['VIOLÃO', 'Instrumento de seis cordas'],
        ['PIPOCA', 'Lanche feito com milho'],
        ['PRAIA', 'Lugar com areia e mar'],
        ['LIVRO', 'Tem páginas e capa'],
        ['CHUVA', 'Água que cai das nuvens'],
        ['JARDIM', 'Lugar para cultivar flores'],
        ['RELÓGIO', 'Mostra as horas'],
        ['ABACAXI', 'Fruta com coroa'],
      ])[0],
  );
  const [letters] = useState(() => {
    const l = mix([...word]);
    return l.join('') === word ? l.reverse() : l;
  });
  const [used, set] = useState<number[]>([]);
  const value = used.map((i) => letters[i]).join('');
  return (
    <>
      <p>Toque nas letras para formar a palavra.</p>
      <h2>{hint}</h2>
      <h2 aria-live="polite">
        {[...word].map((_, i) => value[i] || '_').join(' ')}
      </h2>
      <div className="letters">
        {letters.map((c, i) => (
          <button
            disabled={used.includes(i)}
            key={i}
            onClick={() => {
              if (value + c === word) done('Acertou! ' + word);
              else set([...used, i]);
            }}
          >
            {c}
          </button>
        ))}
      </div>
      <p role="status">
        {value.length === word.length ? 'Tente outra ordem.' : ''}
      </p>
      <button disabled={!used.length} onClick={() => set(used.slice(0, -1))}>
        Apagar última letra
      </button>
      <button onClick={() => set([])}>Limpar</button>
      <button
        className="primary"
        onClick={() => {
          const i = [...word].findIndex((c, j) => c !== value[j]);
          const prefix = used.slice(0, i);
          const corrected = [
            ...prefix,
            letters.findIndex((c, j) => c === word[i] && !prefix.includes(j)),
          ];
          if (corrected.length === word.length) done('Com ajuda: ' + word);
          else set(corrected);
        }}
      >
        Dica de letra
      </button>
    </>
  );
}
export function Order({ done }: Props) {
  const [numbers] = useState(() =>
    mix(Array.from({ length: 16 }, (_, i) => i + 1)),
  );
  const [next, set] = useState(1),
    [errors, count] = useState(0),
    [wrong, mark] = useState(0);
  return (
    <>
      <p>Toque nos números do 1 ao 16.</p>
      <h2 role="status">
        {wrong ? 'Tente de novo. ' : ''}Procure o {next}
      </h2>
      <div className="grid">
        {numbers.map((n) => (
          <button
            key={n}
            disabled={n < next}
            className={wrong === n ? 'bad' : n < next ? 'good' : ''}
            onClick={() => {
              if (n !== next) {
                mark(n);
                count(errors + 1);
              } else if (n === 16) done('16 números · Erros: ' + errors);
              else {
                set(next + 1);
                mark(0);
              }
            }}
          >
            {n}
          </button>
        ))}
      </div>
    </>
  );
}
const lines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];
function win(board: string[], symbol: string) {
  return lines.some((line) => line.every((i) => board[i] === symbol));
}
export function Tic({ done }: Props) {
  const [board, set] = useState<string[]>(Array(9).fill(''));
  const result = win(board, 'X')
    ? 'Você venceu!'
    : win(board, 'O')
      ? 'O celular venceu'
      : board.every(Boolean)
        ? 'Empate'
        : '';
  function play(i: number) {
    const b = [...board];
    b[i] = 'X';
    const free = mix(b.map((_, j) => j).filter((j) => !b[j]));
    function strategy(symbol: string) {
      return free.find((j) =>
        win(
          b.map((v, k) => (k === j ? symbol : v)),
          symbol,
        ),
      );
    }
    if (!win(b, 'X') && free.length)
      b[strategy('O') ?? strategy('X') ?? free[0]] = 'O';
    set(b);
  }
  return (
    <>
      <p>
        Você joga com X. Faça uma linha, coluna ou diagonal antes do celular.
      </p>
      <div className="grid tic">
        {board.map((v, i) => (
          <button
            key={i}
            aria-label={'Casa ' + (i + 1) + ' ' + v}
            disabled={!!result || !!v}
            className={v === 'O' ? 'circle' : ''}
            onClick={() => play(i)}
          >
            {v}
          </button>
        ))}
      </div>
      <h2 role="status">{result || 'Sua vez'}</h2>
      {result && (
        <button className="primary" onClick={() => done(result)}>
          Concluir
        </button>
      )}
    </>
  );
}
