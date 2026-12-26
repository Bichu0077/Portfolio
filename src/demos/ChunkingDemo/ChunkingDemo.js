import React, { useId, useMemo, useState } from 'react';
import DetectionBox from '../../components/DetectionBox/DetectionBox';
import DemoFrame from '../DemoFrame/DemoFrame';
import { CHUNKS, PARAGRAPH, QUERIES, STAGES, STAGE_INDEX, STRATEGIES, VERDICTS, nextEventTime, planRun, stateAt } from './chunking';
import styles from './ChunkingDemo.module.css';

const endsSentence = (text) => /[.?!]$/.test(text);

function Chunk({ chunk, score, showScore, retrieved }) {
  const rest = chunk.overlap ? chunk.text.slice(chunk.overlap.length) : chunk.text;
  return (
    <li
      className={[styles.chunk, chunk.id % 2 === 0 && styles.alt, retrieved && styles.retrieved].filter(Boolean).join(' ')}
      data-chunk={chunk.id}
    >
      <span className={styles.chunkHead}>
        <span>chunk {chunk.id}</span>
        {showScore && <span className={styles.score}>sim {score.toFixed(2)}</span>}
      </span>
      {showScore && (
        <span className={styles.scoreBar} aria-hidden="true">
          <span style={{ width: `${Math.round(score * 100)}%` }} />
        </span>
      )}
      <p className={styles.chunkText}>
        {chunk.overlap && (
          <>
            <mark className={styles.overlap}>{chunk.overlap}</mark>
            <span className="visually-hidden"> (overlap with chunk {chunk.id - 1})</span>
          </>
        )}
        {rest}
        {!endsSentence(chunk.text) && <span className={styles.cut}> ✂ cut mid-sentence</span>}
      </p>
      {retrieved && <DetectionBox label="retrieved" confidence={score} offset={4} />}
    </li>
  );
}

/** AstroBot: why semantic chunking with overlap retrieves better than fixed-size windows. */
function ChunkingDemo() {
  const queryName = useId();
  const [queryId, setQueryId] = useState(QUERIES[0].id);
  const [plan, setPlan] = useState(() => planRun(QUERIES[0].id));
  const [t, setT] = useState(0);
  const view = useMemo(() => stateAt(plan, t), [plan, t]);

  const restart = (id = queryId) => {
    setPlan(planRun(id));
    setT(0);
  };

  const choose = (id) => {
    setQueryId(id);
    restart(id);
  };

  const at = (stage) => view.stageIndex >= STAGE_INDEX[stage];

  return (
    <DemoFrame
      title="Chunking strategies"
      description="The same paragraph is indexed two ways. Pick a question to see which chunk each strategy retrieves, and whether that chunk actually holds the answer."
      status={view.status}
      done={view.done}
      run={plan}
      meta={`stage ${view.stageIndex + 1}/${STAGES.length}`}
      onTick={(dt) => setT((prev) => Math.min(plan.duration, prev + dt))}
      onStep={() => setT((prev) => nextEventTime(plan, prev))}
      onReplay={() => restart()}
      settings={(
        <fieldset className={styles.queries}>
          <legend className={styles.queriesLegend}>Query</legend>
          {QUERIES.map((q) => (
            <label key={q.id} className={styles.query}>
              <input
                type="radio"
                name={queryName}
                value={q.id}
                checked={queryId === q.id}
                onChange={() => choose(q.id)}
              />
              {q.text}
            </label>
          ))}
        </fieldset>
      )}
    >
      <p className={styles.queryLine}>
        <span className={styles.queryChip}>query</span>
        <span className={at('query') ? styles.queryText : `${styles.queryText} ${styles.pending}`}>
          {at('query') ? plan.query.text : 'waiting for a question…'}
        </span>
      </p>
      <p className={styles.simLabel}>simulated retrieval scores · a lexical stand-in for an embedding model</p>

      <div className={styles.columns}>
        {STRATEGIES.map((strategy) => {
          const result = plan.results[strategy.id];
          const headingId = `${queryName}-${strategy.id}`;
          return (
            <section key={strategy.id} className={styles.column} aria-labelledby={headingId}>
              <h4 id={headingId} className={styles.columnTitle}>{strategy.label}</h4>
              <p className={styles.columnDetail}>{strategy.detail}</p>
              {at('chunked') ? (
                <ol className={styles.chunks} aria-label={`${strategy.label} chunks`}>
                  {CHUNKS[strategy.id].map((chunk, i) => (
                    <Chunk
                      key={chunk.id}
                      chunk={chunk}
                      score={result.scores[i]}
                      showScore={at('scored')}
                      retrieved={at('retrieved') && chunk.id === result.chunkId}
                    />
                  ))}
                </ol>
              ) : (
                <p className={styles.raw}>{PARAGRAPH.join(' ')}</p>
              )}
              {at('retrieved') && (
                <p className={result.coverage === 'full' ? `${styles.verdict} ${styles.ok}` : `${styles.verdict} ${styles.bad}`}>
                  <span aria-hidden="true">{result.coverage === 'full' ? '✓ ' : '✗ '}</span>
                  Chunk {result.chunkId} {VERDICTS[result.coverage]}.
                </p>
              )}
            </section>
          );
        })}
      </div>
    </DemoFrame>
  );
}

export default ChunkingDemo;
