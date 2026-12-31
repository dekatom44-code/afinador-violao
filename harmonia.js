
    const NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
    const OPEN_MIDI = [40, 45, 50, 55, 59, 64];

    const MODES = {
      major: {
        intervals: [0, 2, 4, 5, 7, 9, 11],
        degrees: ["I", "ii", "iii", "IV", "V", "vi", "vii°"],
        triads: ["maj", "min", "min", "maj", "maj", "min", "dim"],
        tetrads: ["maj7", "min7", "min7", "maj7", "dom7", "min7", "m7b5"],
        suffixTriad: ["", "m", "m", "", "", "m", "°"],
        suffixTetrad: ["7M", "m7", "m7", "7M", "7", "m7", "m7(b5)"],
        types: ["maior", "menor", "menor", "maior", "maior", "menor", "diminuto"],
        funcs: ["Tônica", "Subdominante", "Tônica", "Subdominante", "Dominante", "Tônica", "Dominante"],
        progressions: [
          { name: "I – V – vi – IV", tag: "Pop/Rock", desc: "A mais usada do pop; cria sensação circular e luminosa.", idx: [0, 4, 5, 3] },
          { name: "ii – V – I", tag: "Jazz/MPB", desc: "Resolução clássica por quintas; base de standards.", idx: [1, 4, 0] },
          { name: "I – IV – V", tag: "Pop/Rock", desc: "Estrutura direta para blues, rock e sertanejo.", idx: [0, 3, 4] },
          { name: "I – vi – IV – V", tag: "Pop/Rock", desc: "Balada retrô com contraste suave entre maior e menor.", idx: [0, 5, 3, 4] },
          { name: "vi – IV – I – V", tag: "Pop/Rock", desc: "Começa no relativo menor para um clima introspectivo.", idx: [5, 3, 0, 4] },
          { name: "iii – vi – ii – V", tag: "Jazz/MPB", desc: "Turnaround encadeado ideal para emendar refrões.", idx: [2, 5, 1, 4] }
        ]
      },
      minor: {
        intervals: [0, 2, 3, 5, 7, 8, 10],
        degrees: ["i", "ii°", "III", "iv", "v", "VI", "VII"],
        triads: ["min", "dim", "maj", "min", "min", "maj", "maj"],
        tetrads: ["min7", "m7b5", "maj7", "min7", "min7", "maj7", "dom7"],
        suffixTriad: ["m", "°", "", "m", "m", "", ""],
        suffixTetrad: ["m7", "m7(b5)", "7M", "m7", "m7", "7M", "7"],
        types: ["menor", "diminuto", "maior", "menor", "menor", "maior", "maior"],
        funcs: ["Tônica", "Subdominante", "Tônica", "Subdominante", "Dominante", "Subdominante", "Dominante"],
        progressions: [
          { name: "i – VI – III – VII", tag: "Pop/Rock", desc: "Anthem moderno com grande amplitude emocional.", idx: [0, 5, 2, 6] },
          { name: "i – iv – v", tag: "Clássico", desc: "Cadência menor tradicional sem sensível elevada.", idx: [0, 3, 4] },
          { name: "i – VII – VI – VII", tag: "Pop/Rock", desc: "Riff pesado e contínuo, muito comum no rock.", idx: [0, 6, 5, 6] },
          { name: "i – VI – iv – v", tag: "Jazz/MPB", desc: "Atmosfera melancólica ideal para lo-fi e baladas.", idx: [0, 5, 3, 4] },
          { name: "VI – VII – i", tag: "Clássico", desc: "Subida de dois acordes maiores resolvendo no i.", idx: [5, 6, 0] },
          { name: "i – ii° – v – i", tag: "Jazz/MPB", desc: "Movimento tenso no ii° antes de retornar ao repouso.", idx: [0, 1, 4, 0] }
        ]
      },
      harmonicMinor: {
        intervals: [0, 2, 3, 5, 7, 8, 11],
        degrees: ["i", "ii°", "III+", "iv", "V", "VI", "vii°"],
        triads: ["min", "dim", "aug", "min", "maj", "maj", "dim"],
        tetrads: ["minMaj7", "m7b5", "maj7s5", "min7", "dom7", "maj7", "dim7"],
        suffixTriad: ["m", "°", "+", "m", "", "", "°"],
        suffixTetrad: ["m(7M)", "m7(b5)", "7M(#5)", "m7", "7", "7M", "°7"],
        types: ["menor", "diminuto", "aumentado", "menor", "maior", "maior", "diminuto"],
        funcs: ["Tônica", "Subdominante", "Tônica", "Subdominante", "Dominante", "Subdominante", "Dominante"],
        progressions: [
          { name: "i – iv – V – i", tag: "Clássico", desc: "Resolução dominante maior puxando forte para o i.", idx: [0, 3, 4, 0] },
          { name: "i – VI – ii° – V", tag: "Jazz/MPB", desc: "Caminho cromático muito usado em choro e tango.", idx: [0, 5, 1, 4] },
          { name: "i – vii° – i", tag: "Clássico", desc: "Tensão diminuta simétrica resolvendo na tônica.", idx: [0, 6, 0] },
          { name: "III+ – VI – V – i", tag: "Clássico", desc: "Contraste de tríade aumentada antes da cadência.", idx: [2, 5, 4, 0] }
        ]
      },
      melodicMinor: {
        intervals: [0, 2, 3, 5, 7, 9, 11],
        degrees: ["i", "ii", "III+", "IV", "V", "vi°", "vii°"],
        triads: ["min", "min", "aug", "maj", "maj", "dim", "dim"],
        tetrads: ["minMaj7", "min7", "maj7s5", "dom7", "dom7", "m7b5", "m7b5"],
        suffixTriad: ["m", "m", "+", "", "", "°", "°"],
        suffixTetrad: ["m(7M)", "m7", "7M(#5)", "7", "7", "m7(b5)", "m7(b5)"],
        types: ["menor", "menor", "aumentado", "maior", "maior", "diminuto", "diminuto"],
        funcs: ["Tônica", "Subdominante", "Tônica", "Subdominante", "Dominante", "Subdominante", "Dominante"],
        progressions: [
          { name: "i – IV – V – i", tag: "Jazz/MPB", desc: "Subdominante maior e dominante forte em contexto menor.", idx: [0, 3, 4, 0] },
          { name: "i – ii – V – i", tag: "Jazz/MPB", desc: "Alternativa sofisticada ao ii°–V–i tradicional.", idx: [0, 1, 4, 0] },
          { name: "i – IV – ii – V", tag: "Pop/Rock", desc: "Circulação elegante para temas instrumentais.", idx: [0, 3, 1, 4] },
          { name: "i – vi° – IV – V", tag: "Jazz/MPB", desc: "Explora o sexto grau diminuto com resolução limpa.", idx: [0, 5, 3, 4] }
        ]
      }
    };

    const QUALITIES = {
      maj: [0, 4, 7], min: [0, 3, 7], dim: [0, 3, 6], aug: [0, 4, 8],
      maj7: [0, 4, 7, 11], min7: [0, 3, 7, 10], dom7: [0, 4, 7, 10],
      m7b5: [0, 3, 6, 10], dim7: [0, 3, 6, 9], minMaj7: [0, 3, 7, 11], maj7s5: [0, 4, 8, 11]
    };

    const CAGED_TEMPLATES = {
      maj: [
        { shape: "C", baseRoot: 0, openFrets: [null, 3, 2, 0, 1, 0], openFingers: [0, 3, 2, 0, 1, 0], barreFrets: [null, 3, 2, 0, 1, 0], barreFingers: [0, 4, 3, 1, 2, 1] },
        { shape: "A", baseRoot: 9, openFrets: [null, 0, 2, 2, 2, 0], openFingers: [0, 0, 1, 2, 3, 0], barreFrets: [null, 0, 2, 2, 2, 0], barreFingers: [0, 1, 2, 3, 4, 1] },
        { shape: "G", baseRoot: 7, openFrets: [3, 2, 0, 0, 0, 3], openFingers: [2, 1, 0, 0, 0, 3], barreFrets: [3, 2, 0, 0, 0, 3], barreFingers: [3, 2, 1, 1, 1, 4] },
        { shape: "E", baseRoot: 4, openFrets: [0, 2, 2, 1, 0, 0], openFingers: [0, 2, 3, 1, 0, 0], barreFrets: [0, 2, 2, 1, 0, 0], barreFingers: [1, 3, 4, 2, 1, 1] },
        { shape: "D", baseRoot: 2, openFrets: [null, null, 0, 2, 3, 2], openFingers: [0, 0, 0, 1, 3, 2], barreFrets: [null, null, 0, 2, 3, 2], barreFingers: [0, 0, 1, 2, 4, 3] }
      ],
      min: [
        { shape: "C", baseRoot: 0, openFrets: [null, 3, 1, 0, 1, null], openFingers: [0, 4, 2, 0, 1, 0], barreFrets: [null, 3, 1, 0, 1, null], barreFingers: [0, 4, 2, 1, 3, 0] },
        { shape: "A", baseRoot: 9, openFrets: [null, 0, 2, 2, 1, 0], openFingers: [0, 0, 2, 3, 1, 0], barreFrets: [null, 0, 2, 2, 1, 0], barreFingers: [0, 1, 3, 4, 2, 1] },
        { shape: "G", baseRoot: 7, openFrets: [3, 1, 0, 0, 3, 3], openFingers: [2, 1, 0, 0, 3, 4], barreFrets: [3, 1, 0, 0, 3, 3], barreFingers: [3, 2, 1, 1, 4, 4] },
        { shape: "E", baseRoot: 4, openFrets: [0, 2, 2, 0, 0, 0], openFingers: [0, 2, 3, 0, 0, 0], barreFrets: [0, 2, 2, 0, 0, 0], barreFingers: [1, 3, 4, 1, 1, 1] },
        { shape: "D", baseRoot: 2, openFrets: [null, null, 0, 2, 3, 1], openFingers: [0, 0, 0, 2, 3, 1], barreFrets: [null, null, 0, 2, 3, 1], barreFingers: [0, 0, 1, 3, 4, 2] }
      ],
      dim: [
        { shape: "C", baseRoot: 0, openFrets: [null, 3, 4, 2, 4, null], openFingers: [0, 2, 3, 1, 4, 0], barreFrets: [null, 3, 4, 2, 4, null], barreFingers: [0, 2, 3, 1, 4, 0] },
        { shape: "A", baseRoot: 9, openFrets: [null, 0, 1, 2, 1, null], openFingers: [0, 0, 1, 3, 2, 0], barreFrets: [null, 0, 1, 2, 1, null], barreFingers: [0, 1, 2, 4, 3, 0] },
        { shape: "G", baseRoot: 7, openFrets: [3, 4, 2, 0, 2, null], openFingers: [2, 4, 1, 0, 3, 0], barreFrets: [3, 4, 2, 0, 2, null], barreFingers: [3, 4, 2, 1, 2, 0] },
        { shape: "E", baseRoot: 4, openFrets: [0, 1, 2, 0, null, null], openFingers: [0, 2, 3, 0, 0, 0], barreFrets: [0, 1, 2, 0, null, null], barreFingers: [1, 2, 3, 1, 0, 0] },
        { shape: "D", baseRoot: 2, openFrets: [null, null, 0, 1, 3, 1], openFingers: [0, 0, 0, 1, 3, 2], barreFrets: [null, null, 0, 1, 3, 1], barreFingers: [0, 0, 1, 2, 4, 3] }
      ],
      aug: [
        { shape: "C", baseRoot: 0, openFrets: [null, 3, 2, 1, 1, null], openFingers: [0, 4, 3, 1, 2, 0], barreFrets: [null, 3, 2, 1, 1, null], barreFingers: [0, 4, 3, 1, 2, 0] },
        { shape: "A", baseRoot: 9, openFrets: [null, 0, 3, 2, 2, 1], openFingers: [0, 0, 4, 2, 3, 1], barreFrets: [null, 0, 3, 2, 2, 1], barreFingers: [0, 1, 4, 2, 3, 1] },
        { shape: "G", baseRoot: 7, openFrets: [3, 2, 1, 0, 0, 3], openFingers: [3, 2, 1, 0, 0, 4], barreFrets: [3, 2, 1, 0, 0, 3], barreFingers: [4, 3, 2, 1, 1, 4] },
        { shape: "E", baseRoot: 4, openFrets: [0, 3, 2, 1, 1, null], openFingers: [0, 4, 3, 1, 2, 0], barreFrets: [0, 3, 2, 1, 1, null], barreFingers: [1, 4, 3, 2, 2, 0] },
        { shape: "D", baseRoot: 2, openFrets: [null, null, 0, 3, 3, 2], openFingers: [0, 0, 0, 2, 3, 1], barreFrets: [null, null, 0, 3, 3, 2], barreFingers: [0, 0, 1, 3, 4, 2] }
      ],
      maj7: [
        { shape: "C", baseRoot: 0, openFrets: [null, 3, 2, 0, 0, 0], openFingers: [0, 3, 2, 0, 0, 0], barreFrets: [null, 3, 2, 0, 0, 0], barreFingers: [0, 4, 3, 1, 1, 1] },
        { shape: "A", baseRoot: 9, openFrets: [null, 0, 2, 1, 2, 0], openFingers: [0, 0, 2, 1, 3, 0], barreFrets: [null, 0, 2, 1, 2, 0], barreFingers: [0, 1, 3, 2, 4, 1] },
        { shape: "G", baseRoot: 7, openFrets: [3, 2, 0, 0, 0, 2], openFingers: [3, 2, 0, 0, 0, 1], barreFrets: [3, 2, 0, 0, 0, 2], barreFingers: [4, 3, 1, 1, 1, 2] },
        { shape: "E", baseRoot: 4, openFrets: [0, 2, 1, 1, 0, 0], openFingers: [0, 3, 1, 2, 0, 0], barreFrets: [0, null, 1, 1, 0, null], barreFingers: [1, 0, 3, 4, 2, 0] },
        { shape: "D", baseRoot: 2, openFrets: [null, null, 0, 2, 2, 2], openFingers: [0, 0, 0, 1, 2, 3], barreFrets: [null, null, 0, 2, 2, 2], barreFingers: [0, 0, 1, 2, 3, 4] }
      ],
      min7: [
        { shape: "C", baseRoot: 0, openFrets: [null, 3, 1, 3, 1, null], openFingers: [0, 3, 1, 4, 2, 0], barreFrets: [null, 3, 1, 3, 1, null], barreFingers: [0, 3, 1, 4, 2, 0] },
        { shape: "A", baseRoot: 9, openFrets: [null, 0, 2, 0, 1, 0], openFingers: [0, 0, 2, 0, 1, 0], barreFrets: [null, 0, 2, 0, 1, 0], barreFingers: [0, 1, 3, 1, 2, 1] },
        { shape: "G", baseRoot: 7, openFrets: [3, 1, 3, 0, 3, null], openFingers: [2, 1, 3, 0, 4, 0], barreFrets: [3, 1, 3, 0, 3, null], barreFingers: [2, 1, 3, 1, 4, 0] },
        { shape: "E", baseRoot: 4, openFrets: [0, 2, 0, 0, 0, 0], openFingers: [0, 2, 0, 0, 0, 0], barreFrets: [0, 2, 0, 0, 0, 0], barreFingers: [1, 3, 1, 1, 1, 1] },
        { shape: "D", baseRoot: 2, openFrets: [null, null, 0, 2, 1, 1], openFingers: [0, 0, 0, 3, 1, 2], barreFrets: [null, null, 0, 2, 1, 1], barreFingers: [0, 0, 1, 4, 2, 3] }
      ],
      dom7: [
        { shape: "C", baseRoot: 0, openFrets: [null, 3, 2, 3, 1, 0], openFingers: [0, 3, 2, 4, 1, 0], barreFrets: [null, 3, 2, 3, 1, null], barreFingers: [0, 3, 2, 4, 1, 0] },
        { shape: "A", baseRoot: 9, openFrets: [null, 0, 2, 0, 2, 0], openFingers: [0, 0, 2, 0, 3, 0], barreFrets: [null, 0, 2, 0, 2, 0], barreFingers: [0, 1, 3, 1, 4, 1] },
        { shape: "G", baseRoot: 7, openFrets: [3, 2, 0, 0, 0, 1], openFingers: [3, 2, 0, 0, 0, 1], barreFrets: [3, 2, 0, 0, 0, 1], barreFingers: [4, 3, 1, 1, 1, 2] },
        { shape: "E", baseRoot: 4, openFrets: [0, 2, 0, 1, 0, 0], openFingers: [0, 2, 0, 1, 0, 0], barreFrets: [0, 2, 0, 1, 0, 0], barreFingers: [1, 3, 1, 2, 1, 1] },
        { shape: "D", baseRoot: 2, openFrets: [null, null, 0, 2, 1, 2], openFingers: [0, 0, 0, 2, 1, 3], barreFrets: [null, null, 0, 2, 1, 2], barreFingers: [0, 0, 1, 3, 2, 4] }
      ],
      m7b5: [
        { shape: "C", baseRoot: 0, openFrets: [null, 3, 4, 3, 4, null], openFingers: [0, 1, 3, 2, 4, 0], barreFrets: [null, 3, 4, 3, 4, null], barreFingers: [0, 1, 3, 2, 4, 0] },
        { shape: "A", baseRoot: 9, openFrets: [null, 0, 1, 0, 1, null], openFingers: [0, 0, 1, 0, 2, 0], barreFrets: [null, 0, 1, 0, 1, null], barreFingers: [0, 1, 2, 1, 3, 0] },
        { shape: "G", baseRoot: 7, openFrets: [3, null, 3, 3, 2, null], openFingers: [2, 0, 3, 4, 1, 0], barreFrets: [3, null, 3, 3, 2, null], barreFingers: [2, 0, 3, 4, 1, 0] },
        { shape: "E", baseRoot: 4, openFrets: [0, 1, 0, 0, null, null], openFingers: [0, 1, 0, 0, 0, 0], barreFrets: [0, null, 0, 0, null, null], barreFingers: [1, 0, 2, 3, 0, 0] },
        { shape: "D", baseRoot: 2, openFrets: [null, null, 0, 1, 1, 1], openFingers: [0, 0, 0, 1, 2, 3], barreFrets: [null, null, 0, 1, 1, 1], barreFingers: [0, 0, 1, 2, 3, 4] }
      ],
      dim7: [
        { shape: "C", baseRoot: 0, openFrets: [null, 3, 4, 2, 4, null], openFingers: [0, 2, 3, 1, 4, 0], barreFrets: [null, 3, 4, 2, 4, null], barreFingers: [0, 2, 3, 1, 4, 0] },
        { shape: "A", baseRoot: 9, openFrets: [null, 0, 1, 2, 1, 2], openFingers: [0, 0, 1, 3, 2, 4], barreFrets: [null, 0, 1, 2, 1, 2], barreFingers: [0, 1, 2, 3, 2, 4] },
        { shape: "G", baseRoot: 7, openFrets: [3, null, 2, 3, 2, null], openFingers: [2, 0, 1, 4, 3, 0], barreFrets: [3, null, 2, 3, 2, null], barreFingers: [2, 0, 1, 4, 3, 0] },
        { shape: "E", baseRoot: 4, openFrets: [0, null, 2, 0, 2, null], openFingers: [0, 0, 2, 0, 3, 0], barreFrets: [0, null, 2, 0, 2, null], barreFingers: [2, 0, 3, 1, 4, 0] },
        { shape: "D", baseRoot: 2, openFrets: [null, null, 0, 1, 0, 1], openFingers: [0, 0, 0, 1, 0, 2], barreFrets: [null, null, 0, 1, 0, 1], barreFingers: [0, 0, 1, 2, 1, 3] }
      ],
      minMaj7: [
        { shape: "C", baseRoot: 0, openFrets: [null, 3, 1, 0, 0, null], openFingers: [0, 3, 1, 0, 0, 0], barreFrets: [null, 3, 1, 0, 0, null], barreFingers: [0, 4, 2, 1, 1, 0] },
        { shape: "A", baseRoot: 9, openFrets: [null, 0, 2, 1, 1, 0], openFingers: [0, 0, 3, 1, 2, 0], barreFrets: [null, 0, 2, 1, 1, 0], barreFingers: [0, 1, 4, 2, 3, 1] },
        { shape: "G", baseRoot: 7, openFrets: [3, 1, 0, 0, 3, 2], openFingers: [3, 1, 0, 0, 4, 2], barreFrets: [3, 1, 0, 0, 3, 2], barreFingers: [3, 2, 1, 1, 4, 2] },
        { shape: "E", baseRoot: 4, openFrets: [0, 2, 1, 0, 0, 0], openFingers: [0, 2, 1, 0, 0, 0], barreFrets: [0, 2, 1, 0, 0, 0], barreFingers: [1, 4, 3, 1, 1, 1] },
        { shape: "D", baseRoot: 2, openFrets: [null, null, 0, 2, 2, 1], openFingers: [0, 0, 0, 2, 3, 1], barreFrets: [null, null, 0, 2, 2, 1], barreFingers: [0, 0, 1, 3, 4, 2] }
      ],
      maj7s5: [
        { shape: "C", baseRoot: 0, openFrets: [null, 3, 2, 1, 0, null], openFingers: [0, 3, 2, 1, 0, 0], barreFrets: [null, 3, 2, 1, 0, null], barreFingers: [0, 4, 3, 2, 1, 0] },
        { shape: "A", baseRoot: 9, openFrets: [null, 0, 3, 1, 2, 0], openFingers: [0, 0, 4, 1, 2, 0], barreFrets: [null, 0, 3, 1, 2, 0], barreFingers: [0, 1, 4, 2, 3, 1] },
        { shape: "G", baseRoot: 7, openFrets: [3, 2, 1, 0, 0, 2], openFingers: [4, 3, 1, 0, 0, 2], barreFrets: [3, 2, 1, 0, 0, 2], barreFingers: [4, 3, 2, 1, 1, 2] },
        { shape: "E", baseRoot: 4, openFrets: [0, null, 1, 1, 1, null], openFingers: [0, 0, 1, 2, 3, 0], barreFrets: [0, null, 1, 1, 1, null], barreFingers: [1, 0, 2, 3, 4, 0] },
        { shape: "D", baseRoot: 2, openFrets: [null, null, 0, 3, 2, 2], openFingers: [0, 0, 0, 3, 1, 2], barreFrets: [null, null, 0, 3, 2, 2], barreFingers: [0, 0, 1, 4, 2, 3] }
      ]
    };

    function detectBarre(frets, fingers) {
      const idxFingers = frets.map((f, s) => ({ f, s, finger: fingers[s] })).filter(x => x.f !== null && x.f > 0 && x.finger === 1);
      if (idxFingers.length < 2) return null;
      const fret = idxFingers[0].f;
      if (!idxFingers.every(x => x.f === fret)) return null;
      const fromStr = Math.min(...idxFingers.map(x => x.s));
      const toStr = Math.max(...idxFingers.map(x => x.s));
      for (let s = fromStr; s <= toStr; s++) if (frets[s] === 0) return null;
      return { fret, fromStr, toStr };
    }

    function getCagedVoicings(rootPc, quality) {
      const templates = CAGED_TEMPLATES[quality] || CAGED_TEMPLATES.maj;
      const forms = templates.map((tpl) => {
        let shift = (rootPc - tpl.baseRoot + 12) % 12;
        const isOpen = shift === 0;
        const rawFrets = isOpen ? tpl.openFrets : tpl.barreFrets;
        const fingers = isOpen ? tpl.openFingers : tpl.barreFingers;
        let frets = rawFrets.map(f => f === null ? null : f + shift);
        if (frets.some(f => f !== null && f > 15) && shift >= 12) {
          shift -= 12;
          frets = rawFrets.map(f => f === null ? null : f + shift);
        }
        const pressed = frets.filter(f => f !== null && f > 0);
        const minFret = pressed.length ? Math.min(...pressed) : 0;
        const barre = detectBarre(frets, fingers);
        return {
          shape: tpl.shape, frets, fingers, isOpen, minFret, barre,
          label: isOpen ? `Modelo ${tpl.shape} · Aberta (solta)` : barre ? `Modelo ${tpl.shape} · Pestana (${barre.fret}ª casa)` : `Modelo ${tpl.shape} · Casa ${minFret}`
        };
      });
      forms.sort((a, b) => (a.isOpen !== b.isOpen ? (a.isOpen ? -1 : 1) : a.minFret - b.minFret));
      return forms;
    }

    function buildVoicingObjects(rootPc, voicingObj) {
      return voicingObj.frets.map((fret, stringIdx) => {
        if (fret === null) return null;
        return { stringIdx, fret, finger: voicingObj.fingers[stringIdx], midi: OPEN_MIDI[stringIdx] + fret, pc: (OPEN_MIDI[stringIdx] + fret) % 12, isRoot: ((OPEN_MIDI[stringIdx] + fret) % 12) === rootPc };
      });
    }

    // Áudio
    let audioCtx = null;
    function ensureAudio() {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
    }
    const midiToFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);

    function playVoicing(notes, style = "strum") {
      ensureAudio();
      const now = audioCtx.currentTime;
      const gap = style === "arpeggio" ? 0.12 : 0.032;
      let step = 0;
      notes.forEach((n) => {
        if (!n) return;
        const t = now + step * gap;
        const baseFreq = midiToFreq(n.midi);
        const osc1 = audioCtx.createOscillator();
        const osc2 = audioCtx.createOscillator();
        const osc2Gain = audioCtx.createGain();
        const filter = audioCtx.createBiquadFilter();
        const gain = audioCtx.createGain();

        osc1.type = "triangle"; osc2.type = "sawtooth";
        osc1.frequency.setValueAtTime(baseFreq, t);
        osc2.frequency.setValueAtTime(baseFreq * 2, t);
        osc2Gain.gain.setValueAtTime(0.16, t);

        filter.type = "lowpass";
        filter.frequency.setValueAtTime(Math.min(4200, baseFreq * 7), t);
        filter.frequency.exponentialRampToValueAtTime(Math.max(450, baseFreq * 1.6), t + 1.3);

        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.16, t + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0008, t + (style === "arpeggio" ? 1.1 : 1.6));

        osc1.connect(filter); osc2.connect(osc2Gain); osc2Gain.connect(filter);
        filter.connect(gain); gain.connect(audioCtx.destination);
        osc1.start(t); osc2.start(t); osc1.stop(t + 1.65); osc2.stop(t + 1.65);

        pulseString(n.stringIdx, step * gap * 1000);
        step++;
      });
    }

    // SVG Braço
    const svgNS = "http://www.w3.org/2000/svg";
    const el = (tag, attrs = {}, parent = null) => {
      const node = document.createElementNS(svgNS, tag);
      for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
      if (parent) parent.appendChild(node);
      return node;
    };

    const NUT_X = 310, BOARD_WIDTH = 895, BOARD_Y = 92, BOARD_HEIGHT = 136, FRET_COUNT = 15, STRING_COUNT = 6;
    const fretPositions = [0];
    for (let i = 1; i <= FRET_COUNT; i++) fretPositions.push(1 - Math.pow(2, -i / 14));
    const maxRatio = fretPositions[FRET_COUNT];
    const fretX = fretPositions.map(r => NUT_X + (r / maxRatio) * BOARD_WIDTH);
    const stringY = Array.from({ length: STRING_COUNT }, (_, i) => BOARD_Y + 16 + (i * (BOARD_HEIGHT - 32)) / 5);

    const pegXs = [130, 198, 266];
    const pegMap = [
      { x: pegXs[2], y: BOARD_Y + 26 }, { x: pegXs[1], y: BOARD_Y + 26 }, { x: pegXs[0], y: BOARD_Y + 26 },
      { x: pegXs[0], y: BOARD_Y + BOARD_HEIGHT - 26 }, { x: pegXs[1], y: BOARD_Y + BOARD_HEIGHT - 26 }, { x: pegXs[2], y: BOARD_Y + BOARD_HEIGHT - 26 }
    ];

    function buildFretboardBase() {
      const hsLayer = document.getElementById("h-layer-headstock");
      pegXs.forEach((x) => {
        el("rect", { x: x - 5, y: 54, width: 10, height: BOARD_Y - 52, rx: 2, fill: "#69737d" }, hsLayer);
        el("rect", { x: x - 5, y: BOARD_Y + BOARD_HEIGHT - 2, width: 10, height: 268 - (BOARD_Y + BOARD_HEIGHT), rx: 2, fill: "#69737d" }, hsLayer);
        [52, 268].forEach((cy) => el("ellipse", { cx: x, cy, rx: 23, ry: 13.5, fill: "url(#hpegGrad)", stroke: "#262e35", "stroke-width": 1.8 }, hsLayer));
      });

      const hsPath = `M 64 86 C 54 106, 48 132, 48 160 C 48 188, 54 214, 64 234 Q 88 226, 126 230 Q 220 236, 276 228 Q 298 226, ${NUT_X} ${BOARD_Y + BOARD_HEIGHT} L ${NUT_X} ${BOARD_Y} Q 298 ${BOARD_Y - 2}, 276 ${BOARD_Y - 4} Q 220 ${BOARD_Y - 12}, 126 ${BOARD_Y - 6} Q 88 ${BOARD_Y - 2}, 64 86 Z`;
      el("path", { d: hsPath, fill: "url(#hhsWoodGrad)", stroke: "#1f0d07", "stroke-width": 3.2 }, hsLayer);
      pegXs.forEach((x) => {
        [BOARD_Y + 26, BOARD_Y + BOARD_HEIGHT - 26].forEach((py) => {
          el("circle", { cx: x, cy: py, r: 11, fill: "url(#hpostGrad)", stroke: "#283037", "stroke-width": 1.5 }, hsLayer);
          el("circle", { cx: x, cy: py, r: 2, fill: "#1f252b" }, hsLayer);
        });
      });

      const boardLayer = document.getElementById("h-layer-board");
      el("rect", { x: NUT_X, y: BOARD_Y, width: BOARD_WIDTH, height: BOARD_HEIGHT, fill: "url(#hwoodGrad)", stroke: "#26130c", "stroke-width": 3 }, boardLayer);
      el("rect", { x: NUT_X - 6, y: BOARD_Y - 2, width: 12, height: BOARD_HEIGHT + 4, rx: 2, fill: "url(#hnutGrad)" }, boardLayer);

      const inlayLayer = document.getElementById("h-layer-inlays");
      [3, 5, 7, 9, 15].forEach(f => el("circle", { cx: (fretX[f - 1] + fretX[f]) / 2, cy: BOARD_Y + BOARD_HEIGHT / 2, r: 6, fill: "rgba(235,225,205,0.48)" }, inlayLayer));
      const cx12 = (fretX[11] + fretX[12]) / 2;
      [BOARD_Y + BOARD_HEIGHT * 0.28, BOARD_Y + BOARD_HEIGHT * 0.72].forEach(cy => el("circle", { cx: cx12, cy, r: 6, fill: "rgba(235,225,205,0.48)" }, inlayLayer));
      [1, 3, 5, 7, 9, 12, 15].forEach(f => {
        el("text", { x: (fretX[f - 1] + fretX[f]) / 2, y: BOARD_Y + BOARD_HEIGHT + 20, fill: "#6d90a8", "font-size": 11, "text-anchor": "middle" }, inlayLayer).textContent = `${f}ª`;
      });

      const fretLayer = document.getElementById("h-layer-frets");
      for (let i = 1; i <= FRET_COUNT; i++) el("line", { x1: fretX[i], y1: BOARD_Y, x2: fretX[i], y2: BOARD_Y + BOARD_HEIGHT, stroke: "#d8e1e8", "stroke-width": 2.8, opacity: 0.9 }, fretLayer);

      const stringLayer = document.getElementById("h-layer-strings");
      stringY.forEach((y, idx) => {
        const width = 3.6 - idx * 0.44;
        const color = idx < 3 ? "#e0a96d" : "#dce5ee";
        const peg = pegMap[idx];
        el("line", { x1: peg.x, y1: peg.y, x2: NUT_X, y2: y, stroke: color, "stroke-width": width, opacity: 0.95 }, stringLayer);
        const line = el("line", { id: `str-${idx}`, x1: NUT_X, y1: y, x2: NUT_X + BOARD_WIDTH, y2: y, stroke: color, "stroke-width": width }, stringLayer);
        line.dataset.baseWidth = width; line.dataset.baseColor = color;
      });
    }

    function pulseString(stringIdx, delayMs) {
      setTimeout(() => {
        const line = document.getElementById(`str-${stringIdx}`);
        if (!line) return;
        line.setAttribute("stroke", "#7bf4ff");
        line.setAttribute("stroke-width", +line.dataset.baseWidth + 2.2);
        setTimeout(() => { line.setAttribute("stroke", line.dataset.baseColor); line.setAttribute("stroke-width", line.dataset.baseWidth); }, 220);
      }, delayMs);
    }

    // Estado
    let currentTonic = 0, currentMode = "major", useTetrad = false;
    let selectedChordIdx = 0, currentVoicingIdx = 0, showFingers = true;
    let currentFilter = "all", loopEnabled = true, bpm = 95, playTimer = null;
    let customSeq = [];

    function renderCagedPills(voicings, activeIdx, chord) {
      const container = document.getElementById("h-caged-pills");
      container.innerHTML = "";
      voicings.forEach((v, idx) => {
        const btn = document.createElement("button");
        btn.className = "caged-pill" + (idx === activeIdx ? " active" : "");
        btn.textContent = v.shape; btn.title = v.label;
        btn.addEventListener("click", () => {
          currentVoicingIdx = idx;
          renderVoicing(chord, voicings, idx);
          playVoicing(buildVoicingObjects(chord.rootPc, voicings[idx]), document.getElementById("h-play-style").value);
        });
        container.appendChild(btn);
      });
    }

    function renderVoicing(chord, voicings, voicingIdx) {
      const voicingObj = voicings[voicingIdx];
      const barreLayer = document.getElementById("h-layer-barre");
      const notesLayer = document.getElementById("h-layer-notes");
      barreLayer.innerHTML = ""; notesLayer.innerHTML = "";

      const notes = buildVoicingObjects(chord.rootPc, voicingObj);
      const tabParts = voicingObj.frets.map(f => f === null ? "x" : String(f));

      document.getElementById("h-active-chord-title").textContent = `${chord.name} (${chord.degree} · ${chord.func})`;
      document.getElementById("h-active-chord-tab").textContent = `Cordas: ${tabParts.join(" ")}`;
      document.getElementById("h-shape-badge").textContent = `${voicingObj.label} · ${voicingIdx + 1}/${voicings.length}`;
      renderCagedPills(voicings, voicingIdx, chord);

      if (voicingObj.barre) {
        const { fret, fromStr, toStr } = voicingObj.barre;
        const bx = (fretX[fret - 1] + fretX[fret]) / 2;
        const yTop = stringY[fromStr] - 12, yBot = stringY[toStr] + 12;
        el("rect", { x: bx - 11, y: yTop, width: 22, height: yBot - yTop, rx: 11, fill: "rgba(255,255,255,0.16)", stroke: "#7bf4ff", "stroke-width": 1.6 }, barreLayer);
        el("line", { x1: bx, y1: yBot - 4, x2: bx, y2: yTop - 16, stroke: "#7bf4ff", "stroke-width": 2.4, "stroke-linecap": "round" }, barreLayer);
        el("polygon", { points: `${bx},${yTop - 22} ${bx - 6},${yTop - 12} ${bx + 6},${yTop - 12}`, fill: "#7bf4ff" }, barreLayer);
        el("text", { x: bx, y: yTop - 28, fill: "#7bf4ff", "font-size": 10.5, "font-weight": "700", "text-anchor": "middle" }, barreLayer).textContent = `Pestana (${fret}ª)`;
      }

      notes.forEach((n, sIdx) => {
        const y = stringY[sIdx];
        if (!n) {
          el("text", { x: NUT_X - 20, y: y + 5, fill: "#ff6b6b", "font-size": 14, "font-weight": "700", "text-anchor": "middle" }, notesLayer).textContent = "×";
          return;
        }
        const x = n.fret === 0 ? NUT_X - 20 : (fretX[n.fret - 1] + fretX[n.fret]) / 2;
        const color = n.isRoot ? "#38e8ff" : "#ffb04d";
        const filter = n.isRoot ? "url(#hglowCyan)" : "url(#hglowAmber)";
        const g = el("g", {}, notesLayer);
        el("circle", { cx: x, cy: y, r: 18, fill: color, opacity: 0.24, filter }, g);
        el("circle", { cx: x, cy: y, r: 10.5, fill: "#071522", stroke: color, "stroke-width": 2.4 }, g);
        const label = showFingers ? (n.fret === 0 ? "0" : String(n.finger)) : NOTES[n.pc];
        el("text", { x, y: y + 3.8, fill: "#ffffff", "font-size": 10, "font-weight": "700", "text-anchor": "middle" }, g).textContent = label;
      });
    }

    const selectTonic = document.getElementById("h-select-tonic");
    NOTES.forEach((n, i) => { const opt = document.createElement("option"); opt.value = i; opt.textContent = n; selectTonic.appendChild(opt); });

    function getChords() {
      const m = MODES[currentMode];
      return m.intervals.map((interval, i) => {
        const rootPc = (currentTonic + interval) % 12;
        const quality = useTetrad ? m.tetrads[i] : m.triads[i];
        const suffix = useTetrad ? m.suffixTetrad[i] : m.suffixTriad[i];
        return { degree: m.degrees[i], name: NOTES[rootPc] + suffix, rootPc, quality, type: m.types[i], func: m.funcs[i], noteNames: QUALITIES[quality].map(s => NOTES[(rootPc + s) % 12]).join(" · ") };
      });
    }

    function selectAndPlay(index, chords, keepVoicingIdx = false) {
      selectedChordIdx = index;
      if (!keepVoicingIdx) currentVoicingIdx = 0;
      const chord = chords[index];
      const voicings = getCagedVoicings(chord.rootPc, chord.quality);
      const safeIdx = currentVoicingIdx % voicings.length;
      currentVoicingIdx = safeIdx;
      document.querySelectorAll(".chord-card").forEach(c => c.classList.remove("selected"));
      const card = document.querySelector(`.chord-card[data-index="${index}"]`);
      if (card) card.classList.add("selected");
      renderVoicing(chord, voicings, safeIdx);
      playVoicing(buildVoicingObjects(chord.rootPc, voicings[safeIdx]), document.getElementById("h-play-style").value);
    }

    function renderCustomBuilder(chords) {
      const degBox = document.getElementById("h-degree-buttons");
      degBox.innerHTML = "";
      chords.forEach((c, idx) => {
        const b = document.createElement("button");
        b.className = "degree-add-btn";
        b.textContent = `+ ${c.degree}`;
        b.title = `Adicionar ${c.name}`;
        b.addEventListener("click", () => {
          if (customSeq.length < 8) { customSeq.push(idx); renderCustomBuilder(chords); }
        });
        degBox.appendChild(b);
      });
      const preview = document.getElementById("h-custom-seq-preview");
      preview.textContent = customSeq.length ? customSeq.map(i => chords[i].name).join(" → ") : "Vazia";
    }

    function renderHarmony() {
      const chords = getChords();
      const grid = document.getElementById("h-harmony-grid");
      grid.innerHTML = "";

      chords.forEach((c, i) => {
        const card = document.createElement("div");
        card.className = "chord-card" + (i === selectedChordIdx ? " selected" : "");
        card.dataset.func = c.func; card.dataset.index = i;
        card.innerHTML = `<div class="card-top"><span class="degree">${c.degree}</span><span class="func-tag">${c.func}</span></div><div class="chord-name">${c.name}</div><div class="chord-notes">${c.noteNames}</div><div class="card-footer"><span>${c.type}</span><span class="play-mini">▶</span></div>`;
        card.addEventListener("click", () => selectAndPlay(i, chords, false));
        grid.appendChild(card);
      });

      const progGrid = document.getElementById("h-progressions-grid");
      progGrid.innerHTML = "";
      const list = MODES[currentMode].progressions.filter(p => currentFilter === "all" || p.tag === currentFilter);

      list.forEach((p) => {
        const elCard = document.createElement("div");
        elCard.className = "prog-card";
        elCard.dataset.progName = p.name;
        elCard.innerHTML = `<div><div class="prog-top-row"><span class="prog-name">${p.name}</span><span class="prog-tag">${p.tag}</span></div><div class="prog-chords">${p.idx.map(idx => chords[idx].name).join(" → ")}</div><div class="prog-desc">${p.desc}</div></div><button class="prog-play-btn" title="Tocar progressão">▶</button>`;
        elCard.addEventListener("click", () => runProgression(p.idx, chords, p.name));
        progGrid.appendChild(elCard);
      });

      renderCustomBuilder(chords);
      const chord = chords[selectedChordIdx];
      const voicings = getCagedVoicings(chord.rootPc, chord.quality);
      currentVoicingIdx = 0;
      renderVoicing(chord, voicings, 0);
    }

    function updateLiveStrip(indices, chords, activePos) {
      const box = document.getElementById("h-live-steps");
      box.innerHTML = "";
      indices.forEach((chordIdx, pos) => {
        const chip = document.createElement("span");
        chip.className = "step-chip" + (pos === activePos ? " now" : pos === (activePos + 1) % indices.length ? " next" : "");
        chip.textContent = `${chords[chordIdx].degree} (${chords[chordIdx].name})`;
        box.appendChild(chip);
      });
      const nextIdx = indices[(activePos + 1) % indices.length];
      document.getElementById("h-live-status").textContent = `Tocando ${posLabel(activePos, indices.length)} · Próximo: ${chords[nextIdx].name}`;
    }
    const posLabel = (pos, total) => `${pos + 1}/${total}`;

    function stopPlayback() {
      if (playTimer) { clearInterval(playTimer); playTimer = null; }
      document.querySelectorAll(".chord-card, .prog-card").forEach(el => el.classList.remove("playing", "active"));
      document.getElementById("h-live-status").textContent = "Parado";
    }

    function runProgression(indices, chords, progName) {
      if (!indices.length) return;
      stopPlayback();
      const progCard = document.querySelector(`.prog-card[data-prog-name="${progName}"]`);
      if (progCard) progCard.classList.add("active");

      let step = 0;
      const stepMs = Math.round((60 / bpm) * 1000 * 2); // 2 tempos por acorde
      const style = document.getElementById("h-play-style").value;

      const tick = () => {
        document.querySelectorAll(".chord-card").forEach(c => c.classList.remove("playing", "selected"));
        const chordIdx = indices[step];
        selectedChordIdx = chordIdx;
        currentVoicingIdx = 0;

        const card = document.querySelector(`.chord-card[data-index="${chordIdx}"]`);
        if (card) card.classList.add("playing", "selected");

        const chord = chords[chordIdx];
        const voicings = getCagedVoicings(chord.rootPc, chord.quality);
        renderVoicing(chord, voicings, 0);
        playVoicing(buildVoicingObjects(chord.rootPc, voicings[0]), style);
        updateLiveStrip(indices, chords, step);

        step++;
        if (step >= indices.length) {
          if (loopEnabled) {
            step = 0;
          } else {
            clearInterval(playTimer); playTimer = null;
            setTimeout(() => { document.querySelectorAll(".chord-card, .prog-card").forEach(el => el.classList.remove("playing", "active")); document.getElementById("h-live-status").textContent = "Concluído"; }, 900);
          }
        }
      };

      tick();
      playTimer = setInterval(tick, stepMs);
    }

    selectTonic.addEventListener("change", (e) => { stopPlayback(); currentTonic = +e.target.value; renderHarmony(); });
    document.getElementById("h-select-mode").addEventListener("change", (e) => { stopPlayback(); currentMode = e.target.value; customSeq = []; renderHarmony(); });
    document.getElementById("h-btn-triad").addEventListener("click", (e) => { stopPlayback(); useTetrad = false; e.target.classList.add("active"); document.getElementById("h-btn-tetrad").classList.remove("active"); renderHarmony(); });
    document.getElementById("h-btn-tetrad").addEventListener("click", (e) => { stopPlayback(); useTetrad = true; e.target.classList.add("active"); document.getElementById("h-btn-triad").classList.remove("active"); renderHarmony(); });

    document.querySelectorAll(".filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".filter-pill").forEach(b => b.classList.remove("active"));
        btn.classList.add("active"); currentFilter = btn.dataset.filter; renderHarmony();
      });
    });

    const bpmSlider = document.getElementById("h-bpm-slider");
    bpmSlider.addEventListener("input", (e) => { bpm = +e.target.value; document.getElementById("h-bpm-value").textContent = bpm; });

    document.getElementById("h-btn-loop").addEventListener("click", (e) => {
      loopEnabled = !loopEnabled;
      e.target.textContent = `Loop: ${loopEnabled ? "ON" : "OFF"}`;
      e.target.classList.toggle("active", loopEnabled);
    });

    document.getElementById("h-btn-play-custom").addEventListener("click", () => runProgression(customSeq, getChords(), "custom"));
    document.getElementById("h-btn-clear-custom").addEventListener("click", () => { customSeq = []; renderCustomBuilder(getChords()); });

    document.getElementById("h-btn-strum-again").addEventListener("click", () => selectAndPlay(selectedChordIdx, getChords(), true));
    document.getElementById("h-btn-alt-shape").addEventListener("click", () => { currentVoicingIdx++; selectAndPlay(selectedChordIdx, getChords(), true); });
    document.getElementById("h-btn-label-mode").addEventListener("click", (e) => {
      showFingers = !showFingers;
      e.target.textContent = showFingers ? "Exibir: Dedos (1–4)" : "Exibir: Notas (C D E)";
      const chord = getChords()[selectedChordIdx];
      renderVoicing(chord, getCagedVoicings(chord.rootPc, chord.quality), currentVoicingIdx);
    });
    document.getElementById("h-btn-stop").addEventListener("click", stopPlayback);

    buildFretboardBase();
    renderHarmony();
  
document.getElementById('btn-lab').addEventListener('click', () => {
  const sec = document.getElementById('prog-section');
  sec.hidden = !sec.hidden;
});
