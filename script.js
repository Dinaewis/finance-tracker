// Load data from localStorage
let data = JSON.parse(localStorage.getItem('financeData')) || { salary: '', savings: '', categories: [] };

// Set initial values
document.getElementById('salary').value = data.salary;
document.getElementById('savings').value = data.savings;

// If no categories, add defaults
if (data.categories.length === 0) {
    ['Rent', 'Groceries', 'Utilities', 'Transportation', 'Entertainment', 'Miscellaneous'].forEach(name => {
        data.categories.push({ name, items: [] });
    });
}

// Create categories
data.categories.forEach(cat => createCategory(cat.name, cat.items));

// Update totals initially
updateTotals();

// Function to create a category
function createCategory(name, items = []) {
    const catDiv = document.createElement('div');
    catDiv.className = 'category';
    catDiv.innerHTML = `
        <h3>${name} <button class="remove-category">Remove</button></h3>
        <div class="items"></div>
        <button class="add-item">Add Item</button>
        <p>Total: $<span class="category-total">0.00</span></p>
    `;
    const itemsDiv = catDiv.querySelector('.items');
    items.forEach(item => addItem(itemsDiv, item.description, item.amount));
    updateCategoryTotal(catDiv);

    // Event listeners
    catDiv.querySelector('.remove-category').addEventListener('click', () => {
        catDiv.remove();
        updateTotals();
        saveData();
    });
    catDiv.querySelector('.add-item').addEventListener('click', () => {
        addItem(itemsDiv, '', '');
        updateCategoryTotal(catDiv);
        updateTotals();
        saveData();
    });

    document.getElementById('categories').appendChild(catDiv);
}

// Function to add an item to a category
function addItem(itemsDiv, desc, amt) {
    const itemDiv = document.createElement('div');
    itemDiv.className = 'item';
    itemDiv.innerHTML = `
        <input type="text" placeholder="Description" value="${desc}">
        <input type="number" min="0" step="0.01" value="${amt}">
        <button class="remove">Remove</button>
    `;
    itemDiv.querySelector('.remove').addEventListener('click', () => {
        itemDiv.remove();
        updateCategoryTotal(itemsDiv.closest('.category'));
        updateTotals();
        saveData();
    });
    itemDiv.querySelectorAll('input').forEach(inp => {
        inp.addEventListener('input', () => {
            updateCategoryTotal(itemsDiv.closest('.category'));
            updateTotals();
            saveData();
        });
    });
    itemsDiv.appendChild(itemDiv);
}

// Function to update category total
function updateCategoryTotal(catDiv) {
    const items = catDiv.querySelectorAll('.item');
    let total = 0;
    items.forEach(item => {
        const amt = parseFloat(item.querySelector('input[type="number"]').value) || 0;
        total += amt;
    });
    catDiv.querySelector('.category-total').textContent = total.toFixed(2);
}

// Function to update overall totals
function updateTotals() {
    const cats = document.querySelectorAll('.category');
    let totalExp = 0;
    cats.forEach(cat => {
        totalExp += parseFloat(cat.querySelector('.category-total').textContent);
    });
    document.getElementById('total-expenses').textContent = totalExp.toFixed(2);
    const salary = parseFloat(document.getElementById('salary').value) || 0;
    const savings = parseFloat(document.getElementById('savings').value) || 0;
    const remaining = salary - totalExp - savings;
    const remSpan = document.getElementById('remaining-balance');
    remSpan.textContent = Math.abs(remaining).toFixed(2);
    remSpan.className = remaining >= 0 ? 'positive' : 'negative';
}

// Event listeners
document.getElementById('add-category').addEventListener('click', () => {
    const name = prompt('Enter category name:');
    if (name) {
        createCategory(name);
        updateTotals();
        saveData();
    }
});

document.getElementById('salary').addEventListener('input', () => { updateTotals(); saveData(); });
document.getElementById('savings').addEventListener('input', () => { updateTotals(); saveData(); });

document.getElementById('save').addEventListener('click', saveData);

document.getElementById('reset').addEventListener('click', () => {
    if (confirm('Reset all data?')) {
        localStorage.removeItem('financeData');
        location.reload();
    }
});

// Function to save data
function saveData() {
    const data = {
        salary: document.getElementById('salary').value,
        savings: document.getElementById('savings').value,
        categories: []
    };
    document.querySelectorAll('.category').forEach(cat => {
        const name = cat.querySelector('h3').firstChild.textContent.trim();
        const items = [];
        cat.querySelectorAll('.item').forEach(item => {
            items.push({
                description: item.querySelector('input[type="text"]').value,
                amount: item.querySelector('input[type="number"]').value
            });
        });
        data.categories.push({ name, items });
    });
    localStorage.setItem('financeData', JSON.stringify(data));
}