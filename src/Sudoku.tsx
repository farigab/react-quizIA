import { useRef, useState } from 'react';
import {
  dx,
  dy,
  fits,
  fresh,
  place,
  playable,
  shapes,
  type Game,
} from './puzzle';
import './sudoku.css';

const key = 'blocos-v1';
function restore(): Game {
  try {
    const game = JSON.parse(localStorage.getItem(key) || 'null');
    if (
      game?.board?.length === 81 &&
      game.tray.length === 3 &&
      game.tray.every((id: number) => id === -1 || shapes[id]) &&
      playable(game)
    )
      return { ...game, level: game.level ?? 1 };
  } catch {
    /* Storage may be unavailable. */
  }
  return fresh();
}
function save(game: Game | null) {
  try {
    if (game) localStorage.setItem(key, JSON.stringify(game));
    else localStorage.removeItem(key);
  } catch {
    /* Play in memory. */
  }
}
function best() {
  try {
    return Number(localStorage.getItem('blocos-best'));
  } catch {
    return 0;
  }
}
export default function Sudoku({ done }: { done: (text: string) => void }) {
  const [game, set] = useState(restore);
  const [record, setRecord] = useState(best);
  const [undo, remember] = useState<Game | null>(null);
  const [slot, select] = useState(-1);
  const [hover, aim] = useState(-1);
  const [message, say] = useState('');
  const [menu, toggle] = useState(false);
  const [won, celebrate] = useState(0);
  const drag = useRef<{
    x: number;
    y: number;
    moved: boolean;
    id: number;
  } | null>(null);
  const { board, tray, score } = game;
  const active = tray[slot] ?? -1;
  const valid = fits(board, active, hover);
  function choose(i: number) {
    select(i);
    aim(-1);
    say('');
  }
  function put(i: number, at: number) {
    if (i < 0) {
      say('Escolha uma peça abaixo.');
      return;
    }
    const move = place(game, i, at);
    if (!move) {
      say('Não cabe aqui. Tente outra posição.');
      return;
    }
    const { next, points, cleared } = move;
    if (next.score > record) {
      setRecord(next.score);
      try {
        localStorage.setItem('blocos-best', String(next.score));
      } catch {
        /* In memory only. */
      }
    }
    if (!playable(next)) {
      save(null);
      done('Nível ' + game.level + ' · ' + next.score + ' pontos');
      return;
    }
    remember(cleared ? null : game);
    set(next);
    save(next);
    choose(-1);
    if (cleared) {
      celebrate(points);
      return;
    }
    say('+' + points + ' pontos · Escolha outra peça');
  }
  function target(x: number, y: number) {
    const cell = document
      .elementFromPoint(x, y)
      ?.closest<HTMLElement>('[data-cell]');
    return cell ? Number(cell.dataset.cell) : -1;
  }
  return (
    <div className="sudoku">
      <div className="sudokuBar">
        <strong>Nível {game.level}</strong>
        <span>{score} pts</span>
        <button onClick={() => toggle(!menu)}>
          {menu ? 'Voltar' : 'Novo jogo'}
        </button>
      </div>
      {menu ? (
        <div className="newGame">
          <h2>Começar outra partida?</h2>
          <p>Você perderá o progresso atual.</p>
          <button
            onClick={() => {
              const next = fresh();
              save(next);
              set(next);
              celebrate(0);
              remember(null);
              choose(-1);
              toggle(false);
            }}
          >
            Começar de novo
          </button>
          <button onClick={() => toggle(false)}>Continuar partida</button>
        </div>
      ) : won ? (
        <div className="victory" role="status">
          <h2>Nível {game.level - 1} concluído!</h2>
          <strong>+{won} pontos</strong>
          <p>Você fez {score} pontos no total.</p>
          <button className="primary" onClick={() => celebrate(0)}>
            Jogar nível {game.level} →
          </button>
        </div>
      ) : (
        <>
          <div className="objective">
            Complete uma linha, coluna ou quadrado de 3 × 3.
          </div>
          <div
            className="woodBoard"
            role="group"
            aria-label="Tabuleiro de blocos"
          >
            {board.map((v, i) => {
              const preview = valid && shapes[active].includes(i - hover);
              return (
                <button
                  key={i}
                  data-cell={i}
                  aria-label={`Linha ${Math.floor(i / 9) + 1}, coluna ${1 + (i % 9)}, ${v ? 'ocupada' : 'vazia'}`}
                  className={
                    preview
                      ? hover === i
                        ? 'preview anchor'
                        : 'preview'
                      : hover === i && active >= 0
                        ? 'invalid'
                        : v
                          ? 'brick tone' + v
                          : ''
                  }
                  onMouseEnter={() => aim(i)}
                  onMouseLeave={() => aim(-1)}
                  onClick={() => put(slot, i)}
                />
              );
            })}
          </div>
          <div className="guide" role="status">
            {message ||
              (active < 0
                ? 'Arraste uma peça ou toque nela.'
                : 'Toque onde vai a parte com o ponto.')}
          </div>
          <div className="tray">
            {tray.map((id, i) => {
              if (id < 0) return <div key={i} />;
              const shape = shapes[id];
              const left = Math.min(...shape.map(dx));
              const width = Math.max(...shape.map(dx)) - left + 1;
              const height = Math.max(...shape.map(dy)) + 1;
              const possible = board.some((_, j) => fits(board, id, j));
              return (
                <button
                  key={i}
                  disabled={!possible}
                  aria-pressed={slot === i}
                  aria-label={
                    'Peça ' + (i + 1) + ', ' + shape.length + ' blocos'
                  }
                  onClick={(e) => {
                    if (e.detail === 0) choose(i);
                  }}
                  onPointerDown={(e) => {
                    if (drag.current || e.button !== 0) return;
                    drag.current = {
                      x: e.clientX,
                      y: e.clientY,
                      moved: false,
                      id: e.pointerId,
                    };
                    e.currentTarget.setPointerCapture(e.pointerId);
                    choose(i);
                  }}
                  onPointerMove={(e) => {
                    const d = drag.current;
                    if (!d || d.id !== e.pointerId) return;
                    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 7)
                      d.moved = true;
                    if (d.moved) aim(target(e.clientX, e.clientY));
                  }}
                  onLostPointerCapture={(e) => {
                    if (drag.current?.id === e.pointerId) {
                      drag.current = null;
                      aim(-1);
                    }
                  }}
                  onPointerUp={(e) => {
                    const d = drag.current;
                    if (!d || d.id !== e.pointerId) return;
                    drag.current = null;
                    aim(-1);
                    const at = target(e.clientX, e.clientY);
                    if (d.moved && at >= 0) put(i, at);
                  }}
                >
                  <span
                    style={{
                      gridTemplateColumns: 'repeat(' + width + ',1fr)',
                      aspectRatio: width + '/' + height,
                      width:
                        'min(' +
                        width * 23 +
                        'px, 100%, ' +
                        (width * 75) / height +
                        'px)',
                    }}
                  >
                    {shape.map((offset) => (
                      <b
                        key={offset}
                        className={'brick tone' + (i + 1)}
                        style={{
                          gridColumn: dx(offset) - left + 1,
                          gridRow: dy(offset) + 1,
                        }}
                      />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="tools">
            <button
              disabled={!undo}
              onClick={() => {
                if (undo) {
                  set(undo);
                  save(undo);
                  remember(null);
                  choose(-1);
                }
              }}
            >
              ↶ Desfazer
            </button>
            <button
              onClick={() => {
                for (const i of slot < 0 ? [0, 1, 2] : [slot]) {
                  const at = board.findIndex((_, j) => fits(board, tray[i], j));
                  if (at >= 0) {
                    choose(i);
                    aim(at);
                    say('Toque na casa com o ponto para encaixar.');
                    return;
                  }
                }
              }}
            >
              Dica
            </button>
          </div>
          <div>Recorde: {record} pontos</div>
          <details>
            <summary>Como jogar</summary>Arraste a peça até o tabuleiro ou toque
            nela e depois na casa onde ficará o ponto. Complete linhas, colunas
            ou quadrados de 3 × 3 para avançar um nível e ganhar um novo
            tabuleiro. As cores podem se misturar. Use as três peças para
            receber novas. Cada bloco vale um ponto, cada grupo completo vale
            dez e cada grupo extra na mesma jogada rende mais cinco. A partida
            termina quando nenhuma peça cabe.
          </details>
        </>
      )}
    </div>
  );
}
