/**
 * Clima Company - Perguntas do questionário, por assunto
 *
 * Cada assunto marcado pelo cliente vira uma etapa. Ela começa com a escala de 1 a 4
 * (quanto o cliente já sabe) e mostra só as perguntas que combinam com a resposta.
 *
 * Campos de cada pergunta:
 *   nome      nome curto da resposta, usado no resumo do app
 *   pergunta  o que o cliente lê, e também o que aparece no e-mail
 *   tipo      'uma' (escolhe uma), 'varias' (marca várias), 'texto' (linha), 'longo' (caixa de texto)
 *             ou 'orcamento' (anexo obrigatório do orçamento de outra empresa)
 *   opcoes    alternativas, para 'uma' e 'varias'
 *   niveis    [de, até] na escala; sem isso, aparece em todos os níveis
 *   se        só aparece se outra pergunta do mesmo assunto tiver uma destas respostas
 *   exemplo   texto de exemplo dentro do campo
 * Um item com 'aviso' mostra só uma explicação, sem pergunta.
 *
 * Imóvel novo é o que está "Em obra (construção nova)" ou "Ainda no projeto": ninguém usa ainda.
 *   imovelNovo          false: a pergunta (ou o assunto) não aparece nele; 'so': aparece só nele
 *   perguntaImovelNovo  troca o texto da pergunta
 *   opcoesSoExistente   alternativas que somem
 *   opcaoImovelNovo     troca o nome do assunto na primeira lista
 *   noProjeto: false    a pergunta some só em "Ainda no projeto"; na obra ela aparece
 */

const ESCALA_PADRAO = [
  ['Ainda não sei', 'Quero que vocês me orientem'],
  ['Tenho uma ideia', 'Sei o que quero resolver, mas não como'],
  ['Conheço as opções', 'Já pesquisei e quero comparar'],
  ['Sei o que quero', 'Tenho o sistema ou o projeto definido']
];

const TIPOS_DE_GAS = ['GLP (botijão ou central)', 'Gás natural (encanado)', 'Ainda não tem gás', 'Não sei'];

const PROJETO = {
  nome: 'Projeto', pergunta: 'Você já tem projeto?', tipo: 'uma', niveis: [3, 4],
  opcoes: ['Sim, projeto completo', 'Só a planta do imóvel', 'Não tenho']
};

const O_QUE_ESPERA = {
  nome: 'O que espera de nós', pergunta: 'O que você espera da Clima Company?', tipo: 'uma', niveis: [3, 4],
  opcoes: ['Projeto, equipamento e instalação', 'Equipamento e instalação', 'Só o equipamento', 'Só a instalação', 'Comparar com outro orçamento']
};

const ORCAMENTO = {
  nome: 'Orçamento para comparar', pergunta: 'Anexe o orçamento que você já tem', tipo: 'orcamento',
  se: { nome: 'O que espera de nós', valores: ['Comparar com outro orçamento'] }
};

const TEMAS = [
  {
    id: 'calefacao',
    nome: 'Calefação',
    opcao: 'Calefação (aquecer ambientes)',
    escala: ESCALA_PADRAO,
    perguntas: [
      { niveis: [1, 1], aviso: 'Calefação é o aquecimento dos ambientes da casa. O mais comum é água quente circulando por radiadores na parede ou por tubos embaixo do piso.' },
      { nome: 'O que quer resolver', pergunta: 'O que você quer resolver?', imovelNovo: false, tipo: 'varias', niveis: [1, 2],
        opcoes: ['Casa fria no inverno', 'Quartos frios à noite', 'Umidade ou mofo', 'Gasto alto com aquecedor elétrico', 'Mais conforto para hóspedes'] },
      { nome: 'Aquecimento atual', pergunta: 'Como você aquece os ambientes hoje?', imovelNovo: false, tipo: 'varias', niveis: [1, 3],
        opcoes: ['Não aqueço', 'Aquecedor elétrico portátil', 'Lareira', 'Ar-condicionado', 'Já tenho calefação'] },
      { nome: 'Ambientes', pergunta: 'Onde você quer aquecimento?', tipo: 'varias',
        opcoes: ['Casa toda', 'Quartos', 'Salas', 'Banheiros', 'Cozinha', 'Área externa ou varanda fechada'] },
      { nome: 'Área (m²)', pergunta: 'Qual a área aproximada a aquecer, em m²?', tipo: 'texto', exemplo: 'Ex.: 120' },
      { nome: 'Como quer distribuir o calor', pergunta: 'Como você quer distribuir o calor?', tipo: 'varias', niveis: [2, 4],
        opcoes: ['Radiadores', 'Piso aquecido com água', 'Piso aquecido elétrico', 'Toalheiros aquecidos', 'Ar quente (fan coil ou dutos)', 'Quero indicação'] },
      { nome: 'Quantidade de radiadores', pergunta: 'Quantos radiadores você imagina?', tipo: 'texto', niveis: [3, 4], exemplo: 'Ex.: 8, sendo 2 na sala',
        se: { nome: 'Como quer distribuir o calor', valores: ['Radiadores'] } },
      { nome: 'Contrapiso', pergunta: 'Como está o contrapiso?', noProjeto: false, tipo: 'uma', niveis: [2, 4],
        opcoes: ['Ainda não foi feito', 'Já está feito, sem acabamento', 'O piso está pronto', 'Não sei'],
        se: { nome: 'Como quer distribuir o calor', valores: ['Piso aquecido com água', 'Piso aquecido elétrico'] } },
      { nome: 'Revestimento do piso', pergunta: 'Qual será o acabamento do piso?', tipo: 'uma', niveis: [3, 4],
        opcoes: ['Porcelanato ou cerâmica', 'Madeira', 'Vinílico ou laminado', 'Pedra', 'Ainda não decidi'],
        se: { nome: 'Como quer distribuir o calor', valores: ['Piso aquecido com água', 'Piso aquecido elétrico'] } },
      { nome: 'Fonte de calor', pergunta: 'Qual fonte de calor você prefere?', tipo: 'uma', niveis: [2, 4],
        opcoes: ['Caldeira a gás', 'Bomba de calor', 'Caldeira elétrica', 'Lenha ou pellets', 'Quero comparar'] },
      { nome: 'Gás no imóvel', pergunta: 'Que gás tem no imóvel?', perguntaImovelNovo: 'Que gás o projeto prevê?', tipo: 'uma', niveis: [2, 4], opcoes: TIPOS_DE_GAS,
        se: { nome: 'Fonte de calor', valores: ['Caldeira a gás', 'Quero comparar'] } },
      { nome: 'Caldeira também para banho', pergunta: 'A caldeira também vai aquecer a água do banho?', tipo: 'uma', niveis: [2, 4],
        opcoes: ['Sim', 'Não, só os ambientes', 'Quero indicação'],
        se: { nome: 'Fonte de calor', valores: ['Caldeira a gás', 'Caldeira elétrica'] } },
      { nome: 'Energia elétrica', pergunta: 'Qual é a ligação de energia do imóvel?', perguntaImovelNovo: 'Qual vai ser a ligação de energia do imóvel?', tipo: 'uma', niveis: [3, 4],
        opcoes: ['Monofásica', 'Bifásica', 'Trifásica', 'Não sei'],
        se: { nome: 'Fonte de calor', valores: ['Bomba de calor', 'Caldeira elétrica', 'Quero comparar'] } },
      { nome: 'Janelas e isolamento', pergunta: 'Como são as janelas e o isolamento?', perguntaImovelNovo: 'Como vão ser as janelas e o isolamento?', tipo: 'varias', niveis: [3, 4],
        opcoes: ['Vidro simples', 'Vidro duplo', 'Muitas paredes de vidro', 'Pé-direito alto', 'Telhado com isolamento', 'Não sei'] },
      { nome: 'Controle de temperatura', pergunta: 'Como quer controlar a temperatura?', tipo: 'uma', niveis: [3, 4],
        opcoes: ['Um controle para a casa toda', 'Um controle por ambiente', 'Pelo celular', 'Quero indicação'] },
      PROJETO,
      { nome: 'Potência calculada', pergunta: 'Já tem a potência calculada?', tipo: 'texto', niveis: [4, 4], exemplo: 'Em kW ou kcal/h, se souber' },
      { nome: 'Marca e modelo desejados', pergunta: 'Tem marca ou modelo em mente?', tipo: 'texto', niveis: [4, 4], exemplo: 'Caldeira, radiadores, controles' },
      O_QUE_ESPERA,
      ORCAMENTO
    ]
  },
  {
    id: 'banho',
    nome: 'Água quente',
    opcao: 'Água quente para banho e torneiras',
    escala: ESCALA_PADRAO,
    perguntas: [
      { niveis: [1, 1], aviso: 'A água pode ser aquecida a gás, com energia solar ou com eletricidade. A melhor escolha depende do número de banhos e da estrutura do imóvel.' },
      { nome: 'Sistema atual', pergunta: 'Como a água é aquecida hoje?', imovelNovo: false, tipo: 'varias', niveis: [1, 3],
        opcoes: ['Chuveiro elétrico', 'Aquecedor a gás', 'Aquecedor solar', 'Reservatório elétrico (boiler)', 'Ainda não tem'] },
      { nome: 'O que incomoda', pergunta: 'O que incomoda hoje?', imovelNovo: false, tipo: 'varias', niveis: [1, 2],
        opcoes: ['A água demora a esquentar', 'Esquenta pouco no frio', 'A água quente acaba', 'Conta alta', 'Pouca pressão', 'Nada, é um imóvel novo'] },
      { nome: 'Quantidade de duchas', pergunta: 'Quantas duchas vão usar água quente?', tipo: 'uma', opcoes: ['1', '2', '3', '4', '5 ou mais'] },
      { nome: 'Número exato de duchas', pergunta: 'Quantas duchas são?', tipo: 'texto', exemplo: 'Ex.: 7',
        se: { nome: 'Quantidade de duchas', valores: ['5 ou mais'] } },
      { nome: 'Pessoas', pergunta: 'Quantas pessoas usam o imóvel?', perguntaImovelNovo: 'Quantas pessoas vão usar o imóvel?', tipo: 'texto', exemplo: 'Ex.: 4, e até 8 nos feriados' },
      { nome: 'Banhos ao mesmo tempo', pergunta: 'Quantos banhos podem acontecer ao mesmo tempo?', tipo: 'uma', niveis: [2, 4], opcoes: ['1', '2', '3', '4 ou mais'] },
      { nome: 'Outros pontos', pergunta: 'Onde mais quer água quente?', tipo: 'varias', niveis: [2, 4],
        opcoes: ['Pia da cozinha', 'Lavatórios', 'Banheira ou hidromassagem', 'Ducha de alta vazão', 'Lavanderia'] },
      { nome: 'Sistema desejado', pergunta: 'Qual sistema você prefere?', tipo: 'uma', niveis: [2, 4],
        opcoes: ['A gás, de passagem', 'A gás, com reservatório', 'Solar', 'Bomba de calor', 'Elétrico, com reservatório', 'Quero comparar'] },
      { nome: 'Gás no imóvel', pergunta: 'Que gás tem no imóvel?', perguntaImovelNovo: 'Que gás o projeto prevê?', tipo: 'uma', niveis: [2, 4], opcoes: TIPOS_DE_GAS,
        se: { nome: 'Sistema desejado', valores: ['A gás, de passagem', 'A gás, com reservatório', 'Quero comparar'] } },
      { nome: 'Local do aquecedor', pergunta: 'Onde o aquecedor vai ficar?', tipo: 'uma', niveis: [3, 4],
        opcoes: ['Área externa', 'Área de serviço', 'Casa de máquinas', 'Ainda não sei'],
        se: { nome: 'Sistema desejado', valores: ['A gás, de passagem', 'A gás, com reservatório'] } },
      { nome: 'Saída para chaminé', pergunta: 'Já existe saída para a chaminé?', perguntaImovelNovo: 'O projeto já prevê saída para a chaminé?', tipo: 'uma', niveis: [3, 4], opcoes: ['Sim', 'Não', 'Não sei'],
        se: { nome: 'Sistema desejado', valores: ['A gás, de passagem', 'A gás, com reservatório'] } },
      { nome: 'Telhado', pergunta: 'Como é o telhado?', perguntaImovelNovo: 'Como vai ser o telhado?', tipo: 'uma', niveis: [2, 4],
        opcoes: ['Telha de barro ou concreto', 'Telha metálica', 'Laje', 'Shingle', 'Não sei'],
        se: { nome: 'Sistema desejado', valores: ['Solar'] } },
      { nome: 'Sol no telhado', pergunta: 'O telhado pega sol na maior parte do dia?', perguntaImovelNovo: 'O telhado vai pegar sol na maior parte do dia?', tipo: 'uma', niveis: [2, 4],
        opcoes: ['Sim', 'Só parte do dia', 'Tem sombra de árvores ou prédios', 'Não sei'],
        se: { nome: 'Sistema desejado', valores: ['Solar'] } },
      { nome: 'Volume do reservatório', pergunta: 'Já sabe o volume do reservatório?', tipo: 'texto', niveis: [3, 4], exemplo: 'Ex.: 400 litros',
        se: { nome: 'Sistema desejado', valores: ['A gás, com reservatório', 'Solar', 'Bomba de calor', 'Elétrico, com reservatório'] } },
      { nome: 'Tubulação de água quente', pergunta: 'O imóvel já tem tubulação de água quente?', perguntaImovelNovo: 'O projeto já prevê tubulação de água quente?', tipo: 'uma', niveis: [2, 4],
        opcoes: ['Sim', 'Só em parte', 'Não', 'Não sei'] },
      { nome: 'Água quente imediata', pergunta: 'Quer água quente assim que abrir a torneira?', tipo: 'uma', niveis: [3, 4],
        opcoes: ['Sim, com recirculação', 'Não é prioridade', 'Quero entender melhor'] },
      PROJETO,
      { nome: 'Vazão', pergunta: 'Sabe a vazão necessária?', tipo: 'texto', niveis: [4, 4], exemplo: 'Ex.: 33 L/min' },
      { nome: 'Marca e modelo desejados', pergunta: 'Tem marca ou modelo em mente?', tipo: 'texto', niveis: [4, 4], exemplo: 'Ex.: Rinnai, modelo...' },
      O_QUE_ESPERA,
      ORCAMENTO
    ]
  },
  {
    id: 'piscina',
    nome: 'Piscina',
    opcao: 'Aquecimento de piscina',
    escala: ESCALA_PADRAO,
    perguntas: [
      { niveis: [1, 1], aviso: 'As opções mais usadas são o coletor solar, que gasta pouco e depende do sol, e a bomba de calor, que mantém a temperatura mesmo em dias frios.' },
      { nome: 'Tamanho', pergunta: 'Qual o tamanho aproximado da piscina?', tipo: 'texto', exemplo: 'Ex.: 8 x 4 m, 1,40 m de fundura' },
      { nome: 'Local', pergunta: 'Onde fica a piscina?', perguntaImovelNovo: 'Onde vai ficar a piscina?', tipo: 'uma', opcoes: ['Ao ar livre', 'Em área coberta', 'Em ambiente fechado', 'Ainda vai ser construída'] },
      { nome: 'Quando quer usar', pergunta: 'Quando você quer usar?', tipo: 'uma', opcoes: ['O ano todo', 'Fins de semana e feriados', 'Só nos meses mais quentes', 'Uso comercial, todos os dias'] },
      { nome: 'Temperatura desejada', pergunta: 'Qual temperatura você quer na água?', tipo: 'uma', niveis: [2, 4],
        opcoes: ['Até 28 °C', 'De 29 a 32 °C', '33 °C ou mais', 'Quero indicação'] },
      { nome: 'Sistema desejado', pergunta: 'Qual sistema você prefere?', tipo: 'uma', niveis: [2, 4],
        opcoes: ['Coletor solar', 'Bomba de calor', 'Solar com bomba de calor', 'A gás', 'Quero comparar'] },
      { nome: 'Área livre no telhado', pergunta: 'Quanto espaço com sol você tem no telhado?', perguntaImovelNovo: 'Quanto espaço com sol você vai ter no telhado?', tipo: 'texto', niveis: [2, 4], exemplo: 'Ex.: 30 m² sem sombra',
        se: { nome: 'Sistema desejado', valores: ['Coletor solar', 'Solar com bomba de calor'] } },
      { nome: 'Energia elétrica', pergunta: 'Qual é a ligação de energia do imóvel?', perguntaImovelNovo: 'Qual vai ser a ligação de energia do imóvel?', tipo: 'uma', niveis: [2, 4],
        opcoes: ['Monofásica', 'Bifásica', 'Trifásica', 'Não sei'],
        se: { nome: 'Sistema desejado', valores: ['Bomba de calor', 'Solar com bomba de calor'] } },
      { nome: 'Gás no imóvel', pergunta: 'Que gás tem no imóvel?', perguntaImovelNovo: 'Que gás o projeto prevê?', tipo: 'uma', niveis: [2, 4], opcoes: TIPOS_DE_GAS,
        se: { nome: 'Sistema desejado', valores: ['A gás'] } },
      { nome: 'Capa térmica', pergunta: 'Usa ou pretende usar capa térmica?', opcoesSoExistente: ['Já uso'], perguntaImovelNovo: 'Pretende usar capa térmica?', tipo: 'uma', niveis: [3, 4], opcoes: ['Já uso', 'Pretendo usar', 'Não quero', 'Quero entender melhor'] },
      { nome: 'Itens da piscina', pergunta: 'O que mais a piscina tem?', opcoesSoExistente: ['Aquecimento que já existe'], perguntaImovelNovo: 'O que mais a piscina vai ter?', tipo: 'varias', niveis: [3, 4],
        opcoes: ['Hidromassagem ou spa', 'Cascata', 'Borda infinita', 'Prainha', 'Aquecimento que já existe'] },
      { nome: 'Casa de máquinas', pergunta: 'A que distância fica a casa de máquinas?', perguntaImovelNovo: 'A que distância vai ficar a casa de máquinas?', tipo: 'texto', niveis: [3, 4], exemplo: 'Ex.: 10 metros da piscina' },
      PROJETO,
      { nome: 'Volume', pergunta: 'Sabe o volume de água?', tipo: 'texto', niveis: [4, 4], exemplo: 'Ex.: 45 mil litros' },
      { nome: 'Marca e modelo desejados', pergunta: 'Tem marca, modelo ou potência em mente?', tipo: 'texto', niveis: [4, 4] },
      O_QUE_ESPERA,
      ORCAMENTO
    ]
  },
  {
    id: 'pressao',
    nome: 'Pressão de água',
    opcao: 'Mais pressão de água',
    opcaoImovelNovo: 'Pressurização da água',
    escala: ESCALA_PADRAO,
    perguntas: [
      { imovelNovo: 'so', niveis: [1, 1], aviso: 'Antes de o imóvel ficar pronto, dá para prever a bomba e a tubulação certas para a água sair com boa pressão em todas as duchas.' },
      { nome: 'Onde falta pressão', pergunta: 'Onde a água sai fraca?', imovelNovo: false, tipo: 'varias',
        opcoes: ['Em todo o imóvel', 'Só nas duchas', 'Só na água quente', 'No andar de cima', 'Em um ponto só'] },
      { nome: 'Quando acontece', pergunta: 'Quando isso acontece?', imovelNovo: false, tipo: 'uma', niveis: [1, 3],
        opcoes: ['Sempre', 'Quando abre mais de um ponto', 'Em alguns horários', 'Começou há pouco tempo'] },
      { nome: 'Origem da água', pergunta: 'De onde vem a água do imóvel?', perguntaImovelNovo: 'De onde vai vir a água do imóvel?', tipo: 'uma', niveis: [2, 4],
        opcoes: ["Caixa d'água", 'Direto da rua', 'Poço ou cisterna', 'Não sei'] },
      { nome: "Altura da caixa d'água", pergunta: "Qual a altura entre a caixa d'água e a ducha mais alta?", perguntaImovelNovo: "Qual vai ser a altura entre a caixa d'água e a ducha mais alta?", tipo: 'uma', niveis: [2, 4],
        opcoes: ['Menos de 2 metros', 'De 2 a 5 metros', 'Mais de 5 metros', 'Não sei'],
        se: { nome: 'Origem da água', valores: ["Caixa d'água"] } },
      { nome: 'Solução desejada', pergunta: 'O que você tem em mente?', opcoesSoExistente: ['Trocar uma bomba que já existe'], tipo: 'uma', niveis: [2, 4],
        opcoes: ['Pressurizar o imóvel todo', 'Pressurizar só alguns pontos', 'Trocar uma bomba que já existe', 'Quero indicação'] },
      { nome: 'Bomba atual', pergunta: 'Qual é a bomba que existe hoje?', tipo: 'texto', niveis: [2, 4], exemplo: 'Marca, modelo ou potência',
        se: { nome: 'Solução desejada', valores: ['Trocar uma bomba que já existe'] } },
      { nome: 'Pontos ao mesmo tempo', pergunta: 'Quantos pontos podem ficar abertos ao mesmo tempo?', tipo: 'uma', niveis: [3, 4], opcoes: ['1', '2', '3', '4 ou mais'] },
      { nome: 'Aquecedor no imóvel', pergunta: 'Tem aquecedor de água?', perguntaImovelNovo: 'O projeto prevê aquecedor de água?', tipo: 'uma', niveis: [3, 4], opcoes: ['A gás', 'Solar', 'Elétrico, com reservatório', 'Não tem'] },
      { nome: 'Voltagem', pergunta: 'Qual a voltagem no local da bomba?', perguntaImovelNovo: 'Qual vai ser a voltagem no local da bomba?', tipo: 'uma', niveis: [3, 4], opcoes: ['127 V', '220 V', 'Trifásica', 'Não sei'] },
      { nome: 'Vazão e pressão', pergunta: 'Sabe a vazão e a pressão necessárias?', tipo: 'texto', niveis: [4, 4], exemplo: 'Ex.: 60 L/min e 20 mca' },
      { nome: 'Marca e modelo desejados', pergunta: 'Tem marca ou modelo em mente?', tipo: 'texto', niveis: [4, 4], exemplo: 'Ex.: Rowa, Texius' },
      O_QUE_ESPERA,
      ORCAMENTO
    ]
  },
  {
    id: 'manutencao',
    nome: 'Manutenção',
    opcao: 'Conserto ou manutenção',
    imovelNovo: false,
    perguntaEscala: 'Quanto você já sabe sobre o problema?',
    escala: [
      ['Ainda não sei', 'Só percebi que algo está errado'],
      ['Tenho uma ideia', 'Sei qual é o equipamento'],
      ['Já investiguei', 'Tenho código de erro ou avaliação'],
      ['Sei o que preciso', 'Sei a peça ou o serviço']
    ],
    perguntas: [
      { nome: 'Equipamento', pergunta: 'Qual é o equipamento?', tipo: 'uma',
        opcoes: ['Aquecedor a gás', 'Aquecedor solar', 'Caldeira ou calefação', 'Bomba de calor', 'Bomba ou pressurizador', 'Não sei'] },
      { nome: 'O que acontece', pergunta: 'O que está acontecendo?', tipo: 'varias',
        opcoes: ['Não liga ou não acende', 'Não esquenta', 'Liga e desliga sozinho', 'Vazamento de água', 'Barulho estranho', 'Cheiro de gás', 'Nada, quero revisão preventiva'] },
      { se: { nome: 'O que acontece', valores: ['Cheiro de gás'] }, alerta: true,
        aviso: 'Com cheiro de gás, não espere nosso contato: feche o registro, abra portas e janelas, não acenda fogo nem mexa em interruptores e saia do local. Em emergência, ligue 193 (Bombeiros).' },
      { nome: 'Desde quando', pergunta: 'Desde quando isso acontece?', tipo: 'uma', niveis: [1, 3],
        opcoes: ['Começou hoje', 'Nesta semana', 'Há mais de um mês', 'Vai e volta'] },
      { nome: 'Marca e modelo', pergunta: 'Qual a marca e o modelo?', tipo: 'texto', niveis: [2, 4], exemplo: 'Costuma estar na etiqueta do aparelho' },
      { nome: 'Idade do equipamento', pergunta: 'Quanto tempo tem o equipamento?', tipo: 'uma', niveis: [2, 4],
        opcoes: ['Menos de 1 ano', 'De 1 a 5 anos', 'De 5 a 10 anos', 'Mais de 10 anos', 'Não sei'] },
      { nome: 'Última revisão', pergunta: 'Quando foi a última revisão?', tipo: 'uma', niveis: [2, 4],
        opcoes: ['Há menos de 1 ano', 'Há mais de 1 ano', 'Nunca fez', 'Não sei'] },
      { nome: 'Código de erro', pergunta: 'Aparece algum código de erro?', tipo: 'texto', niveis: [3, 4], exemplo: 'Ex.: 11, E1' },
      { nome: 'Avaliação anterior', pergunta: 'Algum técnico já avaliou? O que ele disse?', tipo: 'longo', niveis: [3, 4] },
      { nome: 'Garantia', pergunta: 'Ainda está na garantia?', tipo: 'uma', niveis: [3, 4], opcoes: ['Sim', 'Não', 'Não sei'] },
      { nome: 'Peça ou serviço', pergunta: 'Qual peça ou serviço você precisa?', tipo: 'texto', niveis: [4, 4] },
      { nome: 'Já tem a peça', pergunta: 'Você já tem a peça?', tipo: 'uma', niveis: [4, 4], opcoes: ['Sim', 'Não, preciso comprar', 'Não se aplica'] },
      { nome: 'Mais detalhes', pergunta: 'Quer explicar melhor?', tipo: 'longo', niveis: [1, 2], exemplo: 'Conte do seu jeito o que você percebeu' }
    ]
  },
  {
    id: 'orientacao',
    nome: 'Orientação',
    opcao: 'Ainda não sei, quero orientação',
    perguntas: [
      { nome: 'O que quer melhorar', pergunta: 'O que você gostaria de melhorar?', imovelNovo: false, tipo: 'varias',
        opcoes: ['Passo frio dentro de casa', 'Banho ruim ou frio', 'Piscina fria', 'Água fraca', 'Conta de luz ou gás alta', 'Estou construindo e quero planejar'] },
      { nome: 'O que quer planejar', pergunta: 'O que você quer ter no imóvel?', imovelNovo: 'so', tipo: 'varias',
        opcoes: ['Ambientes aquecidos', 'Banho quente e forte', 'Piscina aquecida', 'Boa pressão de água', 'Conta de luz ou gás baixa'] },
      { nome: 'Como imagina', pergunta: 'Conte como seria o resultado ideal', tipo: 'longo', exemplo: 'Pode explicar do seu jeito, sem termos técnicos' }
    ]
  }
];
