/**
 * Clima Company - Questionário
 * As respostas vão para o app da Clima Company (que notifica os celulares) e,
 * também, por e-mail, pelo Web3Forms.
 */

// Cole aqui a chave que o Web3Forms manda para o seu e-mail (https://web3forms.com).
// Ela pode ficar visível no site: só serve para enviar mensagens para o dono da chave.
const WEB3FORMS_KEY = 'ba7f1def-f099-4282-a022-1af053f7ea33';

const APP_URL = 'https://backend-production-cae4.up.railway.app/questionarios';
const ENVIO_URL = 'https://api.web3forms.com/submit';
const WHATSAPP = '5512996812419';

const form = document.getElementById('quiz');
const btnBack = document.getElementById('quiz-back');
const btnNext = document.getElementById('quiz-next');
const errorBox = document.getElementById('quiz-error');

// --- Montagem das etapas a partir de questionario-perguntas.js ---
const escapeHtml = (text) => text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fieldName = (tema, nome) => `${tema.nome} - ${nome}`;

// Atributos lidos por updateQuestions para decidir se a pergunta aparece
const conditionAttrs = (tema, { niveis, se, imovelNovo, noProjeto, pergunta, perguntaImovelNovo }) => {
  let attrs = `data-question data-tema="${tema.id}"`;
  if (niveis) attrs += ` data-min="${niveis[0]}" data-max="${niveis[1]}"`;
  if (se) attrs += ` data-if-name="${escapeHtml(fieldName(tema, se.nome))}" data-if-values="${escapeHtml(JSON.stringify(se.valores))}"`;
  if (imovelNovo !== undefined) attrs += ` data-imovel-novo="${imovelNovo ? 'so' : 'nao'}"`;
  if (noProjeto === false) attrs += ' data-fora-do-projeto';
  if (perguntaImovelNovo) attrs += ` data-texto="${escapeHtml(pergunta)}" data-texto-novo="${escapeHtml(perguntaImovelNovo)}"`;
  return attrs;
};

const renderScale = (tema) => `
  <fieldset data-question data-tema="${tema.id}" data-required data-error="Escolha uma opção da escala.">
    <legend>${escapeHtml(tema.perguntaEscala || 'Quanto você já sabe sobre o que precisa?')}</legend>
    <div class="quiz-scale">
      ${tema.escala.map(([titulo, descricao], i) => `
        <label>
          <input type="radio" name="${escapeHtml(fieldName(tema, 'Quanto já sabe'))}" value="${escapeHtml(`${titulo} (${descricao})`)}" data-level="${i + 1}">
          <span class="quiz-meter" aria-hidden="true">${[0, 1, 2, 3].map((n) => `<i${n <= i ? ' class="on"' : ''}></i>`).join('')}</span>
          <strong>${escapeHtml(titulo)}</strong>
          <span class="quiz-scale-text">${escapeHtml(descricao)}</span>
        </label>`).join('')}
    </div>
  </fieldset>`;

const renderQuestion = (tema, item) => {
  const attrs = conditionAttrs(tema, item);
  if (item.aviso) return `<p class="quiz-note${item.alerta ? ' quiz-alert' : ''}" ${item.alerta ? 'role="alert"' : ''} ${attrs}>${escapeHtml(item.aviso)}</p>`;

  const name = escapeHtml(fieldName(tema, item.nome));
  const title = escapeHtml(item.pergunta);
  if (item.tipo === 'texto' || item.tipo === 'longo') {
    const placeholder = item.exemplo ? ` placeholder="${escapeHtml(item.exemplo)}"` : '';
    return `<label class="quiz-field" ${attrs}>${title}
      ${item.tipo === 'texto' ? `<input type="text" name="${name}"${placeholder}>` : `<textarea name="${name}" rows="3"${placeholder}></textarea>`}
    </label>`;
  }

  const type = item.tipo === 'varias' ? 'checkbox' : 'radio';
  return `<fieldset ${attrs}>
    <legend>${title}${type === 'checkbox' ? ' <small>Pode marcar mais de uma</small>' : ''}</legend>
    <div class="quiz-options">
      ${item.opcoes.map((opcao) => `<label><input type="${type}" name="${name}" value="${escapeHtml(opcao)}"${item.opcoesSoExistente?.includes(opcao) ? ' data-so-existente' : ''}><span>${escapeHtml(opcao)}</span></label>`).join('')}
    </div>
  </fieldset>`;
};

document.getElementById('quiz-procura').innerHTML = TEMAS.map((tema) => `
  <label><input type="checkbox" name="Procura" value="${escapeHtml(tema.opcao)}" data-pick="${tema.id}"><span>${escapeHtml(tema.opcao)}</span></label>`).join('');

document.getElementById('quiz-temas').innerHTML = TEMAS.map((tema) => `
  <section class="quiz-step" data-step data-step-tema="${tema.id}" hidden>
    <h2 tabindex="-1">${escapeHtml(tema.nome)}</h2>
    ${tema.escala ? renderScale(tema) : ''}
    ${tema.perguntas.map((item) => renderQuestion(tema, item)).join('')}
  </section>`).join('');

// --- Perguntas e etapas que dependem das respostas ---
const allSteps = [...form.querySelectorAll('[data-step]')];
const questions = [...form.querySelectorAll('[data-question]')];
let current = allSteps[0];

const getSituacao = () => form.querySelector('[name="Situação do imóvel"]:checked')?.value;
// Imóvel que ninguém usa ainda: não cabe perguntar como ele funciona hoje
const isImovelNovo = () => ['Em obra (construção nova)', 'Ainda no projeto'].includes(getSituacao());
const isPicked = (temaId) => form.querySelector(`[data-pick="${temaId}"]`).matches(':checked:enabled');
const isStepActive = (step) => {
  if (step.dataset.stepTema) return isPicked(step.dataset.stepTema);
  return !('stepOptional' in step.dataset) || !!step.querySelector('[data-question]:not([hidden])');
};
const getSteps = () => allSteps.filter(isStepActive);

const isQuestionActive = ({ dataset }) => {
  if (dataset.tema && !isPicked(dataset.tema)) return false;
  if (dataset.imovelNovo && (dataset.imovelNovo === 'so') !== isImovelNovo()) return false;
  if ('foraDoProjeto' in dataset && getSituacao() === 'Ainda no projeto') return false;
  // Só para quem marcou pelo menos um destes assuntos
  if (dataset.ifPick && !dataset.ifPick.split(' ').some(isPicked)) return false;
  if (dataset.min) {
    const level = form.querySelector(`[data-tema="${dataset.tema}"] [data-level]:checked`);
    if (!level || level.dataset.level < dataset.min || level.dataset.level > dataset.max) return false;
  }
  if (dataset.ifName) {
    const values = JSON.parse(dataset.ifValues);
    return [...form.elements].some((el) => el.name === dataset.ifName && el.checked && !el.disabled && values.includes(el.value));
  }
  // Sem condição própria, espera a escala do assunto ser respondida
  const hasScale = dataset.tema && form.querySelector(`[data-tema="${dataset.tema}"] [data-level]`);
  return !hasScale || 'required' in dataset || !!form.querySelector(`[data-tema="${dataset.tema}"] [data-level]:checked`);
};

// Pergunta escondida fica desativada, então não vai no e-mail. A ordem da página garante
// que a pergunta principal seja avaliada antes das que dependem dela.
const updateQuestions = () => {
  const novo = isImovelNovo();
  TEMAS.forEach((tema) => {
    const input = form.querySelector(`[data-pick="${tema.id}"]`);
    const opcao = (novo && tema.opcaoImovelNovo) || tema.opcao;
    input.value = opcao;
    input.nextElementSibling.textContent = opcao;
    input.disabled = novo && tema.imovelNovo === false;
    input.closest('label').hidden = input.disabled;
  });
  // Alternativa que só faz sentido para quem marcou o assunto
  form.querySelectorAll('[data-option-pick]').forEach((input) => {
    input.disabled = !isPicked(input.dataset.optionPick);
    input.closest('label').hidden = input.disabled;
  });
  questions.forEach((question) => {
    const active = isQuestionActive(question);
    question.hidden = !active;
    question.querySelectorAll('input, textarea, select').forEach((el) => {
      const semSentido = novo && 'soExistente' in el.dataset;
      el.disabled = !active || semSentido;
      if ('soExistente' in el.dataset) el.closest('label').hidden = semSentido;
    });
    if (question.dataset.textoNovo) {
      const { texto, textoNovo } = question.dataset;
      (question.querySelector('legend') || question).firstChild.textContent = `${novo ? textoNovo : texto} `;
    }
  });
};

const updateProgress = () => {
  const steps = getSteps();
  const position = steps.indexOf(current) + 1;
  document.getElementById('quiz-step-label').textContent = `Etapa ${position} de ${steps.length}`;
  document.getElementById('quiz-progress-bar').style.width = `${(position / steps.length) * 100}%`;
};

const showStep = (step) => {
  current = step;
  const steps = getSteps();
  allSteps.forEach((el) => { el.hidden = el !== step; });
  btnBack.hidden = step === steps[0];
  btnNext.textContent = step === steps.at(-1) ? 'Enviar respostas' : 'Continuar';
  errorBox.hidden = true;
  updateProgress();
};

const goToStep = (step) => {
  showStep(step);
  window.scrollTo({ top: 0 });
  step.querySelector('h2').focus({ preventScroll: true });
};

const clearMessage = (container) => {
  container.querySelector('.quiz-msg:not(.quiz-file-error)')?.remove();
  container.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
};

const showMessage = (container, text) => {
  const msg = document.createElement('p');
  msg.className = 'quiz-msg';
  msg.textContent = text;
  container.appendChild(msg);
};

const isFieldValid = (el) => {
  const value = el.value.trim();
  if (el.required && !value) return false;
  if (el.hasAttribute('data-phone')) {
    const digits = value.replace(/\D/g, '');
    return digits.length >= 10 && digits.length <= 13;
  }
  return el.checkValidity();
};

const validateStep = (step) => {
  let firstInvalid = null;

  step.querySelectorAll('fieldset[data-required]:not([hidden])').forEach((group) => {
    clearMessage(group);
    const { upload } = group.dataset;
    if (upload ? uploads[upload].files.length : group.querySelector('input:checked:enabled')) return;
    showMessage(group, group.dataset.error);
    firstInvalid = firstInvalid || group.querySelector('input:enabled');
  });

  step.querySelectorAll('.quiz-field [data-error]:enabled').forEach((el) => {
    const field = el.closest('.quiz-field');
    clearMessage(field);
    if (isFieldValid(el)) return;
    el.setAttribute('aria-invalid', 'true');
    showMessage(field, el.dataset.error);
    firstInvalid = firstInvalid || el;
  });

  if (firstInvalid) firstInvalid.focus();
  return !firstInvalid;
};

// --- Prioridades: algumas não combinam entre si ---
const NAO_COMBINAM = [
  ['Conforto', 'Economia', 'Mais conforto pede um sistema mais potente e ligado por mais tempo, então a conta do mês sobe.'],
  ['Conforto', 'Preço', 'Os sistemas mais confortáveis têm mais potência e mais recursos, então custam mais.'],
  ['Durabilidade', 'Preço', 'Os equipamentos que duram mais são feitos com materiais melhores, então custam mais.']
];
const PRECO_E_ECONOMIA = 'Preço e economia juntos ficam razoáveis: não é o mais barato na compra nem a menor conta do mês, mas um meio-termo.';
const priorityInputs = [...form.querySelectorAll('[name="O que mais importa"]')];
const priorityDialog = document.getElementById('quiz-prioridade');
const priorityNote = document.getElementById('quiz-prioridade-nota');

const getConflict = (a, b) => NAO_COMBINAM.find((pair) => pair.includes(a.value) && pair.includes(b.value))?.[2];

const updatePriorityNote = () => {
  const checked = priorityInputs.filter((input) => input.checked).map((input) => input.value);
  const show = checked.includes('Preço') && checked.includes('Economia');
  priorityNote.textContent = show ? PRECO_E_ECONOMIA : '';
  priorityNote.hidden = !show;
};

const showPriorityDialog = (chosen, conflicts) => {
  const names = conflicts.map((input) => input.value).join(' e ');
  const keep = (discarded) => {
    discarded.forEach((input) => { input.checked = false; });
    updatePriorityNote();
    priorityDialog.close();
  };
  document.getElementById('quiz-prioridade-titulo').textContent = `${chosen.value} não combina com ${names}`;
  document.getElementById('quiz-prioridade-motivos').replaceChildren(...conflicts.map((input) => {
    const reason = document.createElement('p');
    reason.textContent = getConflict(chosen, input);
    return reason;
  }));
  const keepChosen = document.getElementById('quiz-prioridade-nova');
  const keepPrevious = document.getElementById('quiz-prioridade-anterior');
  keepChosen.textContent = `Ficar com ${chosen.value}`;
  keepPrevious.textContent = `Ficar com ${names}`;
  keepChosen.onclick = () => keep(conflicts);
  keepPrevious.onclick = () => keep([chosen]);
  // Fechou sem escolher (tecla Esc ou "voltar" do celular): fica com o que já estava marcado
  priorityDialog.onclose = () => {
    if (!chosen.checked || !conflicts.some((input) => input.checked)) return;
    chosen.checked = false;
    updatePriorityNote();
  };
  priorityDialog.showModal();
};

priorityInputs.forEach((input) => {
  input.addEventListener('change', () => {
    updatePriorityNote();
    const conflicts = input.checked ? priorityInputs.filter((other) => other !== input && other.checked && getConflict(input, other)) : [];
    if (conflicts.length) showPriorityDialog(input, conflicts);
  });
});

// --- Arquivos: projeto e orçamento de outra empresa ---
const MAX_FILES = 3; // de cada tipo; o servidor aceita 6 por envio
const MAX_FILE_SIZE = 20 * 1024 * 1024; // o mesmo limite do servidor
const uploads = {
  projeto: { rotulo: 'Projeto em PDF', extensoes: /\.pdf$/i, recusa: 'não é PDF', prefixo: '', files: [] },
  orcamento: { rotulo: 'Orçamento para comparar', extensoes: /\.(pdf|jpe?g|png|webp)$/i, recusa: 'não é PDF nem foto (JPG ou PNG)', prefixo: 'Orçamento - ', files: [] }
};
const getUploadGroup = (tipo) => form.querySelector(`[data-upload="${tipo}"]`);

// Só os anexos pedidos agora: se o cliente desistir de comparar, o orçamento não vai
const getActiveUploads = () => Object.entries(uploads)
  .map(([tipo, upload]) => ({ ...upload, group: getUploadGroup(tipo) }))
  .filter(({ group, files }) => !group.hidden && files.length);

const renderFiles = (tipo) => {
  const upload = uploads[tipo];
  const group = getUploadGroup(tipo);
  const list = group.querySelector('.quiz-files');
  const input = group.querySelector('input[type="file"]');
  list.replaceChildren(...upload.files.map((file) => {
    const item = document.createElement('li');
    const name = document.createElement('span');
    name.textContent = file.name;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = 'Remover';
    remove.setAttribute('aria-label', `Remover ${file.name}`);
    remove.addEventListener('click', () => {
      upload.files = upload.files.filter((other) => other !== file);
      group.querySelector('.quiz-file-error').hidden = true;
      renderFiles(tipo);
      input.focus();
    });
    item.append(name, remove);
    return item;
  }));
  list.hidden = !upload.files.length;
  input.closest('label').hidden = upload.files.length >= MAX_FILES;
};

const getFileProblem = (file, { files, extensoes, recusa }) => {
  // pelo nome ou pelo tipo: alguns celulares mandam o arquivo sem extensão
  if (!extensoes.test(file.name) && !extensoes.test(`.${file.type.split('/').pop()}`)) return `"${file.name}" ${recusa}.`;
  if (file.size > MAX_FILE_SIZE) return `"${file.name}" passa de 20 MB. Você pode mandar esse pelo WhatsApp.`;
  if (files.length >= MAX_FILES) return `Dá para anexar até ${MAX_FILES} arquivos.`;
  return null;
};

form.querySelectorAll('[data-upload] input[type="file"]').forEach((input) => {
  input.addEventListener('change', (event) => {
    // Aqui o "change" geral do formulário não interessa: ele apagaria a mensagem de erro
    event.stopPropagation();
    const group = input.closest('[data-upload]');
    const upload = uploads[group.dataset.upload];
    const errorText = group.querySelector('.quiz-file-error');
    const problems = new Set();
    [...input.files].forEach((file) => {
      if (upload.files.some((other) => other.name === file.name && other.size === file.size)) return;
      const problem = getFileProblem(file, upload);
      if (problem) problems.add(problem);
      else upload.files.push(file);
    });
    input.value = ''; // permite escolher de novo um arquivo removido
    clearMessage(group);
    errorText.textContent = [...problems].join(' ');
    errorText.hidden = !problems.size;
    renderFiles(group.dataset.upload);
  });
});

// Um por vez, depois das respostas: se um arquivo falhar, o contato do cliente já está salvo.
// Devolve os nomes dos que não foram.
const sendFiles = async (codigo) => {
  const failed = [];
  const pending = getActiveUploads().flatMap(({ files, prefixo }) => files.map((file) => ({ file, prefixo })));
  for (const { file, prefixo } of pending) {
    try {
      if (!codigo) throw new Error('As respostas não chegaram ao app');
      const data = new FormData();
      data.append('arquivo', file, prefixo + file.name);
      const response = await fetch(`${APP_URL}/${codigo}/arquivos`, { method: 'POST', body: data });
      if (!response.ok) throw new Error(`App recusou o arquivo (${response.status})`);
    } catch (error) {
      console.error('Erro ao enviar o arquivo:', error);
      failed.push(file.name);
    }
  }
  return failed;
};

const showFilesError = (names) => {
  const box = document.getElementById('quiz-file-failed');
  const link = document.createElement('a');
  link.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Olá! Preenchi o questionário do site e quero mandar os arquivos.')}`;
  link.target = '_blank';
  link.rel = 'noopener';
  link.textContent = 'Mandar pelo WhatsApp';
  box.replaceChildren(`Suas respostas chegaram, mas não conseguimos receber: ${names.join(', ')}. `, link);
  box.hidden = false;
};

// A pergunta como o cliente leu, sem o "Opcional" ou o "Pode marcar mais de uma"
const getQuestionText = (field) => (field.closest('fieldset')?.querySelector('legend') || field.closest('.quiz-field')).firstChild.textContent.trim();

// Junta as respostas preenchidas, na ordem do questionário. "rotulo" é o nome curto, para o
// resumo no app. Ex.: { assunto: "Água quente", rotulo: "Pessoas", pergunta: "Quantas pessoas usam o imóvel?", resposta: "8" }
const getAnswers = () => {
  const answers = new Map();
  new FormData(form).forEach((value, name) => {
    const text = value.trim();
    if (!text || name === 'botcheck') return;
    if (answers.has(name)) {
      answers.get(name).resposta += `, ${text}`;
      return;
    }
    const field = [...form.elements].find((el) => el.name === name && !el.disabled);
    const temaId = field.closest('[data-step-tema]')?.dataset.stepTema;
    const assunto = TEMAS.find((tema) => tema.id === temaId)?.nome;
    answers.set(name, {
      assunto,
      rotulo: assunto ? name.slice(assunto.length + 3) : name === 'email' ? 'E-mail' : name,
      pergunta: getQuestionText(field),
      resposta: text
    });
  });
  getActiveUploads().forEach(({ rotulo, group, files }) => {
    answers.set(rotulo, { rotulo, pergunta: getQuestionText(group.querySelector('input')), resposta: files.map((file) => file.name).join(', ') });
  });
  return [...answers.values()];
};

const findAnswer = (answers, rotulo) => answers.find((answer) => answer.rotulo === rotulo)?.resposta;
const isContact = ({ rotulo }) => ['Nome', 'WhatsApp', 'E-mail'].includes(rotulo);
const getFullQuestion = ({ assunto, pergunta }) => (assunto ? `${assunto}: ${pergunta}` : pergunta);

// Ex.: "Calefação 4/4, Piscina 1/4", para saber pelo assunto do e-mail o quanto o cliente já definiu
const getSummary = () => TEMAS.filter((tema) => isPicked(tema.id)).map((tema) => {
  const level = form.querySelector(`[data-tema="${tema.id}"] [data-level]:checked`);
  return level ? `${tema.nome} ${level.dataset.level}/4` : tema.nome;
}).join(', ');

const sendByEmail = async (answers) => {
  if (!WEB3FORMS_KEY) throw new Error('Chave do Web3Forms não configurada em questionario.js');

  // URLSearchParams em vez de FormData: com FormData, os nomes das perguntas chegam com os acentos trocados
  const data = new URLSearchParams();
  data.append('access_key', WEB3FORMS_KEY);
  data.append('subject', `Novo questionário: ${findAnswer(answers, 'Nome')} (${getSummary()})`);
  data.append('from_name', 'Site Clima Company');
  if (form.elements.botcheck.checked) data.append('botcheck', 'on');
  // Contato no alto do e-mail. O nome "email" faz o "Responder" ir para o cliente.
  answers.filter(isContact).forEach(({ rotulo, resposta }) => data.append(rotulo === 'E-mail' ? 'email' : rotulo, resposta));
  answers.filter((answer) => !isContact(answer)).forEach((answer) => data.append(getFullQuestion(answer), answer.resposta));

  const response = await fetch(ENVIO_URL, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
  const result = await response.json();
  if (!response.ok || !result.success) throw new Error(`Envio recusado (${response.status})`);
};

const sendToApp = async (answers) => {
  const response = await fetch(APP_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    // Os cortes seguem os limites do servidor: um texto longo demais não pode barrar o envio
    body: JSON.stringify({
      nome: findAnswer(answers, 'Nome').slice(0, 120),
      whatsapp: findAnswer(answers, 'WhatsApp').slice(0, 30),
      email: findAnswer(answers, 'E-mail')?.slice(0, 200),
      resumo: getSummary(),
      respostas: answers
        .filter(({ rotulo }) => rotulo !== 'Nome' && rotulo !== 'WhatsApp')
        .map((answer) => ({ ...answer, resposta: answer.resposta.slice(0, 2000) }))
    })
  });
  if (!response.ok) throw new Error(`App recusou o envio (${response.status})`);
  return (await response.json()).codigo;
};

// Basta um dos dois caminhos funcionar para a equipe receber. Só avisa o cliente se os dois falharem.
// Devolve o código do app para anexar os arquivos (nada, se o app falhou).
const sendAnswers = async (answers) => {
  const isBot = form.elements.botcheck.checked;
  const results = await Promise.allSettled([sendByEmail(answers), ...(isBot ? [] : [sendToApp(answers)])]);
  const failures = results.filter((result) => result.status === 'rejected');
  failures.forEach((failure) => console.error('Erro ao enviar o questionário:', failure.reason));
  if (failures.length === results.length) throw new Error('Nenhum envio funcionou');
  return results[1]?.value;
};

// Se os envios falharem, o cliente ainda consegue mandar as mesmas respostas pelo WhatsApp
const showSendError = (answers) => {
  const text = ['Olá! Preenchi o questionário do site:', ...answers.map((answer) => `*${getFullQuestion(answer)}*\n${answer.resposta}`)].join('\n\n');
  const link = document.createElement('a');
  link.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
  link.target = '_blank';
  link.rel = 'noopener';
  link.textContent = 'Enviar as respostas pelo WhatsApp';
  errorBox.replaceChildren('Não foi possível enviar agora. Suas respostas continuam aqui: tente de novo ou use o WhatsApp. ', link);
  errorBox.hidden = false;
};

form.addEventListener('change', (event) => {
  updateQuestions();
  updateProgress();
  const container = event.target.closest('fieldset, .quiz-field');
  if (container) clearMessage(container);
});

btnBack.addEventListener('click', () => {
  const steps = getSteps();
  goToStep(steps[steps.indexOf(current) - 1]);
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (btnNext.disabled || !validateStep(current)) return;
  const steps = getSteps();
  if (current !== steps.at(-1)) {
    goToStep(steps[steps.indexOf(current) + 1]);
    return;
  }

  const answers = getAnswers();
  errorBox.hidden = true;
  btnNext.disabled = true;
  btnBack.disabled = true;
  btnNext.textContent = 'Enviando...';

  try {
    const codigo = await sendAnswers(answers);
    if (getActiveUploads().length) btnNext.textContent = 'Enviando os arquivos...';
    const failedFiles = await sendFiles(codigo);
    if (failedFiles.length) showFilesError(failedFiles);
    form.hidden = true;
    document.querySelector('.quiz-intro').hidden = true;
    const done = document.getElementById('quiz-done');
    done.hidden = false;
    window.scrollTo({ top: 0 });
    done.querySelector('h2').focus({ preventScroll: true });
  } catch {
    showSendError(answers);
  } finally {
    btnNext.disabled = false;
    btnBack.disabled = false;
    btnNext.textContent = 'Enviar respostas';
  }
});

updateQuestions();
showStep(allSteps[0]);
