// Classe para Fila (Queue)
class Queue {
    constructor() { this.items = []; }
    enqueue(e) { this.items.push(e); }
    dequeue() { return this.isEmpty() ? null : this.items.shift(); }
    isEmpty() { return !this.items.length; }
    toArray() { return this.items; }
    load(arr) { this.items = arr; }
}

// Filas para atendimentos
const filaP = new Queue(), filaN = new Queue();
let ap = parseInt(localStorage.getItem('ap')) || 0; // Atendimentos Preferenciais
let an = parseInt(localStorage.getItem('an')) || 0; // Atendimentos Normais
let ultimas = JSON.parse(localStorage.getItem('ultimas')) || [];
let horarios = JSON.parse(localStorage.getItem('horarios')) || [];
filaP.load(JSON.parse(localStorage.getItem('filaP')) || []);
filaN.load(JSON.parse(localStorage.getItem('filaN')) || []);

// Integração com o snippet fornecido
const vSenha = document.querySelector('#senha');
let senhaNormal = localStorage.getItem('senhaNormal');
let senhaPreferencial = localStorage.getItem('senhaPreferencial');
let ultSenha = localStorage.getItem('ultSenha');

if (!senhaNormal) senhaNormal = 0;
if (!senhaPreferencial) senhaPreferencial = 0;
if (!ultSenha) ultSenha = 'N';

mostrarSenha();
atualizarFila();
atualizarUltimas();
atualizarTMA();

// Contador de horas (relógio)
function updateClock() { document.getElementById('clock').textContent = new Date().toLocaleTimeString(); }
setInterval(updateClock, 1000);

// Evento de teclado (gerar senhas e atender)
window.addEventListener('keydown', function(e) {
    if (e.key == 'n' || e.key == 'N') {
        senhaNormal++;
        ultSenha = 'N';
        filaN.enqueue(`N${parseInt(senhaNormal).toString().padStart(3, '0')}`);
    } else if (e.key == 'p' || e.key == 'P') {
        senhaPreferencial++;
        ultSenha = 'P';
        filaP.enqueue(`P${parseInt(senhaPreferencial).toString().padStart(3, '0')}`);
    } else if (e.key == 'a' || e.key == 'A') {
        atenderProxima();
        return;
    }
    salvarDados();
    mostrarSenha();
    atualizarFila();
});

// Função do snippet (exibir senha atual)
function mostrarSenha() {
    if (ultSenha == 'N') {
        vSenha.innerHTML = 'N' + parseInt(senhaNormal).toLocaleString('pt-br', { minimumIntegerDigits: 3 });
    } else {
        vSenha.innerHTML = 'P' + parseInt(senhaPreferencial).toLocaleString('pt-br', { minimumIntegerDigits: 3 });
    }
}

// Atender próxima senha (com prioridade e proporção)
function atenderProxima() {
    let senha = null, now = new Date();
    if (!filaP.isEmpty()) { senha = filaP.dequeue(); ap++; }
    else if (!filaN.isEmpty() && ap >= 3 * an) { senha = filaN.dequeue(); an++; }
    else { alert('Aguarde: Necessário atender pelo menos 3 Preferenciais antes de um Normal.'); return; }
    if (senha) {
        ultimas.unshift(`${senha} - ${now.toLocaleTimeString()}`);
        if (ultimas.length > 5) ultimas.pop();
        horarios.unshift(now.getTime());
        if (horarios.length > 5) horarios.pop();
        ultSenha = senha[0];
        salvarDados();
        atualizarUltimas(); atualizarTMA(); atualizarFila(); mostrarSenha();
        alert(`Atendendo: ${senha}`);
    } else alert('Nenhuma senha na fila.');
}

// Atualizar exibição da fila
function atualizarFila() {
    const lista = document.getElementById('lista-fila');
    lista.innerHTML = '';
    [...filaP.toArray(), ...filaN.toArray()].forEach(s => {
        const li = document.createElement('li');
        li.textContent = s;
        lista.appendChild(li);
    });
}

// Atualizar últimas senhas
function atualizarUltimas() {
    const lista = document.getElementById('lista-ultimas');
    lista.innerHTML = '';
    ultimas.forEach(s => {
        const li = document.createElement('li');
        li.textContent = s;
        lista.appendChild(li);
    });
}

// Calcular e atualizar TMA
function atualizarTMA() {
    if (horarios.length < 2) { document.getElementById('tma-display').textContent = 'N/A'; return; }
    let total = 0;
    for (let i = 1; i < horarios.length; i++) total += horarios[i - 1] - horarios[i];
    const avg = (total / (horarios.length - 1) / 60000).toFixed(2);
    document.getElementById('tma-display').textContent = `${avg} minutos`;
}

// Salvar dados no localStorage
function salvarDados() {
    localStorage.setItem('ap', ap);
    localStorage.setItem('an', an);
    localStorage.setItem('ultimas', JSON.stringify(ultimas));
    localStorage.setItem('horarios', JSON.stringify(horarios));
    localStorage.setItem('filaP', JSON.stringify(filaP.toArray()));
    localStorage.setItem('filaN', JSON.stringify(filaN.toArray()));
    localStorage.setItem('senhaNormal', senhaNormal);
    localStorage.setItem('senhaPreferencial', senhaPreferencial);
    localStorage.setItem('ultSenha', ultSenha);
}

// Agendamento virtual
document.getElementById('form-agendamento').addEventListener('submit', e => {
    e.preventDefault();
    const nome = document.getElementById('nome').value, data = document.getElementById('data').value, hora = document.getElementById('hora').value;
    document.getElementById('confirmacao-agendamento').textContent = `Agendamento confirmado para ${nome} em ${data} às ${hora}.`;
});