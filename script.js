class Calculator {
    constructor(previousOperandElement, currentOperandElement, operationElement) {
        this.previousOperandElement = previousOperandElement;
        this.currentOperandElement = currentOperandElement;
        this.operationElement = operationElement;
        this.history = this.loadHistory();
        this.clear();
    }
    loadHistory() {
        const savedHistory = localStorage.getItem('calculatorHistory');
        return savedHistory ? JSON.parse(savedHistory) : [];
    }
    saveHistory() {
        localStorage.setItem('calculatorHistory', JSON.stringify(this.history));
        this.updateHistoryDisplay();
    }
    clear() {
        this.currentOperand = '';
        this.previousOperand = '';
        this.operation = undefined;
        this.updateDisplay();
    }
    delete() {
        this.currentOperand = this.currentOperand.toString().slice(0, -1);
        this.updateDisplay();
    }
    addNumber(number) {
        if (number === '.' && this.currentOperand.includes('.')) return;
        this.currentOperand = this.currentOperand.toString() + number.toString();
        this.updateDisplay();
    }
    chooseOperation(operation) {
        if (this.currentOperand === '') return;
        if (this.previousOperand !== '') {
            this.compute();
        }
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '';
        this.updateDisplay();
    }
    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        if (isNaN(prev) || isNaN(current)) return;

        switch (this.operation) {
            case '+':
                computation = prev + current;
                break;
            case '-':
                computation = prev - current;
                break;
            case '×':
                computation = prev * current;
                break;
            case '÷':
                computation = prev / current;
                break;
            default:
                return;
        }
        const expression = `${prev} ${this.operation} ${current}`;
        this.addToHistory(expression, computation);

        this.currentOperand = computation.toString();
        this.operation = undefined;
        this.previousOperand = '';
        this.updateDisplay();
    }
    sqrt() {
        const current = parseFloat(this.currentOperand);
        if (isNaN(current) || current < 0) {
            this.currentOperand = 'Error';
        } else {
            const result = Math.sqrt(current);
            this.addToHistory(`√${current}`, result);
            this.currentOperand = result.toString();
        }
        this.updateDisplay();
    }
    square() {
        const current = parseFloat(this.currentOperand);
        if (isNaN(current)) return;
        const result = current * current;
        this.addToHistory(`${current}²`, result);
        this.currentOperand = result.toString();
        this.updateDisplay();
    }
    percent() {
        const current = parseFloat(this.currentOperand);
        if (isNaN(current)) return;
        const result = current / 100;
        this.addToHistory(`${current}%`, result);
        this.currentOperand = result.toString();
        this.updateDisplay();
    }
    reciprocal() {
        const current = parseFloat(this.currentOperand);
        if (isNaN(current) || current === 0) {
            this.currentOperand = 'Error';
        } else {
            const result = 1 / current;
            this.addToHistory(`1/${current}`, result);
            this.currentOperand = result.toString();
        }
        this.updateDisplay();
    }
    toggleSign() {
        const current = parseFloat(this.currentOperand);
        if (isNaN(current)) return;
        this.currentOperand = (-current).toString();
        this.updateDisplay();
    }
    addToHistory(expression, result) {
        const historyItem = {
            expression: expression,
            result: result.toFixed(5).replace(/\.?0+$/, ''),
            timestamp: new Date().toLocaleTimeString()
        };
        this.history.unshift(historyItem);
        if (this.history.length > 10) {
            this.history.pop();
        }
        this.saveHistory();
    }
    updateHistoryDisplay() {
        const historyList = document.getElementById('historyList');
        historyList.innerHTML = '';

        this.history.forEach((item, index) => {
            const historyDiv = document.createElement('div');
            historyDiv.className = 'history-item';
            historyDiv.innerHTML = `
                <div>
                    <div class="history-expression">${item.expression}</div>
                    <div class="history-result">= ${item.result}</div>
                </div>
                <button class="history-remove" data-index="${index}">Remove</button>
            `;
            historyDiv.addEventListener('click', (e) => {
                if (!e.target.classList.contains('history-remove')) {
                    this.currentOperand = item.result;
                    this.updateDisplay();
                }
            });
            historyList.appendChild(historyDiv);
        });
        document.querySelectorAll('.history-remove').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const index = parseInt(btn.dataset.index);
                this.history.splice(index, 1);
                this.saveHistory();
            });
        });
    }
    updateDisplay() {
        this.currentOperandElement.innerText = this.currentOperand || '0';
        if (this.operation != null) {
            this.previousOperandElement.innerText = this.previousOperand;
            this.operationElement.innerText = this.operation;
        } else {
            this.previousOperandElement.innerText = '';
            this.operationElement.innerText = '';
        }
    }
}
const previousOperandElement = document.getElementById('previousOperand');
const currentOperandElement = document.getElementById('currentOperand');
const operationElement = document.getElementById('operation');

const calculator = new Calculator(
    previousOperandElement,
    currentOperandElement,
    operationElement
);
document.querySelectorAll('[data-number]').forEach(button => {
    button.addEventListener('click', () => {
        calculator.addNumber(button.dataset.number);
    });
});
document.querySelectorAll('[data-operation]').forEach(button => {
    button.addEventListener('click', () => {
        calculator.chooseOperation(button.dataset.operation);
    });
});
document.getElementById('clear').addEventListener('click', () => {
    calculator.clear();
});
document.getElementById('delete').addEventListener('click', () => {
    calculator.delete();
});
document.getElementById('equals').addEventListener('click', () => {
    calculator.compute();
});
document.getElementById('toggleSign').addEventListener('click', () => {
    calculator.toggleSign();
});
document.getElementById('sqrt').addEventListener('click', () => {
    calculator.sqrt();
});
document.getElementById('square').addEventListener('click', () => {
    calculator.square();
});
document.getElementById('percent').addEventListener('click', () => {
    calculator.percent();
});
document.getElementById('reciprocal').addEventListener('click', () => {
    calculator.reciprocal();
});
document.getElementById('clearHistory').addEventListener('click', () => {
    calculator.history = [];
    calculator.saveHistory();
});
document.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9') calculator.addNumber(e.key);
    if (e.key === '.') calculator.addNumber('.');
    if (e.key === '+') { e.preventDefault(); calculator.chooseOperation('+'); }
    if (e.key === '-') { e.preventDefault(); calculator.chooseOperation('-'); }
    if (e.key === '*') { e.preventDefault(); calculator.chooseOperation('×'); }
    if (e.key === '/') { e.preventDefault(); calculator.chooseOperation('÷'); }
    if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); calculator.compute(); }
    if (e.key === 'Backspace') { e.preventDefault(); calculator.delete(); }
    if (e.key === 'Escape') { e.preventDefault(); calculator.clear(); }
});
calculator.updateHistoryDisplay();