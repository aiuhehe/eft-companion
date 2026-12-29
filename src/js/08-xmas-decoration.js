
// ── ヘッダーのクリスマスの飾り（Issue #68） ──
// 等幅フォントの文字だけで描いたツリーと文言。色と動きは style.css の .xmas-*
// 雪の位置・速さは App の再描画で変わらないよう、読み込み時に1回だけ決める
const XMAS_FLAKES = Array.from({ length: 18 }, (_, i) => ({
  // U+FE0E を付けて、絵文字ではなく文字として表示させる
  char: i % 3 ? '·' : '❄\uFE0E',
  style: {
    left: Math.random() * 100 + '%',
    fontSize: 8 + Math.random() * 8 + 'px',
    animationDuration: 6 + Math.random() * 8 + 's',
    animationDelay: -Math.random() * 14 + 's',
  },
}));
// 高さ違いのツリー3本（左から 大・小・中）。各行は [文字, 色のクラス] の並び（l1〜l3 は順番に点滅する電飾）
const XMAS_TREES = [
  [
    [['    '], ['★', 'star-top']],
    [['   /'], ['o', 'l1'], ['\\']],
    [['  /'], ['*', 'l2'], [' '], ['o', 'l3'], ['\\']],
    [[' /'], ['o', 'l3'], [' '], ['*', 'l1'], [' '], ['o', 'l2'], ['\\']],
    [['/'], ['*', 'l1'], [' '], ['o', 'l2'], [' '], ['*', 'l3'], [' '], ['o', 'l1'], ['\\']],
    [['‾‾‾'], ['|_|', 'trunk'], ['‾‾‾']],
  ],
  [
    [['  '], ['★', 'star-top']],
    [[' /'], ['*', 'l3'], ['\\']],
    [['/'], ['o', 'l2'], [' '], ['*', 'l1'], ['\\']],
    [['‾'], ['|_|', 'trunk'], ['‾']],
  ],
  [
    [['   '], ['★', 'star-top']],
    [['  /'], ['o', 'l2'], ['\\']],
    [[' /'], ['*', 'l1'], [' '], ['o', 'l3'], ['\\']],
    [['/'], ['o', 'l3'], [' '], ['*', 'l2'], [' '], ['o', 'l1'], ['\\']],
    [['‾‾'], ['|_|', 'trunk'], ['‾‾']],
  ],
];
const XmasDecoration = React.memo(function XmasDecoration() {
  return (
    <div className="xmas-box" aria-hidden="true">
      <div className="xmas-snow">
        {XMAS_FLAKES.map((f, i) => <i key={i} style={f.style}>{f.char}</i>)}
      </div>
      <div className="xmas">
        <div className="greet"><span>Merry</span><br /><span style={{ animationDelay: '.3s' }}>Christmas!</span></div>
        {XMAS_TREES.map((rows, t) => (
          <pre key={t}>
            {rows.map((row, r) => (
              <div key={r}>{row.map(([text, cls], c) => <span key={c} className={cls}>{text}</span>)}</div>
            ))}
          </pre>
        ))}
      </div>
    </div>
  );
});
