/**
 * PROTOCOLO COMPLEMENTAR DE VALIDAÇÃO
 * Sistema Narrativo Interativo — Segundo Site
 * Mesmo universo do Dossiê Classificado.
 */

document.addEventListener("DOMContentLoaded", () => {

    // =========================================================
    // CONFIGURAÇÕES E RESPOSTAS ACEITAS
    // =========================================================
    const CONFIG = {
        // Fase 1 — Verificação de Memória
        q1_answer: ["04/06/2022", "4/06/2022", "04062022", "04/06"],
        q2_answer: ["paz"],
        q3_answer: ["operação final", "operacao final", "final"],
        q4_answer: ["ultrassecreto", "ultra secreto", "ultra-secreto"],

        // Fase 3 — Validação Operacional
        q_gastro: ["canelone", "caneloni", "canellone", "canelloni"],
        q_docB:   ["brigadeiro"],
        q_manus:  ["acesso bloqueado", "bloqueado", "bloqueou", "nao abriu", "não abriu",
                   "acesso negado", "negado", "biométrica", "biometrica", "restrito",
                   "não consegui", "nao consegui", "bloqueio", "impedido"]
    };

    // =========================================================
    // ESTADO GLOBAL
    // =========================================================
    let state = {
        progress: 0,
        phase: 0,
        // Respostas coletadas para uso na narrativa
        q1_resp: "", q2_resp: "", q3_resp: "", q4_resp: "",
        q_risco: "",
        q_sorriso: "",
        q_costuma: "",
        q_gastro_resp: "", q_docB_resp: "", q_manus_resp: "",
        memo1: "", memo_inesperado: "", memo_melhor: "", memo_preservar: "", memo_diferente: "",
        det_apego: "", det_abandonar: "", det_continuar: ""
    };

    // =========================================================
    // ELEMENTOS DOM
    // =========================================================
    const DOM = {
        screenAlert:     document.getElementById("screen-alert"),
        screenDashboard: document.getElementById("screen-dashboard"),
        screenFinal:     document.getElementById("screen-final"),
        alertSequence:   document.getElementById("alert-sequence"),
        alertCta:        document.getElementById("alert-cta"),
        btnStart:        document.getElementById("btn-start"),
        dynamicContent:  document.getElementById("dynamic-content"),
        progressBar:     document.getElementById("main-progress-bar"),
        progressPct:     document.getElementById("progress-percentage"),
        finalSequence:   document.getElementById("final-sequence"),
        modalHiddenFile: document.getElementById("modal-hidden-file"),
        btnCloseModal:   document.getElementById("btn-close-modal")
    };

    // =========================================================
    // UTILITÁRIOS
    // =========================================================

    /**
     * Efeito typewriter com cursor █ piscante.
     */
    function typeWriter(element, text, speed, callback) {
        let i = 0;
        element.innerHTML = "";
        const cursor = document.createElement("span");
        cursor.className = "typewriter-cursor";
        cursor.textContent = "█";
        element.appendChild(cursor);

        function type() {
            if (i < text.length) {
                if (text.substr(i, 4) === "<br>") {
                    cursor.insertAdjacentHTML("beforebegin", "<br>");
                    i += 4;
                } else {
                    cursor.insertAdjacentText("beforebegin", text.charAt(i));
                    i++;
                }
                setTimeout(type, speed);
            } else {
                cursor.remove();
                if (callback) callback();
            }
        }
        type();
    }

    /**
     * Normaliza string para comparação: minúsculo, sem acento, sem espaço extra.
     */
    function normalize(str) {
        return str.trim().toLowerCase()
            .normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    }

    /**
     * Verifica se uma resposta digitada bate com algum item do array de respostas aceitas.
     */
    function checkAnswer(input, acceptedArray) {
        const val = normalize(input);
        return acceptedArray.some(a => normalize(a) === val);
    }

    /**
     * Atualiza a barra de progresso global.
     */
    function setProgress(pct) {
        state.progress = pct;
        DOM.progressBar.style.width = pct + "%";
        DOM.progressPct.textContent = pct + "%";
    }

    /**
     * Limpa e injetando novo conteúdo na área dinâmica com animação.
     */
    function renderCard(html) {
        DOM.dynamicContent.innerHTML = html;
        DOM.dynamicContent.style.opacity = "0";
        DOM.dynamicContent.style.transform = "translateY(10px)";
        requestAnimationFrame(() => {
            DOM.dynamicContent.style.transition = "opacity 0.5s ease, transform 0.5s ease";
            DOM.dynamicContent.style.opacity = "1";
            DOM.dynamicContent.style.transform = "translateY(0)";
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    /**
     * Cria HTML de campo de texto simples.
     */
    function inputHTML(id, placeholder, isTextarea) {
        if (isTextarea) {
            return `<textarea id="${id}" placeholder="${placeholder}" autocomplete="off" spellcheck="false"></textarea>`;
        }
        return `<input type="text" id="${id}" placeholder="${placeholder}" autocomplete="off" spellcheck="false">`;
    }

    /**
     * Mostra badge de REGISTRO VALIDADO.
     */
    function badgeValidado() {
        return `<div class="registro-validado"><span class="check-icon">✓</span> REGISTRO VALIDADO</div>`;
    }

    // =========================================================
    // BOOT — TELA DE ALERTA
    // =========================================================
    function runAlertBoot() {
        const lines = [
            "ALERTA DA CENTRAL",
            "",
            "Verificando registros...",
            "Analisando inconsistências...",
            "Anomalia detectada.",
            "Possível envolvimento emocional identificado.",
            "Nova validação obrigatória emitida."
        ].join("\n");

        typeWriter(DOM.alertSequence, lines, 38, () => {
            setTimeout(() => {
                DOM.alertCta.classList.remove("hidden");
            }, 500);
        });
    }

    DOM.btnStart.addEventListener("click", () => {
        DOM.screenAlert.classList.remove("active");
        DOM.screenDashboard.classList.add("active");
        setProgress(0);
        startPhase1();
    });

    // =========================================================
    // FASE 1 — VERIFICAÇÃO DE MEMÓRIA
    // =========================================================
    function startPhase1() {
        setProgress(5);
        renderCard(`
            <div class="phase-card active" id="phase-1">
                <h3 class="phase-title">FASE 01 — VERIFICAÇÃO DE MEMÓRIA
                    <div class="phase-subtitle">Confirme os dados da investigação encerrada.</div>
                </h3>
                <div id="q1-block" class="question-block">
                    <p class="question-label">Em qual data a investigação foi iniciada?</p>
                    <div class="input-group">
                        ${inputHTML("q1-input", "ex: 04/06/2022")}
                    </div>
                    <div id="q1-feedback" class="input-feedback"></div>
                    <button id="btn-q1" class="btn btn-action">CONFIRMAR</button>
                </div>
            </div>
        `);
        bindQ1();
    }

    function bindQ1() {
        const btn = document.getElementById("btn-q1");
        const input = document.getElementById("q1-input");
        const feedback = document.getElementById("q1-feedback");

        function check() {
            const val = input.value.trim();
            if (!val) return;
            if (checkAnswer(val, CONFIG.q1_answer)) {
                state.q1_resp = val;
                input.style.borderColor = "var(--terminal-green)";
                input.style.boxShadow = "0 0 10px var(--terminal-green-glow)";
                feedback.className = "input-feedback feedback-success";
                feedback.textContent = "✓ REGISTRO VALIDADO";
                input.disabled = true;
                btn.disabled = true;
                setTimeout(() => showQ2(), 900);
            } else {
                input.classList.add("shake-error");
                feedback.className = "input-feedback feedback-error";
                feedback.textContent = "DADO INCORRETO. TENTE NOVAMENTE.";
                setTimeout(() => input.classList.remove("shake-error"), 400);
                input.value = "";
                input.focus();
            }
        }

        btn.addEventListener("click", check);
        input.addEventListener("keypress", e => { if (e.key === "Enter") check(); });
        setTimeout(() => input.focus(), 200);
    }

    function showQ2() {
        setProgress(12);
        const block = document.createElement("div");
        block.className = "question-block";
        block.id = "q2-block";
        block.innerHTML = `
            <p class="question-label">Qual era a chave de descriptografia utilizada no sistema?</p>
            <div class="input-group">
                ${inputHTML("q2-input", "Chave de acesso...")}
            </div>
            <div id="q2-feedback" class="input-feedback"></div>
            <button id="btn-q2" class="btn btn-action">CONFIRMAR</button>
        `;
        document.getElementById("phase-1").appendChild(block);
        window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });

        const btn = document.getElementById("btn-q2");
        const input = document.getElementById("q2-input");
        const feedback = document.getElementById("q2-feedback");

        function check() {
            const val = input.value.trim();
            if (!val) return;
            if (checkAnswer(val, CONFIG.q2_answer)) {
                state.q2_resp = val;
                input.style.borderColor = "var(--terminal-green)";
                input.style.boxShadow = "0 0 10px var(--terminal-green-glow)";
                feedback.className = "input-feedback feedback-success";
                feedback.textContent = "✓ REGISTRO VALIDADO";
                input.disabled = true;
                btn.disabled = true;
                setTimeout(() => showQ3(), 900);
            } else {
                input.classList.add("shake-error");
                feedback.className = "input-feedback feedback-error";
                feedback.textContent = "CHAVE INVÁLIDA.";
                setTimeout(() => input.classList.remove("shake-error"), 400);
                input.value = ""; input.focus();
            }
        }

        btn.addEventListener("click", check);
        input.addEventListener("keypress", e => { if (e.key === "Enter") check(); });
        setTimeout(() => input.focus(), 200);
    }

    function showQ3() {
        setProgress(18);
        const block = document.createElement("div");
        block.className = "question-block";
        block.id = "q3-block";
        block.innerHTML = `
            <p class="question-label">Qual era o nome da operação registrada no dossiê?</p>
            <div class="input-group">
                ${inputHTML("q3-input", "Nome da operação...")}
            </div>
            <div id="q3-feedback" class="input-feedback"></div>
            <button id="btn-q3" class="btn btn-action">CONFIRMAR</button>
        `;
        document.getElementById("phase-1").appendChild(block);
        window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });

        const btn = document.getElementById("btn-q3");
        const input = document.getElementById("q3-input");
        const feedback = document.getElementById("q3-feedback");

        function check() {
            const val = input.value.trim();
            if (!val) return;
            if (checkAnswer(val, CONFIG.q3_answer)) {
                state.q3_resp = val;
                input.style.borderColor = "var(--terminal-green)";
                input.style.boxShadow = "0 0 10px var(--terminal-green-glow)";
                feedback.className = "input-feedback feedback-success";
                feedback.textContent = "✓ REGISTRO VALIDADO";
                input.disabled = true;
                btn.disabled = true;
                setTimeout(() => showQ4(), 900);
            } else {
                input.classList.add("shake-error");
                feedback.className = "input-feedback feedback-error";
                feedback.textContent = "NOME NÃO RECONHECIDO.";
                setTimeout(() => input.classList.remove("shake-error"), 400);
                input.value = ""; input.focus();
            }
        }

        btn.addEventListener("click", check);
        input.addEventListener("keypress", e => { if (e.key === "Enter") check(); });
        setTimeout(() => input.focus(), 200);
    }

    function showQ4() {
        setProgress(24);
        const block = document.createElement("div");
        block.className = "question-block";
        block.id = "q4-block";
        block.innerHTML = `
            <p class="question-label">Qual era a classificação do relatório final?</p>
            <div class="input-group">
                ${inputHTML("q4-input", "Nível de classificação...")}
            </div>
            <div id="q4-feedback" class="input-feedback"></div>
            <button id="btn-q4" class="btn btn-action">CONFIRMAR</button>
        `;
        document.getElementById("phase-1").appendChild(block);
        window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });

        const btn = document.getElementById("btn-q4");
        const input = document.getElementById("q4-input");
        const feedback = document.getElementById("q4-feedback");

        function check() {
            const val = input.value.trim();
            if (!val) return;
            if (checkAnswer(val, CONFIG.q4_answer)) {
                state.q4_resp = val;
                input.style.borderColor = "var(--terminal-green)";
                input.style.boxShadow = "0 0 10px var(--terminal-green-glow)";
                feedback.className = "input-feedback feedback-success";
                feedback.textContent = "✓ REGISTRO VALIDADO";
                input.disabled = true;
                btn.disabled = true;
                setTimeout(() => runSurprise1(), 1000);
            } else {
                input.classList.add("shake-error");
                feedback.className = "input-feedback feedback-error";
                feedback.textContent = "CLASSIFICAÇÃO INVÁLIDA.";
                setTimeout(() => input.classList.remove("shake-error"), 400);
                input.value = ""; input.focus();
            }
        }

        btn.addEventListener("click", check);
        input.addEventListener("keypress", e => { if (e.key === "Enter") check(); });
        setTimeout(() => input.focus(), 200);
    }

    // =========================================================
    // EVENTO SURPRESA 1 — TENTATIVA DE ACESSO EXTERNO
    // =========================================================
    function runSurprise1() {
        setProgress(30);
        renderCard(`
            <div class="surprise-event" id="surprise-1">
                <p class="surprise-title">⚠ INTERRUPÇÃO DO SISTEMA</p>
                <div class="scan-bar-wrapper"><div class="scan-bar" id="scan1"></div></div>
                <div class="surprise-lines" id="s1-lines">
                    <p class="s-line red" id="s1-l1">ALERTA: Tentativa de acesso externo detectada.</p>
                    <p class="s-line" id="s1-l2">Verificando integridade dos registros...</p>
                    <p class="s-line" id="s1-l3">Analisando protocolos de segurança...</p>
                    <p class="s-line green" id="s1-l4">Integridade confirmada. ✓</p>
                    <p class="s-line" id="s1-l5">Ameaça neutralizada.</p>
                    <p class="s-line green" id="s1-l6">Prosseguindo com a validação.</p>
                </div>
            </div>
        `);

        const delays = [400, 1300, 2200, 3300, 4200, 5100];
        ["s1-l1","s1-l2","s1-l3","s1-l4","s1-l5","s1-l6"].forEach((id, i) => {
            setTimeout(() => {
                const el = document.getElementById(id);
                if (el) el.classList.add("visible");
            }, delays[i]);
        });

        setTimeout(() => startPhase2(), 6800);
    }

    // =========================================================
    // FASE 2 — ANÁLISE DA SUSPEITA
    // =========================================================
    function startPhase2() {
        setProgress(33);
        renderCard(`
            <div class="phase-card active" id="phase-2">
                <h3 class="phase-title">FASE 02 — ANÁLISE DA SUSPEITA
                    <div class="phase-subtitle">Avalie as características identificadas no perfil.</div>
                </h3>
                <div id="p2-content"></div>
            </div>
        `);
        setTimeout(() => showP2Q1(), 300);
    }

    function showP2Q1() {
        const cont = document.getElementById("p2-content");
        cont.innerHTML = `
            <div class="question-block" id="p2q1-block">
                <p class="question-label">Qual o nível de periculosidade da suspeita para corações distraídos?</p>
                <div class="input-group">
                    ${inputHTML("p2q1-input", "Descreva o nível de risco...")}
                </div>
                <div id="p2q1-feedback" class="input-feedback"></div>
                <button id="btn-p2q1" class="btn btn-action">CONFIRMAR</button>
            </div>
        `;

        const btn = document.getElementById("btn-p2q1");
        const input = document.getElementById("p2q1-input");
        const feedback = document.getElementById("p2q1-feedback");

        function confirm() {
            const val = input.value.trim();
            if (!val) return;
            state.q_risco = val;
            input.disabled = true;
            btn.disabled = true;
            input.style.borderColor = "var(--terminal-green)";

            // Resposta sempre confirma risco elevado
            feedback.className = "input-feedback feedback-success";
            feedback.innerHTML = "✓ REGISTRO PROCESSADO &nbsp;—&nbsp; <span style='color:var(--error-red)'>RISCO ELEVADO IDENTIFICADO</span>";
            setTimeout(() => showP2Q2(), 1200);
        }

        btn.addEventListener("click", confirm);
        input.addEventListener("keypress", e => { if (e.key === "Enter") confirm(); });
        setTimeout(() => input.focus(), 200);
    }

    function showP2Q2() {
        setProgress(38);
        const block = document.createElement("div");
        block.className = "question-block";
        block.innerHTML = `
            <p class="question-label">A suspeita possui:</p>
            <ul class="options-list" id="p2q2-opts">
                <li class="option-item" data-val="A">A) sorriso comum</li>
                <li class="option-item" data-val="B">B) sorriso marcante</li>
                <li class="option-item" data-val="C">C) sorriso capaz de comprometer investigações</li>
            </ul>
            <div id="p2q2-feedback" class="input-feedback"></div>
        `;
        document.getElementById("p2-content").appendChild(block);
        window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });

        document.getElementById("p2q2-opts").querySelectorAll(".option-item").forEach(opt => {
            opt.addEventListener("click", () => {
                state.q_sorriso = opt.dataset.val;
                opt.classList.add("selected");
                document.getElementById("p2q2-feedback").className = "input-feedback feedback-success";
                document.getElementById("p2q2-feedback").textContent = "✓ CARACTERÍSTICA REGISTRADA";
                setTimeout(() => showP2Q3(), 900);
            });
        });
    }

    function showP2Q3() {
        setProgress(42);
        const block = document.createElement("div");
        block.className = "question-block";
        block.innerHTML = `
            <p class="question-label">A suspeita costuma:</p>
            <ul class="options-list" id="p2q3-opts">
                <li class="option-item" data-val="A">A) melhorar dias difíceis</li>
                <li class="option-item" data-val="B">B) causar felicidade inesperada</li>
                <li class="option-item" data-val="C">C) ambas as alternativas anteriores</li>
            </ul>
            <div id="p2q3-feedback" class="input-feedback"></div>
        `;
        document.getElementById("p2-content").appendChild(block);
        window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });

        document.getElementById("p2q3-opts").querySelectorAll(".option-item").forEach(opt => {
            opt.addEventListener("click", () => {
                state.q_costuma = opt.dataset.val;
                opt.classList.add("selected");
                document.getElementById("p2q3-feedback").className = "input-feedback feedback-success";
                document.getElementById("p2q3-feedback").textContent = "✓ CARACTERÍSTICA REGISTRADA";
                setTimeout(() => runSurprise2(), 1000);
            });
        });
    }

    // =========================================================
    // EVENTO SURPRESA 2 — ARQUIVO OCULTO
    // =========================================================
    function runSurprise2() {
        setProgress(46);
        renderCard(`
            <div class="surprise-event" id="surprise-2">
                <p class="surprise-title">◈ ARQUIVO OCULTO ENCONTRADO</p>
                <div class="scan-bar-wrapper"><div class="scan-bar"></div></div>
                <div class="surprise-lines" id="s2-lines">
                    <p class="s-line amber visible">Detectado arquivo não catalogado nos registros.</p>
                    <p class="s-line" id="s2-l2">Origem: desconhecida.</p>
                    <p class="s-line" id="s2-l3">Nível de acesso necessário: MÁXIMO.</p>
                    <p class="s-line amber" id="s2-l4">Deseja abrir o arquivo?</p>
                </div>
                <div id="s2-btn-area"></div>
            </div>
        `);

        const delays = [600, 1400, 2200];
        ["s2-l2","s2-l3","s2-l4"].forEach((id, i) => {
            setTimeout(() => {
                const el = document.getElementById(id);
                if (el) el.classList.add("visible");
            }, delays[i]);
        });

        setTimeout(() => {
            const area = document.getElementById("s2-btn-area");
            if (area) {
                const btn = document.createElement("button");
                btn.className = "btn btn-amber btn-action";
                btn.textContent = "ABRIR";
                btn.style.marginTop = "20px";
                btn.addEventListener("click", () => {
                    DOM.modalHiddenFile.classList.remove("hidden");
                });
                area.appendChild(btn);
            }
        }, 3000);
    }

    DOM.btnCloseModal.addEventListener("click", () => {
        DOM.modalHiddenFile.classList.add("hidden");
        setTimeout(() => startPhase3(), 300);
    });

    // =========================================================
    // FASE 3 — VALIDAÇÃO OPERACIONAL
    // =========================================================
    function startPhase3() {
        setProgress(50);
        renderCard(`
            <div class="phase-card active" id="phase-3">
                <h3 class="phase-title">FASE 03 — VALIDAÇÃO OPERACIONAL
                    <div class="phase-subtitle">Confirme os elementos identificados durante a operação.</div>
                </h3>
                <div id="p3-content"></div>
            </div>
        `);
        setTimeout(() => showP3Q1(), 300);
    }

    function showP3Q1() {
        const cont = document.getElementById("p3-content");
        cont.innerHTML = `
            <div class="question-block">
                <p class="question-label">Qual item foi identificado no Arquivo Gastronômico?</p>
                <div class="input-group">
                    ${inputHTML("p3q1-input", "Item gastronômico...")}
                </div>
                <div id="p3q1-feedback" class="input-feedback"></div>
                <button id="btn-p3q1" class="btn btn-action">VERIFICAR</button>
            </div>
        `;

        const btn = document.getElementById("btn-p3q1");
        const input = document.getElementById("p3q1-input");
        const feedback = document.getElementById("p3q1-feedback");

        function check() {
            const val = input.value.trim();
            if (!val) return;
            if (checkAnswer(val, CONFIG.q_gastro)) {
                state.q_gastro_resp = val;
                input.disabled = true; btn.disabled = true;
                input.style.borderColor = "var(--terminal-green)";
                feedback.className = "input-feedback feedback-success";
                feedback.textContent = "✓ ELEMENTO CONFIRMADO";
                setTimeout(() => showP3Q2(), 900);
            } else {
                input.classList.add("shake-error");
                feedback.className = "input-feedback feedback-error";
                feedback.textContent = "ELEMENTO NÃO RECONHECIDO.";
                setTimeout(() => input.classList.remove("shake-error"), 400);
                input.value = ""; input.focus();
            }
        }

        btn.addEventListener("click", check);
        input.addEventListener("keypress", e => { if (e.key === "Enter") check(); });
        setTimeout(() => input.focus(), 200);
    }

    function showP3Q2() {
        setProgress(56);
        const block = document.createElement("div");
        block.className = "question-block";
        block.innerHTML = `
            <p class="question-label">Qual item foi identificado no Documento 22-B?</p>
            <div class="input-group">
                ${inputHTML("p3q2-input", "Item do documento...")}
            </div>
            <div id="p3q2-feedback" class="input-feedback"></div>
            <button id="btn-p3q2" class="btn btn-action">VERIFICAR</button>
        `;
        document.getElementById("p3-content").appendChild(block);
        window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });

        const btn = document.getElementById("btn-p3q2");
        const input = document.getElementById("p3q2-input");
        const feedback = document.getElementById("p3q2-feedback");

        function check() {
            const val = input.value.trim();
            if (!val) return;
            if (checkAnswer(val, CONFIG.q_docB)) {
                state.q_docB_resp = val;
                input.disabled = true; btn.disabled = true;
                input.style.borderColor = "var(--terminal-green)";
                feedback.className = "input-feedback feedback-success";
                feedback.textContent = "✓ ELEMENTO CONFIRMADO";
                setTimeout(() => showP3Q3(), 900);
            } else {
                input.classList.add("shake-error");
                feedback.className = "input-feedback feedback-error";
                feedback.textContent = "ELEMENTO NÃO RECONHECIDO.";
                setTimeout(() => input.classList.remove("shake-error"), 400);
                input.value = ""; input.focus();
            }
        }

        btn.addEventListener("click", check);
        input.addEventListener("keypress", e => { if (e.key === "Enter") check(); });
        setTimeout(() => input.focus(), 200);
    }

    function showP3Q3() {
        setProgress(60);
        const block = document.createElement("div");
        block.className = "question-block";
        block.innerHTML = `
            <p class="question-label">O que aconteceu ao tentar abrir o Documento Manuscrito?</p>
            <div class="input-group">
                ${inputHTML("p3q3-input", "Descreva o que ocorreu...")}
            </div>
            <div id="p3q3-feedback" class="input-feedback"></div>
            <button id="btn-p3q3" class="btn btn-action">VERIFICAR</button>
        `;
        document.getElementById("p3-content").appendChild(block);
        window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });

        const btn = document.getElementById("btn-p3q3");
        const input = document.getElementById("p3q3-input");
        const feedback = document.getElementById("p3q3-feedback");

        function check() {
            const val = input.value.trim();
            if (!val) return;
            // Aceita qualquer resposta que contenha as palavras-chave OU qualquer texto descritivo
            const normalized = normalize(val);
            const accepted = CONFIG.q_manus.some(a => normalized.includes(normalize(a)));
            if (accepted || val.length > 5) {
                state.q_manus_resp = val;
                input.disabled = true; btn.disabled = true;
                input.style.borderColor = "var(--terminal-green)";
                feedback.className = "input-feedback feedback-success";
                feedback.textContent = "✓ OCORRÊNCIA REGISTRADA";
                setTimeout(() => startPhase4(), 1000);
            } else {
                input.classList.add("shake-error");
                feedback.className = "input-feedback feedback-error";
                feedback.textContent = "RESPOSTA MUITO CURTA. DETALHE O OCORRIDO.";
                setTimeout(() => input.classList.remove("shake-error"), 400);
                input.focus();
            }
        }

        btn.addEventListener("click", check);
        input.addEventListener("keypress", e => { if (e.key === "Enter") check(); });
        setTimeout(() => input.focus(), 200);
    }

    // =========================================================
    // FASE 4 — ANÁLISE PSICOLÓGICA
    // =========================================================
    function startPhase4() {
        setProgress(62);
        renderCard(`
            <div class="phase-card active" id="phase-4">
                <h3 class="phase-title">FASE 04 — ANÁLISE PSICOLÓGICA
                    <div class="phase-subtitle">Registros internos. Não existe resposta errada.</div>
                </h3>
                <div id="p4-content"></div>
            </div>
        `);
        setTimeout(() => showP4Q1(), 400);
    }

    // Pergunta longa com textarea — helper reutilizável
    function addP4Question(containerId, qId, labelText, placeholder, onDone) {
        const block = document.createElement("div");
        block.className = "question-block";
        block.innerHTML = `
            <p class="question-label">${labelText}</p>
            <div class="input-group">
                <textarea id="${qId}-input" placeholder="${placeholder}" autocomplete="off" spellcheck="false"></textarea>
            </div>
            <div id="${qId}-feedback" class="input-feedback"></div>
            <button id="btn-${qId}" class="btn btn-action">REGISTRAR</button>
        `;
        document.getElementById(containerId).appendChild(block);
        window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });

        const btn = document.getElementById(`btn-${qId}`);
        const input = document.getElementById(`${qId}-input`);
        const feedback = document.getElementById(`${qId}-feedback`);

        function confirm() {
            const val = input.value.trim();
            if (val.length < 3) {
                input.classList.add("shake-error");
                feedback.className = "input-feedback feedback-error";
                feedback.textContent = "REGISTRO MUITO CURTO. DESENVOLVA UM POUCO MAIS.";
                setTimeout(() => input.classList.remove("shake-error"), 400);
                return;
            }
            onDone(val);
            input.disabled = true; btn.disabled = true;
            input.style.borderColor = "var(--terminal-green)";
            feedback.className = "input-feedback feedback-success";
            feedback.textContent = "✓ MEMÓRIA ARQUIVADA";
        }

        btn.addEventListener("click", confirm);
        setTimeout(() => input.focus(), 150);
    }

    function showP4Q1() {
        addP4Question(
            "p4-content",
            "p4q1",
            "Cite três momentos da investigação que merecem permanecer arquivados para sempre.",
            "Descreva os três momentos...",
            val => { state.memo1 = val; setTimeout(() => showP4Q2(), 900); }
        );
    }

    function showP4Q2() {
        setProgress(66);
        addP4Question(
            "p4-content",
            "p4q2",
            "Qual foi o acontecimento mais inesperado desde 04/06/2022?",
            "O que não estava nos planos...",
            val => { state.memo_inesperado = val; setTimeout(() => showP4Q3(), 900); }
        );
    }

    function showP4Q3() {
        setProgress(70);
        addP4Question(
            "p4-content",
            "p4q3",
            "Qual foi a melhor lembrança produzida durante a investigação?",
            "A memória que mais vale...",
            val => { state.memo_melhor = val; setTimeout(() => showP4Q4(), 900); }
        );
    }

    function showP4Q4() {
        setProgress(73);
        addP4Question(
            "p4-content",
            "p4q4",
            "Se pudesse preservar apenas uma memória da investigação, qual seria?",
            "Uma única memória para guardar...",
            val => { state.memo_preservar = val; setTimeout(() => showP4Q5(), 900); }
        );
    }

    function showP4Q5() {
        setProgress(76);
        addP4Question(
            "p4-content",
            "p4q5",
            "O que tornou esta investigação diferente de todas as outras?",
            "O que a faz única...",
            val => { state.memo_diferente = val; setTimeout(() => runSurprise3(), 1000); }
        );
    }

    // =========================================================
    // EVENTO SURPRESA 3 — DETECÇÃO DE PADRÕES EMOCIONAIS
    // =========================================================
    function runSurprise3() {
        setProgress(78);
        renderCard(`
            <div class="surprise-event" id="surprise-3">
                <p class="surprise-title">◈ ANÁLISE EM ANDAMENTO</p>
                <div class="scan-bar-wrapper"><div class="scan-bar"></div></div>
                <div class="surprise-lines" id="s3-lines">
                    <p class="s-line amber" id="s3-l1">Detectando padrões emocionais...</p>
                    <p class="s-line" id="s3-l2">Analisando respostas registradas...</p>
                    <p class="s-line" id="s3-l3">Cruzando dados com arquivos históricos...</p>
                    <p class="s-line amber" id="s3-l4">Padrão significativo identificado.</p>
                    <p class="s-line green" id="s3-l5">Resultados preliminares encontrados.</p>
                    <p class="s-line" id="s3-l6">Prosseguindo para fase final de detecção.</p>
                </div>
            </div>
        `);

        const delays = [0, 900, 1900, 2900, 3800, 4700];
        ["s3-l1","s3-l2","s3-l3","s3-l4","s3-l5","s3-l6"].forEach((id, i) => {
            setTimeout(() => {
                const el = document.getElementById(id);
                if (el) el.classList.add("visible");
            }, delays[i]);
        });

        setTimeout(() => startPhase5(), 6200);
    }

    // =========================================================
    // FASE 5 — DETECTOR DE ENVOLVIMENTO
    // =========================================================
    function startPhase5() {
        setProgress(80);
        renderCard(`
            <div class="phase-card active" id="phase-5">
                <h3 class="phase-title">FASE 05 — DETECTOR DE ENVOLVIMENTO
                    <div class="phase-subtitle">Confirmação final de comprometimento com a investigação.</div>
                </h3>
                <div id="p5-content"></div>
            </div>
        `);
        setTimeout(() => showP5Q1(), 400);
    }

    function showDetectorQuestion(containerId, blockId, labelText, options, stateKey, progressVal, onDone) {
        setProgress(progressVal);
        const block = document.createElement("div");
        block.className = "question-block";
        block.id = blockId;
        const optsHTML = options.map((o, i) =>
            `<li class="option-item" data-val="${i}">${o}</li>`
        ).join("");
        block.innerHTML = `
            <p class="question-label">${labelText}</p>
            <ul class="options-list">${optsHTML}</ul>
            <div id="${blockId}-feedback" class="input-feedback"></div>
        `;
        document.getElementById(containerId).appendChild(block);
        window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });

        block.querySelectorAll(".option-item").forEach(opt => {
            opt.addEventListener("click", () => {
                state[stateKey] = options[parseInt(opt.dataset.val)];
                opt.classList.add("selected");
                const fb = document.getElementById(`${blockId}-feedback`);
                fb.className = "input-feedback feedback-success";
                fb.textContent = "✓ RESPOSTA REGISTRADA";
                setTimeout(onDone, 900);
            });
        });
    }

    function showP5Q1() {
        showDetectorQuestion(
            "p5-content", "p5q1-block",
            "Você confirma que desenvolveu apego emocional ao caso?",
            ["Sim", "Muito sim", "Extremamente sim"],
            "det_apego", 82,
            () => showP5Q2()
        );
    }

    function showP5Q2() {
        showDetectorQuestion(
            "p5-content", "p5q2-block",
            "Existe alguma chance de abandonar a investigação?",
            ["Não", "Definitivamente não", "Nem pensar"],
            "det_abandonar", 85,
            () => showP5Q3()
        );
    }

    function showP5Q3() {
        showDetectorQuestion(
            "p5-content", "p5q3-block",
            "Você estaria disposta a continuar acompanhando o caso no futuro?",
            ["Sim", "Claro", "Sem dúvidas"],
            "det_continuar", 87,
            () => runProcessamento()
        );
    }

    // =========================================================
    // PROCESSAMENTO FINAL — BARRA ANIMADA + ETAPAS
    // =========================================================
    function runProcessamento() {
        setProgress(88);
        renderCard(`
            <div class="processing-box" id="processing-box">
                <p class="processing-title">◈ PROCESSANDO RESULTADOS</p>
                <div id="proc-steps">
                    <p class="processing-step" id="ps-1">Analisando respostas...</p>
                    <p class="processing-step" id="ps-2">Comparando evidências...</p>
                    <p class="processing-step" id="ps-3">Verificando compatibilidade...</p>
                    <p class="processing-step" id="ps-4">Detectando padrões...</p>
                    <p class="processing-step" id="ps-5">Calculando comprometimento...</p>
                    <p class="processing-step" id="ps-6">Validando registros...</p>
                    <p class="processing-step" id="ps-7">Finalizando análise...</p>
                </div>
                <div class="processing-progress-wrap">
                    <div class="processing-progress-label">PROCESSAMENTO: <span id="proc-pct">0%</span></div>
                    <div class="processing-bar-bg">
                        <div class="processing-bar-fill" id="proc-bar"></div>
                    </div>
                </div>
            </div>
        `);

        const steps = ["ps-1","ps-2","ps-3","ps-4","ps-5","ps-6","ps-7"];
        const percents = [10, 25, 40, 55, 70, 85, 100];
        const timings  = [400, 1400, 2500, 3700, 5000, 6400, 7800];

        steps.forEach((id, i) => {
            // Ativa etapa atual
            setTimeout(() => {
                // Marcar anterior como done
                if (i > 0) {
                    const prev = document.getElementById(steps[i-1]);
                    if (prev) { prev.classList.remove("active"); prev.classList.add("done"); }
                }
                const el = document.getElementById(id);
                if (el) el.classList.add("active");

                const bar = document.getElementById("proc-bar");
                const pct = document.getElementById("proc-pct");
                if (bar) bar.style.width = percents[i] + "%";
                if (pct) pct.textContent = percents[i] + "%";

                setProgress(88 + Math.floor(percents[i] * 0.08));
            }, timings[i]);
        });

        // Marcar último como done
        setTimeout(() => {
            const last = document.getElementById(steps[steps.length-1]);
            if (last) { last.classList.remove("active"); last.classList.add("done"); }
            setTimeout(() => showResultado(), 1000);
        }, timings[timings.length-1] + 600);
    }

    // =========================================================
    // RESULTADO FINAL
    // =========================================================
    function showResultado() {
        setProgress(96);
        renderCard(`
            <div class="phase-card active" id="phase-result">
                <h3 class="phase-title">RESULTADO DA AVALIAÇÃO</h3>
                <div class="result-box">
                    <div class="result-row">
                        <div class="result-label">STATUS</div>
                        <div class="result-value" id="res-status" style="opacity:0">APROVADA</div>
                    </div>
                    <div class="result-row">
                        <div class="result-label">Compatibilidade com a investigação</div>
                        <div class="result-value" id="res-compat" style="opacity:0">100%</div>
                    </div>
                    <div class="result-row">
                        <div class="result-label">Nível de comprometimento</div>
                        <div class="result-value amber" id="res-nivel" style="opacity:0">EXTREMAMENTE ALTO</div>
                    </div>
                    <div class="result-observacoes">
                        <div class="result-obs-title">OBSERVAÇÃO DA CENTRAL:</div>
                        <p class="result-obs-item" id="obs-1">A agente demonstrou dedicação excepcional.</p>
                        <p class="result-obs-item" id="obs-2">A agente demonstrou persistência.</p>
                        <p class="result-obs-item" id="obs-3">A agente demonstrou comprometimento acima da média.</p>
                    </div>
                </div>
                <button id="btn-result-next" class="btn btn-action hidden">ENCERRAR PROTOCOLO</button>
            </div>
        `);

        // Revelar resultados progressivamente
        const reveals = [
            { id: "res-status",  delay: 600 },
            { id: "res-compat",  delay: 1400 },
            { id: "res-nivel",   delay: 2200 },
            { id: "obs-1",       delay: 3200 },
            { id: "obs-2",       delay: 4000 },
            { id: "obs-3",       delay: 4800 },
            { id: "btn-result-next", delay: 5800, isBtn: true }
        ];

        reveals.forEach(r => {
            setTimeout(() => {
                const el = document.getElementById(r.id);
                if (!el) return;
                if (r.isBtn) {
                    el.classList.remove("hidden");
                } else if (el.classList.contains("result-obs-item")) {
                    el.classList.add("visible");
                } else {
                    el.style.transition = "opacity 0.8s ease";
                    el.style.opacity = "1";
                }
            }, r.delay);
        });

        setTimeout(() => {
            const btn = document.getElementById("btn-result-next");
            if (btn) {
                btn.addEventListener("click", () => runCinematicFinal());
            }
        }, 6000);
    }

    // =========================================================
    // SEQUÊNCIA CINEMATOGRÁFICA FINAL
    // =========================================================
    function runCinematicFinal() {
        setProgress(100);
        renderCard(`
            <div class="phase-card active" id="phase-cinematic">
                <div class="cinematic-flow" id="cin-container"></div>
                <button id="btn-final" class="btn hidden" style="margin-top:30px; border-color:#fff; color:#fff;">ENCERRAR</button>
            </div>
        `);

        const container = document.getElementById("cin-container");

        const items = [
            { text: "Processando localização operacional...", delay: 800 },
            { text: "LOCAL IDENTIFICADO...", delay: 2500, isSuspense: true },
            { text: "VALIDANDO COORDENADAS...", delay: 4800, isSuspense: true },
            { text: "SINCRONIZANDO DADOS...", delay: 7200, isSuspense: true },
            { text: "LOCAL CONFIRMADO", delay: 9800, isImportant: true },
            { isLocationCard: true, delay: 11500 },
            { text: "DATA CONFIRMADA", delay: 14000, isImportant: true },
            { isDateCard: true, delay: 15500 },
            { text: "HORÁRIO CONFIRMADO", delay: 17800, isImportant: true },
            { isHoraCard: true, delay: 19200 }
        ];

        items.forEach(item => {
            setTimeout(() => {
                // Escurecimento progressivo
                if (item.delay === 7200) DOM.screenDashboard.classList.add("bg-darken-1");
                if (item.delay === 9800) DOM.screenDashboard.classList.add("bg-darken-2");
                if (item.delay === 14000) DOM.screenDashboard.classList.add("bg-darken-3");

                if (item.isLocationCard) {
                    const card = document.createElement("div");
                    card.className = "cinematic-location cinematic-line";
                    card.innerHTML = `<p><strong>LOCAL:</strong> CASA DA VOVÓ</p>`;
                    container.appendChild(card);
                    setTimeout(() => card.classList.add("visible"), 50);
                } else if (item.isDateCard) {
                    const card = document.createElement("div");
                    card.className = "cinematic-location cinematic-line";
                    card.innerHTML = `<p><strong>DATA:</strong> 12/06/2026</p>`;
                    container.appendChild(card);
                    setTimeout(() => card.classList.add("visible"), 50);
                } else if (item.isHoraCard) {
                    const card = document.createElement("div");
                    card.className = "cinematic-location cinematic-line";
                    card.innerHTML = `<p><strong>HORÁRIO:</strong> 20:00</p>`;
                    container.appendChild(card);
                    setTimeout(() => card.classList.add("visible"), 50);
                } else {
                    const line = document.createElement("p");
                    line.className = "cinematic-line";
                    if (item.isImportant) line.className += " cinematic-important";
                    if (item.isSuspense) line.className += " cinematic-suspense";
                    line.textContent = item.text;
                    container.appendChild(line);
                    setTimeout(() => line.classList.add("visible"), 50);
                }

                container.scrollTop = container.scrollHeight;
                window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
            }, item.delay);
        });

        setTimeout(() => {
            const btn = document.getElementById("btn-final");
            if (btn) {
                btn.classList.remove("hidden");
                btn.addEventListener("click", () => {
                    DOM.screenDashboard.classList.remove("active");
                    DOM.screenFinal.classList.add("active");
                    runFinalScreen();
                });
            }
        }, 22000);
    }

    // =========================================================
    // TELA FINAL — ENCERRAMENTO
    // =========================================================
    function runFinalScreen() {
        const text = "PROTOCOLO ENCERRADO\n\nTodos os registros foram processados.\nTodas as validações foram concluídas.\n\nA central agradece sua participação.\n\nBoa sorte, agente Estela.";
        typeWriter(DOM.finalSequence, text, 55);
    }

    // =========================================================
    // INICIALIZAÇÃO
    // =========================================================
    runAlertBoot();

});