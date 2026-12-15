import type { SystemKind } from "./symbols";

/**
 * A explicação animada de cada sistema ("Saiba mais"): os textos padrão de cada
 * passo e a lógica de avançar, voltar e pausar. Os textos podem ser trocados no
 * painel; os desenhos acompanham a ordem dos passos.
 */
export type ExplainerStep = { title: string; text: string };

export type Explainer = {
  /** Resumo de uma frase, usado também na descrição padrão das fotos da galeria. */
  summary: string;
  steps: ExplainerStep[];
  closing: { title: string; text: string };
};

export const EXPLAINERS: Record<SystemKind, Explainer> = {
  convencional: {
    summary:
      "Coletores planos no telhado aquecem a água, que sobe sozinha para o reservatório térmico (boiler) e fica guardada para o banho.",
    steps: [
      {
        title: "O sol aquece as placas",
        text: "Os coletores planos ficam no telhado, virados para o sol. Sob o vidro, uma chapa escura absorve o calor e o passa para os tubos por onde a água circula.",
      },
      {
        title: "A água quente sobe sozinha",
        text: "Água quente é mais leve que água fria. Ao esquentar nas placas ela sobe para o boiler, e a fria desce para ocupar o lugar. O ciclo se repete o dia todo, sem bomba e sem gastar energia.",
      },
      {
        title: "O boiler guarda o calor",
        text: "O reservatório térmico funciona como uma grande garrafa térmica: mantém a água quente por muitas horas, pronta para o banho da noite e da manhã seguinte.",
      },
      {
        title: "Banho quente ao abrir o registro",
        text: "A água sai do boiler direto para os chuveiros e torneiras. Em vários dias seguidos de chuva, um apoio elétrico no próprio boiler completa o aquecimento.",
      },
    ],
    closing: {
      title: "É assim que o sol vira banho quente",
      text: "Simples, silencioso e com pouca manutenção. A WM Solares calcula o tamanho certo para a sua casa e instala tudo.",
    },
  },
  vacuo: {
    summary:
      "Tubos de vidro com isolamento a vácuo captam o calor do sol e quase não o perdem; a água aquecida sobe para o reservatório térmico.",
    steps: [
      {
        title: "Tubos de vidro que prendem o calor",
        text: "Cada tubo tem duas paredes de vidro com vácuo entre elas, como uma garrafa térmica. A luz do sol entra e aquece a camada escura de dentro, e o calor não consegue sair.",
      },
      {
        title: "Rende bem em dia frio ou nublado",
        text: "Como o vácuo isola o tubo do ar de fora, o vento e o frio quase não roubam calor. E o formato redondo recebe sol de frente da manhã até a tarde.",
      },
      {
        title: "A água quente sobe para o reservatório",
        text: "A água aquecida dentro dos tubos fica mais leve e sobe para o reservatório térmico; a água fria desce e toma o lugar dela. Tudo acontece sozinho, sem bomba.",
      },
      {
        title: "Água bem quente o ano todo",
        text: "O reservatório mantém a água quente para os chuveiros e torneiras. Para longos períodos sem sol, um apoio elétrico garante o banho.",
      },
    ],
    closing: {
      title: "Alta eficiência o ano inteiro",
      text: "Ideal para quem quer água mais quente e bom rendimento também no inverno. A WM Solares indica o modelo e faz a instalação.",
    },
  },
  piscina: {
    summary:
      "A bomba faz a água da piscina passar por coletores no telhado; ela volta mais quente, e um controlador liga a circulação só quando há sol.",
    steps: [
      {
        title: "A bomba leva a água até o telhado",
        text: "A água sai da piscina, passa pelo filtro e é empurrada pela bomba até os coletores solares instalados no telhado.",
      },
      {
        title: "O sol aquece a água nos coletores",
        text: "Os coletores de piscina são feitos de um material escuro que resiste ao cloro. A água corre por dentro de muitos canais finos e vai ganhando o calor do sol.",
      },
      {
        title: "A água volta mais quente",
        text: "Depois de passar pelos coletores, a água retorna à piscina alguns graus mais quente. A cada volta a temperatura sobe mais um pouco.",
      },
      {
        title: "Um controlador cuida de tudo",
        text: "Sensores comparam a temperatura do telhado com a da piscina. A circulação só liga quando o sol consegue aquecer; à noite, a capa térmica ajuda a segurar o calor.",
      },
    ],
    closing: {
      title: "Piscina agradável por muito mais meses",
      text: "A WM Solares dimensiona a quantidade de coletores pelo tamanho da sua piscina e cuida da instalação completa.",
    },
  },
};

/** `step` vai de 0 ao total de passos; o valor igual ao total é a tela de encerramento. */
export type ExplainerState = { step: number; playing: boolean };

export type ExplainerAction =
  | { type: "next" }
  | { type: "prev" }
  | { type: "tick" }
  | { type: "toggle" }
  | { type: "restart" }
  | { type: "goto"; step: number };

export const initialExplainer: ExplainerState = { step: 0, playing: true };

export function explainerReducer(state: ExplainerState, action: ExplainerAction, total: number): ExplainerState {
  const atEnd = state.step >= total;

  const forward = (): ExplainerState => {
    if (atEnd) return state;
    const step = state.step + 1;
    return { step, playing: step >= total ? false : state.playing };
  };

  switch (action.type) {
    case "tick":
      // O tempo do passo acabou: segue adiante, a não ser que esteja em pausa.
      return state.playing ? forward() : state;
    case "next":
      return forward();
    case "prev":
      if (atEnd) return { step: Math.max(0, total - 1), playing: true };
      return { step: Math.max(0, state.step - 1), playing: state.playing };
    case "goto":
      return { step: Math.min(Math.max(0, action.step), Math.max(0, total - 1)), playing: true };
    case "toggle":
      return atEnd ? state : { ...state, playing: !state.playing };
    case "restart":
      return initialExplainer;
  }
}

/**
 * Qual das quatro etapas do desenho acompanha um passo. Com quatro passos é um
 * para um; se o painel tiver mais ou menos passos, o desenho se distribui entre eles.
 */
export function sceneStage(step: number, total: number, stages = 4): number {
  if (step >= total) return stages;
  if (total <= 1) return stages - 1;
  return Math.round((step * (stages - 1)) / (total - 1));
}
