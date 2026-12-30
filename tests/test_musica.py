import json
import subprocess
import unittest
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent


class TestMusica(unittest.TestCase):
    def js(self, codigo):
        script = "const assert=require('assert');const M=require('./musica.js');\n" + codigo
        r = subprocess.run(["node", "-"], input=script, cwd=RAIZ, capture_output=True,
                           encoding="utf-8", timeout=60)
        self.assertEqual(r.returncode, 0, r.stderr)

    def test_deteccao_e_cents(self):
        self.js("""
for (const sr of [44100, 48000]) for (const midi of M.CORDAS) {
  const f = M.freqMidi(midi);
  const b = Float32Array.from({length: 4096}, (_, i) =>
    0.4 * Math.sin(2*Math.PI*f*i/sr) + 0.15 * Math.sin(4*Math.PI*f*i/sr));
  const d = M.detectar(b, sr);
  assert(Math.abs(1200 * Math.log2(d / f)) < 3, f + ' -> ' + d);
}
assert.strictEqual(M.detectar(new Float32Array(4096), 44100), -1);
assert.strictEqual(M.infoFreq(440).nota, 'A');
assert(Math.abs(M.infoFreq(440).cents) < 1e-9);
""")

    def test_escala_e_caged(self):
        self.js("""
assert.deepStrictEqual(M.escala('A', 'pentaMenor'), [9, 0, 2, 4, 7]);
const f = M.caged('C', 'maior');
assert.strictEqual(f.map(x => x.nome).join(''), 'CAGED');
assert.deepStrictEqual(f.map(x => x.janelas[0]), [[0,3],[2,5],[5,8],[7,10],[9,13]]);
for (const t of M.NOTAS) assert(M.caged(t, 'maior').every(x => x.janelas.length));
""")

    def test_acordes_principais(self):
        self.js("""
const casos = [['C','maior',[-1,3,2,0,1,0]], ['G','maior',[3,2,0,0,0,3]],
  ['A','menor',[-1,0,2,2,1,0]], ['F','maior',[1,3,3,2,1,1]], ['B','m7b5',[-1,2,3,2,3,-1]]];
for (const [t, tipo, casas] of casos) {
  const v = M.variacoes(t, tipo);
  assert.deepStrictEqual(v[0].casas, casas, t + tipo);
  assert(v.length >= 3);
}
assert(M.variacoes('F', 'maior')[0].pestana);
""")

    def test_todos_os_acordes(self):
        self.js("""
for (const t of M.NOTAS) for (const [tipo, def] of Object.entries(M.ACORDES)) {
  const v = M.variacoes(t, tipo);
  assert(v.length > 0, t + tipo);
  const ok = def.int.map(i => (M.pc(t) + i) % 12);
  for (const x of v) assert(M.midis(x.casas).every(m => ok.includes(m % 12)), t + tipo);
}
""")

    def test_campo_e_progressao(self):
        self.js("""
const nomes = (t, m) => M.campo(t, m).map(g => g.nome).join(' ');
assert.strictEqual(nomes('C', 'maior'), 'C Dm Em F G Am Bm7(b5)');
assert.strictEqual(nomes('A', 'natural'), 'Am Bm7(b5) C Dm Em F G');
assert.strictEqual(M.campo('F', 'maior')[3].raiz, 'Bb');
assert.strictEqual(M.campo('C', 'maior').map(g => g.grau).join(' '), 'I ii iii IV V vi viiø');
const p = M.progressoes(M.campo('C', 'maior'), 'maior')[0];
assert.strictEqual(p.nome, 'I–V–vi–IV');
assert.strictEqual(p.acordes.map(g => g.nome).join(' '), 'C G Am F');
""")

    def test_arquivos_pwa(self):
        manifesto = json.loads((RAIZ / "manifest.json").read_text(encoding="utf-8"))
        self.assertEqual(manifesto["start_url"], "./")
        sw = (RAIZ / "sw.js").read_text(encoding="utf-8")
        for nome in ("index.html", "estilo.css", "musica.js", "app.js", "manifest.json", "icone.svg"):
            self.assertTrue((RAIZ / nome).is_file(), nome)
            self.assertIn("./" + nome, sw)
        for nome in ("app.js", "musica.js", "sw.js"):
            r = subprocess.run(["node", "--check", nome], cwd=RAIZ, capture_output=True, encoding="utf-8")
            self.assertEqual(r.returncode, 0, r.stderr)


if __name__ == "__main__":
    unittest.main()